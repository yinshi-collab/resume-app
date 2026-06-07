"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import MatchResults from "@/components/MatchResults";
import PaywallModal from "@/components/PaywallModal";
import { ResumeData } from "@/lib/prompt-templates";

// localStorage key for storing analysis results
const HISTORY_KEY = "resumeai_history";

interface AnalysisData {
  id: string;
  matchScore: number;
  skillMatch: string;
  experienceMatch: string;
  overallAssessment: string;
  rewrittenResume: ResumeData;
  jdKeywords: string[];
  status: string;
  createdAt?: string;
}

function saveToHistory(data: AnalysisData) {
  try {
    const existing = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
    const idx = existing.findIndex((item: any) => item.id === data.id);
    const entry = { ...data, createdAt: data.createdAt || new Date().toISOString() };
    if (idx >= 0) {
      existing[idx] = entry;
    } else {
      existing.unshift(entry);
    }
    // Keep last 50 entries
    localStorage.setItem(HISTORY_KEY, JSON.stringify(existing.slice(0, 50)));
  } catch {}
}

export default function ResultsPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const id = params.id as string;
  const [data, setData] = useState<AnalysisData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isPaid, setIsPaid] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [paywallType, setPaywallType] = useState<"ai_full" | "manual">("ai_full");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const paid = localStorage.getItem(`paid_${id}`);
      if (paid === "true") setIsPaid(true);
    }

    // Try to get data from sessionStorage (passed from home page)
    const sessionData = typeof window !== "undefined" ? sessionStorage.getItem(`analysis_${id}`) : null;
    if (sessionData) {
      try {
        const parsed = JSON.parse(sessionData);
        setData(parsed);
        saveToHistory(parsed);
        setLoading(false);
        return;
      } catch {}
    }

    // Try localStorage history
    try {
      const history = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
      const found = history.find((item: any) => item.id === id);
      if (found) {
        setData(found);
        setLoading(false);
        return;
      }
    } catch {}

    setLoading(false);
    setError("结果未找到，请重新分析");
  }, [id]);

  const handlePaymentConfirmed = useCallback(() => {
    setIsPaid(true);
    setShowPaywall(false);
    if (typeof window !== "undefined") {
      localStorage.setItem(`paid_${id}`, "true");
    }
  }, [id]);

  const handleDownload = async () => {
    if (!data?.rewrittenResume) return;
    try {
      const res = await fetch("/api/generate-docx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeData: data.rewrittenResume }),
      });

      if (!res.ok) throw new Error("下载失败");

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "resume_tailored.docx";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      alert("下载失败，请重试");
    }
  };

  const getPreviewResume = (resume: ResumeData): ResumeData => ({
    ...resume,
    sections: resume.sections.map((s) => ({
      ...s,
      entries: s.entries.map((e) => ({
        ...e,
        bullets: e.bullets.slice(0, 3),
        _totalBullets: e.bullets.length,
      })),
    })),
  });

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="w-12 h-12 mx-auto rounded-full border-4 border-muted border-t-primary animate-spin" />
        <p className="mt-4 text-muted-foreground">加载结果中...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="text-4xl">😕</div>
        <p className="text-danger">{error || "结果不存在"}</p>
        <Link href="/" className="inline-block text-sm text-primary hover:underline">返回首页</Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-8">
      <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">← 返回首页</Link>

      <section className="bg-white border border-border rounded-xl p-6 shadow-sm">
        <h2 className="text-lg font-bold mb-4">📊 匹配度分析</h2>
        <MatchResults {...data} jdKeywords={data.jdKeywords || []} />
      </section>

      <section className="relative">
        <div className="bg-white border border-border rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold">{isPaid ? "✅ 优化后的简历" : "📝 简历预览（前3条）"}</h2>
            {isPaid && (
              <button onClick={handleDownload} className="px-4 py-2 text-sm font-semibold bg-primary text-primary-foreground rounded-lg hover:opacity-90">
                ⬇ 下载 Word
              </button>
            )}
          </div>
          <ResumeContent resume={isPaid ? data.rewrittenResume : getPreviewResume(data.rewrittenResume)} isPreview={!isPaid} />
        </div>

        {!isPaid && (
          <div className="mt-6 space-y-4">
            <div className="relative">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t-2 border-dashed border-muted-foreground/30" /></div>
              <div className="relative flex justify-center"><span className="bg-background px-4 text-sm text-muted-foreground">🔒 以上为免费预览，共显示前3条经历</span></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => { setPaywallType("ai_full"); setShowPaywall(true); }} className="py-3 px-4 bg-primary text-primary-foreground font-semibold rounded-xl hover:opacity-90 text-sm">⚡ ¥19.9 解锁全文 + 下载</button>
              <button onClick={() => { setPaywallType("manual"); setShowPaywall(true); }} className="py-3 px-4 bg-amber-500 text-white font-semibold rounded-xl hover:opacity-90 text-sm">✨ ¥299 殷实人工精修</button>
            </div>
          </div>
        )}
      </section>

      <PaywallModal isOpen={showPaywall} onClose={() => setShowPaywall(false)} analysisId={data.id} orderType={paywallType} amount={paywallType === "ai_full" ? 19.9 : 299} onPaymentConfirmed={handlePaymentConfirmed} />
    </div>
  );
}

function ResumeContent({ resume, isPreview }: { resume: ResumeData; isPreview: boolean }) {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-xl font-bold">{resume.name}</h3>
        <p className="text-sm text-muted-foreground mt-1">{resume.contact}</p>
      </div>
      {resume.sections.map((section, si) => (
        <div key={si}>
          <h4 className="text-sm font-bold uppercase tracking-wider text-foreground border-b border-border pb-1 mb-3">{section.title}</h4>
          {section.entries.map((entry, ei) => (
            <div key={ei} className="mb-3">
              <div className="flex items-baseline justify-between flex-wrap gap-2 mb-1.5">
                <span className="font-semibold text-sm text-foreground">{entry.title}{entry.organization && <span className="font-normal text-muted-foreground"> | {entry.organization}</span>}</span>
                <span className="text-xs text-muted-foreground">{entry.date}</span>
              </div>
              <ul className="space-y-1">
                {entry.bullets.map((bullet, bi) => (
                  <li key={bi} className="text-sm leading-relaxed pl-4 relative before:content-['•'] before:absolute before:left-0 before:text-muted-foreground text-foreground/85">{bullet}</li>
                ))}
                {isPreview && (entry as any)._totalBullets > entry.bullets.length && (
                  <li className="text-sm text-muted-foreground/50 italic pl-4">... 还有 {(entry as any)._totalBullets - entry.bullets.length} 条经历 🔒</li>
                )}
              </ul>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
