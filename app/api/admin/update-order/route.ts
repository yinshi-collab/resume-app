import { NextRequest, NextResponse } from 'next/server';
import { initSchema, updateOrder, getOrder } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    await initSchema();
    const { orderId, status } = await request.json();

    if (!orderId || !status) {
      return NextResponse.json({ error: '缺少参数' }, { status: 400 });
    }

    const validStatuses = ['pending', 'paid', 'completed', 'refunded'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: '无效的状态' }, { status: 400 });
    }

    const updates: any = { status };
    if (status === 'completed') {
      updates.completed_at = new Date().toISOString();
    }

    await updateOrder(orderId, updates);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Update order error:', error);
    return NextResponse.json({ error: '更新失败' }, { status: 500 });
  }
}
