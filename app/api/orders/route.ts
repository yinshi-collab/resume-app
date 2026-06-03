import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { createOrder, getOrder, getPendingOrders, initSchema } from '@/lib/db';

// Create a new order
export async function POST(request: NextRequest) {
  try {
    await initSchema();
    const body = await request.json();
    const { analysisId, orderType, amount } = body;

    if (!orderType || !amount) {
      return NextResponse.json({ error: '缺少订单信息' }, { status: 400 });
    }

    if (!['ai_full', 'manual'].includes(orderType)) {
      return NextResponse.json({ error: '无效的订单类型' }, { status: 400 });
    }

    const id = uuidv4();
    await createOrder({
      id,
      analysis_id: analysisId,
      order_type: orderType,
      amount,
    });

    return NextResponse.json({ orderId: id, status: 'pending' });
  } catch (error) {
    console.error('Create order error:', error);
    return NextResponse.json({ error: '创建订单失败' }, { status: 500 });
  }
}

// Get order status (used for polling)
export async function GET(request: NextRequest) {
  try {
    await initSchema();
    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get('orderId');

    if (orderId) {
      const order = await getOrder(orderId);
      if (!order) {
        return NextResponse.json({ error: '订单不存在' }, { status: 404 });
      }
      return NextResponse.json({
        orderId: order.id,
        status: order.status,
        orderType: order.order_type,
        amount: order.amount,
      });
    }

    // List pending orders (admin use)
    const orders = await getPendingOrders();
    return NextResponse.json({ orders });
  } catch (error) {
    console.error('Get order error:', error);
    return NextResponse.json({ error: '查询失败' }, { status: 500 });
  }
}
