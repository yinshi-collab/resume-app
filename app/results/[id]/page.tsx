"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import MatchResults from "@/components/MatchResults";
import PaywallModal from "@/components/PaywallModal";
import { ResumeData } from "@/lib/prompt-templates";

interface AnalysisData {
  id: string;
  matchScore: number;
  skillMatch: string;
  experienceMatch: string;
  overallAssessment: string;
  rewrittenResume: ResumeData;
  jdKeywords: string[];
  status: string;
}

export default function ResultsPage() {
  const params = useParams();
  const id = params.id as string;
  const [data, setData] = useState<AnalysisData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isPaid, setIsPaid] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [paywallType, setPaywallType] = useState<"ai_full" | "manual">("ai_full");

  // Check localStorage for existing payment
  useEffect(() => {
    if (typeof window !== "undefined") {
      const paid = localStorage.getItem(`paid_${id}`);
      if (paid === "true") setIsPaid(true);
    }
  }, [id]);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch(`/api/analyze?id=${id}`);
        const json = await res.json();

        if (!res.ok) throw new Error(json.error || "获取失败");

        if (json.status === "pending" || json.status === "processing") {
          setTimeout(fetchData, 2000);
          return;
        }

        setData(json);
      } catch (err) {
        setError(err instanceof Error ? err.message : "未知错误");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [id]);

  const handlePaymentConfirmed = useCallback(() => {
    setIsPaid(true);
    setShowPaywall(false);
    if (typeof window !== "undefined") {
      localStorage.setItem(`paid_${id}`, "true");
    }
  }, [id]);

  const handleDownload = async () => {
    try {
      const res = await fetch("/api/generate-docx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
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

  // Truncate resume sections for free preview
  const getPreviewResume = (resume: ResumeData): ResumeData => {
    return {
      ...resume,
      sections: resume.sections.map((section) => ({
        ...section,
        entries: section.entries.map((entry) => ({
          ...entry,
          bullets: entry.bullets.slice(0, 3),
          _totalBullets: entry.bullets.length,
        })),
      })),
    };
  };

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

  const previewResume = getPreviewResume(data.rewrittenResume);

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-8">
      <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
        ← 返回首页
      </Link>

      {/* Match Results — always free */}
      <section className="bg-white border border-border rounded-xl p-6 shadow-sm">
        <h2 className="text-lg font-bold mb-4">📊 匹配度分析</h2>
        <MatchResults
          matchScore={data.matchScore}
          skillMatch={data.skillMatch}
          experienceMatch={data.experienceMatch}
          overallAssessment={data.overallAssessment}
          jdKeywords={data.jdKeywords || []}
        />
      </section>

      {/* Rewritten Resume — preview or full */}
      <section className="relative">
        {/* Preview */}
        <div className="bg-white border border-border rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold">
              {isPaid ? "✅ 优化后的简历" : "📝 简历预览（前3条）"}
            </h2>
            {isPaid && (
              <button
                onClick={handleDownload}
                className="px-4 py-2 text-sm font-semibold bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity"
              >
                ⬇ 下载 Word
              </button>
            )}
          </div>

          {/* Resume content */}
          <ResumeContent resume={isPaid ? data.rewrittenResume : previewResume} isPreview={!isPaid} />
        </div>

        {/* Paywall overlay */}
        {!isPaid && (
          <div className="mt-6 space-y-4">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t-2 border-dashed border-muted-foreground/30" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-background px-4 text-sm text-muted-foreground">
                  🔒 以上为免费预览，共显示前3条经历
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => { setPaywallType("ai_full"); setShowPaywall(true); }}
                className="py-3 px-4 bg-primary text-primary-foreground font-semibold rounded-xl hover:opacity-90 transition-opacity text-sm"
              >
                ⚡ ¥19.9 解锁全文 + 下载
              </button>
              <button
                onClick={() => { setPaywallType("manual"); setShowPaywall(true); }}
                className="py-3 px-4 bg-amber-500 text-white font-semibold rounded-xl hover:opacity-90 transition-opacity text-sm"
              >
                ✨ ¥299 殷实人工精修
              </button>
            </div>

            <p className="text-xs text-muted-foreground text-center">
              ¥19.9 AI完整版包含全部内容 + Word下载<br />
              ¥299 包含AI完整版 + 15分钟语音沟通 + 殷实亲自修改
            </p>
          </div>
        )}
      </section>

      {/* Paywall Modal */}
      <PaywallModal
        isOpen={showPaywall}
        onClose={() => setShowPaywall(false)}
        analysisId={data.id}
        orderType={paywallType}
        amount={paywallType === "ai_full" ? 19.9 : 299}
        onPaymentConfirmed={handlePaymentConfirmed}
      />
    </div>
  );
}

// Simple resume content renderer (used for both preview and full)
function ResumeContent({ resume, isPreview }: { resume: ResumeData; isPreview: boolean }) {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-xl font-bold">{resume.name}</h3>
        <p className="text-sm text-muted-foreground mt-1">{resume.contact}</p>
      </div>

      {resume.sections.map((section, si) => (
        <div key={si}>
          <h4 className="text-sm font-bold uppercase tracking-wider text-foreground border-b border-border pb-1 mb-3">
            {section.title}
          </h4>
          {section.entries.map((entry, ei) => {
            const totalBullets = (entry as any)._totalBullets || entry.bullets.length;
            return (
              <div key={ei} className="mb-3">
                <div className="flex items-baseline justify-between flex-wrap gap-2 mb-1.5">
                  <span className="font-semibold text-sm text-foreground">
                    {entry.title}
                    {entry.organization && (
                      <span className="font-normal text-muted-foreground"> | {entry.organization}</span>
                    )}
                  </span>
                  <span className="text-xs text-muted-foreground">{entry.date}</span>
                </div>
                <ul className="space-y-1">
                  {entry.bullets.map((bullet, bi) => (
                    <li
                      key={bi}
                      className={`text-sm leading-relaxed pl-4 relative before:content-['•'] before:absolute before:left-0 before:text-muted-foreground
                        ${isPreview && bi >= entry.bullets.length ? 'blur-sm select-none' : 'text-foreground/85'}`}
                    >
                      {bullet}
                    </li>
                  ))}
                  {isPreview && totalBullets > entry.bullets.length && (
                    <li className="text-sm text-muted-foreground/50 italic pl-4">
                      ... 还有 {totalBullets - entry.bullets.length} 条经历 🔒
                    </li>
                  )}
                </ul>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
