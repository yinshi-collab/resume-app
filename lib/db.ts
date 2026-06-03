import { createClient, Client } from '@libsql/client';
import path from 'path';
import { existsSync, mkdirSync } from 'fs';

const DATA_DIR = path.join(process.cwd(), 'data');
const LOCAL_DB_PATH = path.join(DATA_DIR, 'resume.db');

let client: Client | null = null;

export function getClient(): Client {
  if (!client) {
    const url =
      process.env.TURSO_DATABASE_URL || `file:${LOCAL_DB_PATH}`;

    client = createClient({
      url,
      authToken: process.env.TURSO_AUTH_TOKEN || undefined,
    });

    // Ensure data directory exists for local mode
    if (!url.startsWith('libsql://') && !existsSync(DATA_DIR)) {
      mkdirSync(DATA_DIR, { recursive: true });
    }
  }
  return client;
}

// Initialize schema (call once at startup)
let schemaInitialized = false;
export async function initSchema() {
  if (schemaInitialized) return;
  const db = getClient();

  await db.execute(`
    CREATE TABLE IF NOT EXISTS analyses (
      id TEXT PRIMARY KEY,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      jd_text TEXT NOT NULL,
      jd_summary TEXT,
      original_resume TEXT NOT NULL,
      rewritten_resume_json TEXT,
      match_score REAL,
      skill_match TEXT,
      experience_match TEXT,
      overall_assessment TEXT,
      status TEXT NOT NULL DEFAULT 'pending'
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      user_email TEXT,
      analysis_id TEXT,
      order_type TEXT NOT NULL CHECK(order_type IN ('ai_full', 'manual')),
      amount INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','paid','completed','refunded')),
      paid_at TEXT,
      completed_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (analysis_id) REFERENCES analyses(id)
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT,
      verification_code TEXT,
      code_expires_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      last_login_at TEXT,
      free_analysis_count INTEGER NOT NULL DEFAULT 0
    )
  `);

  await db.execute(`CREATE INDEX IF NOT EXISTS idx_analyses_created_at ON analyses(created_at DESC)`);
  await db.execute(`CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC)`);
  await db.execute(`CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_email)`);
  await db.execute(`CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)`);

  schemaInitialized = true;
}

// ========== Types ==========

export interface AnalysisRecord {
  id: string;
  created_at: string;
  jd_text: string;
  jd_summary: string | null;
  original_resume: string;
  rewritten_resume_json: string | null;
  match_score: number | null;
  skill_match: string | null;
  experience_match: string | null;
  overall_assessment: string | null;
  status: 'pending' | 'processing' | 'completed' | 'failed';
}

export interface OrderRecord {
  id: string;
  user_email: string | null;
  analysis_id: string | null;
  order_type: 'ai_full' | 'manual';
  amount: number;
  status: 'pending' | 'paid' | 'completed' | 'refunded';
  paid_at: string | null;
  completed_at: string | null;
  created_at: string;
}

export interface UserRecord {
  id: string;
  email: string;
  name: string | null;
  verification_code: string | null;
  code_expires_at: string | null;
  created_at: string;
  last_login_at: string | null;
  free_analysis_count: number;
}

// ========== Analysis CRUD ==========

export async function createAnalysis(data: {
  id: string;
  jd_text: string;
  original_resume: string;
}): Promise<AnalysisRecord> {
  const db = getClient();
  await db.execute({
    sql: 'INSERT INTO analyses (id, jd_text, original_resume, status) VALUES (?, ?, ?, ?)',
    args: [data.id, data.jd_text, data.original_resume, 'pending'],
  });
  return (await getAnalysis(data.id))!;
}

export async function getAnalysis(id: string): Promise<AnalysisRecord | undefined> {
  const db = getClient();
  const result = await db.execute({
    sql: 'SELECT * FROM analyses WHERE id = ?',
    args: [id],
  });
  return result.rows[0] as unknown as AnalysisRecord | undefined;
}

export async function updateAnalysis(
  id: string,
  data: Partial<{
    jd_summary: string;
    rewritten_resume_json: string;
    match_score: number;
    skill_match: string;
    experience_match: string;
    overall_assessment: string;
    status: string;
  }>
): Promise<void> {
  const db = getClient();
  const fields = Object.keys(data);
  const setClauses = fields.map((k) => `${k} = ?`).join(', ');
  const values = fields.map((k) => (data as any)[k]);
  await db.execute({
    sql: `UPDATE analyses SET ${setClauses} WHERE id = ?`,
    args: [...values, id],
  });
}

export async function listAnalyses(limit = 50): Promise<AnalysisRecord[]> {
  const db = getClient();
  const result = await db.execute({
    sql: 'SELECT * FROM analyses ORDER BY created_at DESC LIMIT ?',
    args: [limit],
  });
  return result.rows as unknown as AnalysisRecord[];
}

