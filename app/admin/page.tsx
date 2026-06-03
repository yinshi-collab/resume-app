"use client";

import { useEffect, useState } from "react";

interface Stats {
  totalOrders: number;
  totalRevenue: number;
  todayOrders: number;
  todayRevenue: number;
  pendingCount: number;
  manualCount: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/stats", {
      headers: { Authorization: `Bearer ${localStorage.getItem("admin_token")}` },
    })
      .then((r) => r.json())
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 rounded-full border-3 border-muted border-t-primary animate-spin" />
      </div>
    );
  }

  const cards = [
    { label: "总订单", value: stats?.totalOrders ?? 0, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "总收入", value: `¥${((stats?.totalRevenue ?? 0) / 100).toFixed(0)}`, color: "text-green-600", bg: "bg-green-50" },
    { label: "今日订单", value: stats?.todayOrders ?? 0, color: "text-purple-600", bg: "bg-purple-50" },
    { label: "今日收入", value: `¥${((stats?.todayRevenue ?? 0) / 100).toFixed(0)}`, color: "text-amber-600", bg: "bg-amber-50" },
    { label: "待确认付款", value: stats?.pendingCount ?? 0, color: "text-red-600", bg: "bg-red-50" },
    { label: "人工精修工单", value: stats?.manualCount ?? 0, color: "text-orange-600", bg: "bg-orange-50" },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">数据概览</h1>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => (
          <div key={card.label} className={`${card.bg} rounded-xl p-4`}>
            <p className={`text-2xl font-bold ${card.color}`}>{card.value}</p>
            <p className="text-sm text-muted-foreground mt-1">{card.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
