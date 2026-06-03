"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface HistoryItem {
  id: string;
  created_at: string;
  jd_text: string;
  match_score: number | null;
  status: string;
}

export default function HistoryPage() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchHistory() {
      try {
        const res = await fetch("/api/analyze/list");
        if (res.ok) {
          const data = await res.json();
          setItems(data.items || []);
        }
      } catch {
        // History fetch is best-effort
      } finally {
        setLoading(false);
      }
    }
    fetchHistory();
  }, []);

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">历史记录</h1>
        <Link
          href="/"
          className="text-sm text-primary hover:underline"
        >
          新建分析
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">
          <div className="w-8 h-8 mx-auto rounded-full border-3 border-muted border-t-primary animate-spin mb-3" />
          加载中...
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-16 bg-white border border-border rounded-xl">
          <div className="text-4xl mb-3">📭</div>
          <p className="text-muted-foreground">暂无记录</p>
          <Link
            href="/"
            className="inline-block mt-3 text-sm text-primary hover:underline"
          >
            去优化第一份简历 →
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Link
              key={item.id}
              href={`/results/${item.id}`}
              className="block bg-white border border-border rounded-xl p-4 hover:border-primary/40
                         hover:shadow-sm transition-all animate-fade-in"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-foreground truncate">
                    {item.jd_text.slice(0, 80)}...
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {item.created_at}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {item.match_score != null ? (
                    <span
                      className={`text-sm font-bold ${
                        item.match_score >= 4
                          ? "text-success"
                          : item.match_score >= 3
                          ? "text-warning"
                          : "text-danger"
                      }`}
                    >
                      {item.match_score.toFixed(1)}
                    </span>
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      {item.status === "completed"
                        ? "已完成"
                        : item.status === "failed"
                        ? "失败"
                        : "处理中"}
                    </span>
                  )}
                  <span className="text-muted-foreground">→</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
