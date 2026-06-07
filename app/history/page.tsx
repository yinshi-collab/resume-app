"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const HISTORY_KEY = "resumeai_history";

interface HistoryItem {
  id: string;
  createdAt: string;
  rewrittenResume?: { name?: string };
  matchScore?: number;
}

export default function HistoryPage() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (raw) {
        setItems(JSON.parse(raw));
      }
    } catch {}
    setLoaded(true);
  }, []);

  const handleClear = () => {
    if (confirm("确认清空所有历史记录？")) {
      localStorage.removeItem(HISTORY_KEY);
      setItems([]);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">历史记录</h1>
        <div className="flex gap-3">
          {items.length > 0 && (
            <button onClick={handleClear} className="text-xs text-muted-foreground hover:text-danger">清空</button>
          )}
          <Link href="/" className="text-sm text-primary hover:underline">新建分析</Link>
        </div>
      </div>

      {!loaded ? (
        <div className="text-center py-12 text-muted-foreground">
          <div className="w-8 h-8 mx-auto rounded-full border-3 border-muted border-t-primary animate-spin mb-3" />
          加载中...
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-16 bg-white border border-border rounded-xl">
          <div className="text-4xl mb-3">📭</div>
          <p className="text-muted-foreground">暂无记录</p>
          <Link href="/" className="inline-block mt-3 text-sm text-primary hover:underline">去优化第一份简历 →</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Link key={item.id} href={`/results/${item.id}`}
              className="block bg-white border border-border rounded-xl p-4 hover:border-primary/40 hover:shadow-sm transition-all">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-foreground">
                    {item.rewrittenResume?.name || "简历分析"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {item.createdAt ? new Date(item.createdAt).toLocaleString("zh-CN") : "未知时间"}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {item.matchScore != null && (
                    <span className={`text-sm font-bold ${
                      item.matchScore >= 4 ? "text-success" : item.matchScore >= 3 ? "text-warning" : "text-danger"
                    }`}>
                      {item.matchScore.toFixed(1)}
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
