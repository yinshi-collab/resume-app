"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import JDInput from "@/components/JDInput";
import ResumeUpload from "@/components/ResumeUpload";
import ProgressBar from "@/components/ProgressBar";

export default function HomePage() {
  const router = useRouter();
  const [jdText, setJdText] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [depth, setDepth] = useState<"quick" | "full">("full");
  const [status, setStatus] = useState<
    "idle" | "processing" | "completed" | "failed"
  >("idle");
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!jdText.trim()) {
      setError("请填写职位描述");
      return;
    }
    if (!resumeText.trim()) {
      setError("请上传或填写简历内容");
      return;
    }

    setError("");
    setStatus("processing");

    try {
      const formData = new FormData();
      formData.append("jdText", jdText);
      formData.append("resumeText", resumeText);
      formData.append("depth", depth);

      const res = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "分析失败");
      }

      setStatus("completed");

      // Save to sessionStorage so results page can read it
      if (typeof window !== "undefined") {
        sessionStorage.setItem(`analysis_${data.id}`, JSON.stringify(data));
      }

      // Navigate to results after a brief pause
      setTimeout(() => {
        router.push(`/results/${data.id}`);
      }, 800);
    } catch (err) {
      setStatus("failed");
      setError(err instanceof Error ? err.message : "未知错误，请重试");
    }
  };

  const canSubmit =
    jdText.trim().length > 30 && resumeText.trim().length > 20;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-8">
      {/* Hero */}
      <div className="text-center space-y-3 animate-fade-in">
        <h1 className="text-3xl font-bold tracking-tight">
          AI 简历优化助手
        </h1>
        <p className="text-muted-foreground max-w-md mx-auto">
          输入职位描述，AI 自动分析岗位需求，用 STAR 法则重写你的简历，
          注入 ATS 关键词，一键导出 Word 文档。
        </p>
      </div>

      {/* JD Input */}
      <div className="bg-white border border-border rounded-xl p-6 shadow-sm">
        <JDInput value={jdText} onChange={setJdText} loading={status === "processing"} />
      </div>

      {/* Resume Upload */}
      <div className="bg-white border border-border rounded-xl p-6 shadow-sm">
        <ResumeUpload
          value={resumeText}
          onChange={setResumeText}
          loading={status === "processing"}
        />
      </div>

      {/* Depth selector */}
      <div className="flex items-center justify-center gap-3">
        <button
          onClick={() => setDepth("quick")}
          className={`px-4 py-2 text-sm rounded-lg border transition-all
            ${
              depth === "quick"
                ? "border-primary bg-primary/5 text-primary font-semibold"
                : "border-border bg-white text-muted-foreground hover:border-muted-foreground/40"
            }`}
        >
          ⚡ 快速版
        </button>
        <button
          onClick={() => setDepth("full")}
          className={`px-4 py-2 text-sm rounded-lg border transition-all
            ${
              depth === "full"
                ? "border-primary bg-primary/5 text-primary font-semibold"
                : "border-border bg-white text-muted-foreground hover:border-muted-foreground/40"
            }`}
        >
          🎯 完整版
        </button>
      </div>

      {/* Submit */}
      <div className="text-center space-y-2">
        <button
          onClick={handleSubmit}
          disabled={!canSubmit || status === "processing"}
          className="w-full max-w-sm px-8 py-3 text-base font-semibold bg-primary text-primary-foreground
                     rounded-xl hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed
                     shadow-lg shadow-primary/25"
        >
          {status === "processing" ? "AI 优化中..." : "开始优化简历"}
        </button>
        <p className="text-xs text-muted-foreground">
          完整版更细致 | AI 处理约需 15-30 秒
        </p>
      </div>

      {/* Progress / Status */}
      {status !== "idle" && (
        <div className="bg-white border border-border rounded-xl p-6 shadow-sm">
          <ProgressBar status={status} />
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
          {error}
        </div>
      )}
    </div>
  );
}
