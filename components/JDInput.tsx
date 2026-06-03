"use client";

import { useState } from "react";

interface JDInputProps {
  value: string;
  onChange: (text: string) => void;
  loading?: boolean;
}

export default function JDInput({ value, onChange, loading }: JDInputProps) {
  const [url, setUrl] = useState("");
  const [urlLoading, setUrlLoading] = useState(false);
  const [urlError, setUrlError] = useState("");

  const handleFetchUrl = async () => {
    if (!url.trim()) return;
    setUrlLoading(true);
    setUrlError("");

    try {
      const res = await fetch("/api/parse-jd", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });

      const data = await res.json();
      if (!res.ok) {
        setUrlError(data.error || "获取失败");
      } else {
        onChange(data.text);
        setUrl("");
      }
    } catch {
      setUrlError("网络错误，请重试");
    } finally {
      setUrlLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-semibold text-foreground">
        职位描述 (JD)
      </label>

      {/* URL input */}
      <div className="flex gap-2">
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="或粘贴JD链接自动抓取..."
          className="flex-1 px-3 py-2 text-sm border border-border rounded-lg bg-white
                     focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent
                     placeholder:text-muted-foreground/60"
          disabled={loading || urlLoading}
        />
        <button
          onClick={handleFetchUrl}
          disabled={loading || urlLoading || !url.trim()}
          className="px-4 py-2 text-sm font-medium bg-muted text-foreground rounded-lg
                     hover:bg-border transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {urlLoading ? "获取中..." : "抓取"}
        </button>
      </div>
      {urlError && <p className="text-xs text-danger">{urlError}</p>}

      {/* Text area */}
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="在此粘贴职位描述 (JD)...
例如：岗位职责、任职要求、加分项等。越详细越好。"
        rows={10}
        className="w-full px-4 py-3 text-sm border border-border rounded-lg bg-white
                   focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent
                   placeholder:text-muted-foreground/60 resize-y min-h-[200px]"
        disabled={loading}
      />

      <p className="text-xs text-muted-foreground">
        {value.length > 0
          ? `已输入 ${value.length} 个字符`
          : "支持粘贴JD文本或通过URL自动抓取"}
      </p>
    </div>
  );
}
