import { NextRequest, NextResponse } from 'next/server';
import { initSchema, getOrderStats, listOrders } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    await initSchema();
    const stats = await getOrderStats();

    // Count pending and manual orders
    const allOrders = await listOrders(500);
    const pendingCount = allOrders.filter((o) => o.status === 'pending').length;
    const manualCount = allOrders.filter((o) => o.order_type === 'manual' && o.status !== 'refunded').length;

    return NextResponse.json({
      totalOrders: stats.total_orders,
      totalRevenue: stats.total_revenue,
      todayOrders: stats.today_orders,
      todayRevenue: stats.today_revenue,
      pendingCount,
      manualCount,
    });
  } catch (error) {
    console.error('Stats error:', error);
    return NextResponse.json({
      totalOrders: 0, totalRevenue: 0, todayOrders: 0, todayRevenue: 0, pendingCount: 0, manualCount: 0,
    });
  }
}