export async function deleteAnalysis(id: string): Promise<void> {
  const db = getClient();
  await db.execute({ sql: 'DELETE FROM analyses WHERE id = ?', args: [id] });
}

// ========== Order CRUD ==========

export async function createOrder(data: {
  id: string;
  user_email?: string;
  analysis_id?: string;
  order_type: 'ai_full' | 'manual';
  amount: number;
}): Promise<OrderRecord> {
  const db = getClient();
  await db.execute({
    sql: 'INSERT INTO orders (id, user_email, analysis_id, order_type, amount, status) VALUES (?, ?, ?, ?, ?, ?)',
    args: [data.id, data.user_email || null, data.analysis_id || null, data.order_type, data.amount, 'pending'],
  });
  return (await getOrder(data.id))!;
}

export async function getOrder(id: string): Promise<OrderRecord | undefined> {
  const db = getClient();
  const result = await db.execute({ sql: 'SELECT * FROM orders WHERE id = ?', args: [id] });
  return result.rows[0] as unknown as OrderRecord | undefined;
}

export async function updateOrder(
  id: string,
  data: Partial<{ status: string; paid_at: string; completed_at: string }>
): Promise<void> {
  const db = getClient();
  const fields = Object.keys(data);
  const setClauses = fields.map((k) => `${k} = ?`).join(', ');
  const values = fields.map((k) => (data as any)[k]);
  await db.execute({
    sql: `UPDATE orders SET ${setClauses} WHERE id = ?`,
    args: [...values, id],
  });
}

export async function listOrders(limit = 100): Promise<OrderRecord[]> {
  const db = getClient();
  const result = await db.execute({
    sql: 'SELECT * FROM orders ORDER BY created_at DESC LIMIT ?',
    args: [limit],
  });
  return result.rows as unknown as OrderRecord[];
}

export async function getPendingOrders(): Promise<OrderRecord[]> {
  const db = getClient();
  const result = await db.execute({
    sql: "SELECT * FROM orders WHERE status = 'pending' ORDER BY created_at DESC",
    args: [],
  });
  return result.rows as unknown as OrderRecord[];
}

export async function getOrderStats(): Promise<{
  total_orders: number;
  total_revenue: number;
  today_orders: number;
  today_revenue: number;
}> {
  const db = getClient();
  const total = await db.execute({
    sql: "SELECT COUNT(*) as cnt, COALESCE(SUM(amount), 0) as rev FROM orders WHERE status IN ('paid', 'completed')",
    args: [],
  });
  const today = await db.execute({
    sql: "SELECT COUNT(*) as cnt, COALESCE(SUM(amount), 0) as rev FROM orders WHERE status IN ('paid', 'completed') AND date(created_at) = date('now')",
    args: [],
  });
  return {
    total_orders: Number((total.rows[0] as any).cnt),
    total_revenue: Number((total.rows[0] as any).rev),
    today_orders: Number((today.rows[0] as any).cnt),
    today_revenue: Number((today.rows[0] as any).rev),
  };
}

// ========== User CRUD ==========

export async function createOrUpdateUserCode(data: {
  email: string;
  code: string;
  expiresAt: string;
}): Promise<void> {
  const db = getClient();
  // Upsert: create user if not exists, update verification code
  await db.execute({
    sql: `INSERT INTO users (id, email, verification_code, code_expires_at)
          VALUES (?, ?, ?, ?)
          ON CONFLICT(email) DO UPDATE SET
            verification_code = excluded.verification_code,
            code_expires_at = excluded.code_expires_at`,
    args: [data.email, data.email, data.code, data.expiresAt],
  });
}

export async function verifyUserCode(email: string, code: string): Promise<UserRecord | null> {
  const db = getClient();
  const result = await db.execute({
    sql: `SELECT * FROM users WHERE email = ? AND verification_code = ? AND code_expires_at > datetime('now')`,
    args: [email, code],
  });
  if (result.rows.length === 0) return null;

  // Clear code and update login time
  await db.execute({
    sql: `UPDATE users SET verification_code = NULL, code_expires_at = NULL, last_login_at = datetime('now') WHERE email = ?`,
    args: [email],
  });

  return result.rows[0] as unknown as UserRecord;
}

export async function getUserByEmail(email: string): Promise<UserRecord | undefined> {
  const db = getClient();
  const result = await db.execute({
    sql: 'SELECT * FROM users WHERE email = ?',
    args: [email],
  });
  return result.rows[0] as unknown as UserRecord | undefined;
}

export async function incrementFreeCount(email: string): Promise<void> {
  const db = getClient();
  await db.execute({
    sql: 'UPDATE users SET free_analysis_count = free_analysis_count + 1 WHERE email = ?',
    args: [email],
  });
}

export async function listUsers(limit = 100): Promise<UserRecord[]> {
  const db = getClient();
  const result = await db.execute({
    sql: 'SELECT * FROM users ORDER BY created_at DESC LIMIT ?',
    args: [limit],
  });
  return result.rows as unknown as UserRecord[];
}
