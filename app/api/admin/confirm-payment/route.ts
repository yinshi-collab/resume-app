import { NextRequest, NextResponse } from 'next/server';
import { initSchema, updateOrder, getOrder } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    await initSchema();
    const { orderId } = await request.json();

    if (!orderId) {
      return NextResponse.json({ error: '缺少订单ID' }, { status: 400 });
    }

    const order = await getOrder(orderId);
    if (!order) {
      return NextResponse.json({ error: '订单不存在' }, { status: 404 });
    }

    await updateOrder(orderId, {
      status: 'paid',
      paid_at: new Date().toISOString(),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Confirm payment error:', error);
    return NextResponse.json({ error: '操作失败' }, { status: 500 });
  }
}
