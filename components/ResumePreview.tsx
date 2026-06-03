"use client";

import { ResumeData } from "@/lib/prompt-templates";

interface ResumePreviewProps {
  data: ResumeData;
  analysisId: string;
}

export default function ResumePreview({ data, analysisId }: ResumePreviewProps) {
  const handleDownload = async () => {
    try {
      const res = await fetch("/api/generate-docx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: analysisId }),
      });

      if (!res.ok) {
        const err = await res.json();
        alert(err.error || "下载失败");
        return;
      }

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

  return (
    <div className="space-y-4 animate-slide-up">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold">优化后的简历</h3>
        <button
          onClick={handleDownload}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold
                     bg-primary text-primary-foreground rounded-lg
                     hover:opacity-90 transition-opacity animate-pulse-ring"
        >
          <span>⬇</span>
          下载 Word 文档
        </button>
      </div>

      <div className="bg-white border border-border rounded-xl p-6 space-y-6 shadow-sm">
        {/* Header */}
        <div className="text-center">
          <h2 className="text-xl font-bold text-foreground">{data.name}</h2>
          <p className="text-sm text-muted-foreground mt-1">{data.contact}</p>
        </div>

        {/* Sections */}
        {data.sections.map((section, si) => (
          <div key={si}>
            <h4 className="text-sm font-bold uppercase tracking-wider text-foreground border-b border-border pb-1 mb-3">
              {section.title}
            </h4>

            {section.entries.map((entry, ei) => (
              <div key={ei} className="mb-3">
                <div className="flex items-baseline justify-between flex-wrap gap-2 mb-1.5">
                  <span className="font-semibold text-sm text-foreground">
                    {entry.title}
                    {entry.organization && (
                      <span className="font-normal text-muted-foreground">
                        {" "}
                        | {entry.organization}
                      </span>
                    )}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {entry.date}
                  </span>
                </div>
                <ul className="space-y-1">
                  {entry.bullets.map((bullet, bi) => (
                    <li
                      key={bi}
                      className="text-sm text-foreground/85 leading-relaxed pl-4 relative before:content-['•'] before:absolute before:left-0 before:text-muted-foreground"
                    >
                      {bullet}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
