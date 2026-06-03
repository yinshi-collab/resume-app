import { NextResponse } from 'next/server';
import { listAnalyses } from '@/lib/db';

export async function GET() {
  try {
    const items = listAnalyses(50);
    return NextResponse.json({ items });
  } catch {
    // If DB not available, return empty list
    return NextResponse.json({ items: [] });
  }
}
