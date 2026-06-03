"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import MatchResults from "@/components/MatchResults";
import ResumePreview from "@/components/ResumePreview";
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

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch(`/api/analyze?id=${id}`);
        const json = await res.json();

        if (!res.ok) throw new Error(json.error || "获取失败");

        if (json.status === "pending" || json.status === "processing") {
          // Poll again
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
        <Link
          href="/"
          className="inline-block text-sm text-primary hover:underline"
        >
          返回首页
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-8">
      {/* Back link */}
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        ← 返回首页
      </Link>

      {/* Match Results */}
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

      {/* Rewritten Resume */}
      <section>
        <ResumePreview data={data.rewrittenResume} analysisId={data.id} />
      </section>
    </div>
  );
}
