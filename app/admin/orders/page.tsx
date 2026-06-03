"use client";

import { useEffect, useState, useCallback } from "react";

interface Order {
  id: string;
  user_email: string | null;
  order_type: string;
  amount: number;
  status: string;
  created_at: string;
  analysis_id: string | null;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"all" | "pending" | "manual">("all");

  const fetchOrders = useCallback(async () => {
    const token = localStorage.getItem("admin_token");
    const res = await fetch("/api/admin/orders", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      setOrders(data.orders || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleConfirmPayment = async (orderId: string) => {
    const token = localStorage.getItem("admin_token");
    const res = await fetch("/api/admin/confirm-payment", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ orderId }),
    });
    if (res.ok) {
      fetchOrders();
    } else {
      alert("确认失败");
    }
  };

  const handleUpdateStatus = async (orderId: string, status: string) => {
    const token = localStorage.getItem("admin_token");
    const res = await fetch("/api/admin/update-order", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ orderId, status }),
    });
    if (res.ok) {
      fetchOrders();
    } else {
      alert("更新失败");
    }
  };

  const filtered = orders.filter((o) => {
    if (tab === "pending") return o.status === "pending";
    if (tab === "manual") return o.order_type === "manual";
    return true;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 rounded-full border-3 border-muted border-t-primary animate-spin" />
      </div>
    );
  }

  const statusLabel: Record<string, string> = {
    pending: "待付款",
    paid: "已付款",
    completed: "已完成",
    refunded: "已退款",
  };

  const statusColor: Record<string, string> = {
    pending: "bg-red-100 text-red-700",
    paid: "bg-green-100 text-green-700",
    completed: "bg-blue-100 text-blue-700",
    refunded: "bg-gray-100 text-gray-500",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">订单管理</h1>
        <div className="flex gap-2">
          {(["all", "pending", "manual"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-3 py-1.5 text-sm rounded-lg ${
                tab === t ? "bg-primary text-primary-foreground" : "bg-white text-muted-foreground border border-border"
              }`}
            >
              {t === "all" ? "全部" : t === "pending" ? "待确认" : "人工精修"}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-border overflow-hidden">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground text-sm">暂无订单</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-muted">
              <tr>
                <th className="text-left px-4 py-2.5 font-semibold">时间</th>
                <th className="text-left px-4 py-2.5 font-semibold">类型</th>
                <th className="text-left px-4 py-2.5 font-semibold">金额</th>
                <th className="text-left px-4 py-2.5 font-semibold">状态</th>
                <th className="text-left px-4 py-2.5 font-semibold">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((order) => (
                <tr key={order.id} className="border-t border-border">
                  <td className="px-4 py-2.5 text-muted-foreground">
                    {order.created_at?.slice(0, 16) || "-"}
                  </td>
                  <td className="px-4 py-2.5">
                    {order.order_type === "manual" ? (
                      <span className="text-amber-600 font-semibold">✨ 人工精修</span>
                    ) : (
                      "AI优化"
                    )}
                  </td>
                  <td className="px-4 py-2.5 font-semibold">¥{order.amount}</td>
                  <td className="px-4 py-2.5">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColor[order.status] || ""}`}>
                      {statusLabel[order.status] || order.status}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex gap-1.5">
                      {order.status === "pending" && (
                        <button
                          onClick={() => handleConfirmPayment(order.id)}
                          className="px-2.5 py-1 text-xs bg-green-500 text-white rounded-md hover:bg-green-600"
                        >
                          确认付款
                        </button>
                      )}
                      {order.order_type === "manual" && order.status === "paid" && (
                        <button
                          onClick={() => handleUpdateStatus(order.id, "completed")}
                          className="px-2.5 py-1 text-xs bg-blue-500 text-white rounded-md hover:bg-blue-600"
                        >
                          标记完成
                        </button>
                      )}
                      {order.status === "paid" && order.order_type === "ai_full" && (
                        <button
                          onClick={() => handleUpdateStatus(order.id, "completed")}
                          className="px-2.5 py-1 text-xs bg-blue-500 text-white rounded-md hover:bg-blue-600"
                        >
                          标记完成
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
