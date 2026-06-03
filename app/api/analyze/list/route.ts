import { NextResponse } from 'next/server';
import { listAnalyses, initSchema } from '@/lib/db';

export async function GET() {
  try {
    await initSchema();
    const items = await listAnalyses(50);
    return NextResponse.json({ items });
  } catch {
    return NextResponse.json({ items: [] });
  }
}
