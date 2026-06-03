"use client";

import { useEffect, useState } from "react";

interface ProgressBarProps {
  status: "pending" | "processing" | "completed" | "failed";
}

const MESSAGES = [
  "正在解析职位描述...",
  "提取关键需求与关键词...",
  "分析简历与JD的匹配度...",
  "STAR法则重写经历...",
  "注入ATS关键词...",
  "量化成果数据...",
  "生成优化后的简历...",
];

export default function ProgressBar({ status }: ProgressBarProps) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (status !== "processing") return;

    const interval = setInterval(() => {
      setStep((s) => (s < MESSAGES.length - 1 ? s + 1 : s));
    }, 2000);

    return () => clearInterval(interval);
  }, [status]);

  if (status === "pending") return null;

  if (status === "failed") {
    return (
      <div className="text-center py-8">
        <div className="text-3xl mb-3">⚠️</div>
        <p className="text-danger font-medium">处理失败，请重试</p>
      </div>
    );
  }

  if (status === "completed") {
    return (
      <div className="text-center py-8 animate-fade-in">
        <div className="text-3xl mb-3">✅</div>
        <p className="text-success font-medium">优化完成！</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 py-8 animate-fade-in">
      {/* Spinner */}
      <div className="flex justify-center">
        <div className="w-16 h-16 rounded-full border-4 border-muted border-t-primary animate-spin" />
      </div>

      {/* Progress messages */}
      <div className="space-y-2">
        {MESSAGES.map((msg, i) => (
          <div
            key={msg}
            className={`flex items-center gap-3 text-sm transition-all duration-300
              ${i < step ? "text-muted-foreground" : ""}
              ${i === step ? "text-foreground font-medium" : ""}
              ${i > step ? "text-muted-foreground/30" : ""}`}
          >
            <span className="w-5 text-center">
              {i < step ? "✅" : i === step ? "🔄" : "○"}
            </span>
            <span>{msg}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
