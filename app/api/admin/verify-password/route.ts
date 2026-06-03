import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'resumeai2024';
// Simple token storage (in production, use a proper session store)
const validTokens = new Set<string>();

export async function POST(request: NextRequest) {
  const body = await request.json();

  // Check existing token
  if (body.token) {
    const valid = validTokens.has(body.token);
    return NextResponse.json({ valid });
  }

  // Verify password
  if (body.password === ADMIN_PASSWORD) {
    const token = crypto.randomBytes(32).toString('hex');
    validTokens.add(token);
    // Token expires in 24 hours
    setTimeout(() => validTokens.delete(token), 24 * 60 * 60 * 1000);
    return NextResponse.json({ token });
  }

  return NextResponse.json({ error: '密码错误' }, { status: 401 });
}
