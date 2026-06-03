import { NextRequest, NextResponse } from 'next/server';
import { initSchema, listOrders } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    await initSchema();
    const orders = await listOrders(200);
    return NextResponse.json({ orders });
  } catch (error) {
    console.error('List orders error:', error);
    return NextResponse.json({ orders: [] });
  }
}
