import { DatabaseSync } from 'node:sqlite';
import path from 'path';
import { existsSync, mkdirSync } from 'fs';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'resume.db');

let db: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (!db) {
    // Ensure data directory exists
    if (!existsSync(DATA_DIR)) {
      mkdirSync(DATA_DIR, { recursive: true });
    }
    db = new DatabaseSync(DB_PATH);
    db.exec('PRAGMA journal_mode = WAL');
    db.exec('PRAGMA foreign_keys = ON');
    initSchema(db);
  }
  return db;
}

function initSchema(db: DatabaseSync) {
  db.exec(`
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
    );

    CREATE INDEX IF NOT EXISTS idx_analyses_created_at ON analyses(created_at DESC);
  `);
}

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

export function createAnalysis(data: {
  id: string;
  jd_text: string;
  original_resume: string;
}): AnalysisRecord {
  const db = getDb();
  const stmt = db.prepare(
    'INSERT INTO analyses (id, jd_text, original_resume, status) VALUES (?, ?, ?, ?)'
  );
  stmt.run(data.id, data.jd_text, data.original_resume, 'pending');
  return getAnalysis(data.id)!;
}

export function getAnalysis(id: string): AnalysisRecord | undefined {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM analyses WHERE id = ?');
  return stmt.get(id) as AnalysisRecord | undefined;
}

export function updateAnalysis(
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
) {
  const db = getDb();
  const fields = Object.keys(data)
    .map((k) => `${k} = ?`)
    .join(', ');
  const values = Object.values(data);
  const stmt = db.prepare(`UPDATE analyses SET ${fields} WHERE id = ?`);
  stmt.run(...values, id);
}

export function listAnalyses(limit = 50): AnalysisRecord[] {
  const db = getDb();
  const stmt = db.prepare(
    'SELECT * FROM analyses ORDER BY created_at DESC LIMIT ?'
  );
  return stmt.all(limit) as AnalysisRecord[];
}

export function deleteAnalysis(id: string) {
  const db = getDb();
  db.prepare('DELETE FROM analyses WHERE id = ?').run(id);
}
