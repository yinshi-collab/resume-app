"use client";

import { useState, useRef } from "react";

interface ResumeUploadProps {
  value: string;
  onChange: (text: string) => void;
  loading?: boolean;
}

export default function ResumeUpload({
  value,
  onChange,
  loading,
}: ResumeUploadProps) {
  const [dragOver, setDragOver] = useState(false);
  const [fileName, setFileName] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setFileName(file.name);

    try {
      if (file.name.endsWith(".docx")) {
        // Use mammoth for Word parsing in browser
        // mammoth in browser accepts { arrayBuffer: ArrayBuffer }
        const { default: mammoth } = await import("mammoth");
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer: arrayBuffer as any });
        const text = result.value.trim();
        if (!text) {
          onChange("Word 文件解析为空，请确认文件内容或直接粘贴简历文本");
        } else {
          onChange(text);
        }
      } else if (
        file.name.endsWith(".txt") ||
        file.name.endsWith(".md") ||
        file.name.endsWith(".text")
      ) {
        const text = await file.text();
        onChange(text.trim());
      } else {
        onChange("不支持的文件格式，请上传 .docx / .txt / .md 文件");
      }
    } catch {
      onChange("文件解析失败，请尝试直接粘贴简历文本");
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-semibold text-foreground">
        你的简历
      </label>

      {/* Upload area */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all
          ${
            dragOver
              ? "border-primary bg-primary/5 scale-[1.01]"
              : "border-border hover:border-muted-foreground/40 bg-white"
          }
          ${loading ? "pointer-events-none opacity-50" : ""}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".docx,.txt,.md"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
          className="hidden"
        />
        <div className="space-y-2">
          <div className="text-3xl">📄</div>
          {fileName ? (
            <p className="text-sm font-medium text-success">
              ✅ {fileName} 已上传
            </p>
          ) : (
            <>
              <p className="text-sm font-medium text-foreground">
                点击或拖拽上传简历文件
              </p>
              <p className="text-xs text-muted-foreground">
                支持 .docx / .txt / .md 格式
              </p>
            </>
          )}
        </div>
      </div>

      {/* Or paste text */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="bg-background px-2 text-muted-foreground">
            或者直接粘贴简历文本
          </span>
        </div>
      </div>

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="在此粘贴简历内容...
包括：姓名、联系方式、工作经历、教育背景、项目经历、技能等"
        rows={8}
        className="w-full px-4 py-3 text-sm border border-border rounded-lg bg-white
                   focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent
                   placeholder:text-muted-foreground/60 resize-y min-h-[160px]"
        disabled={loading}
      />

      <p className="text-xs text-muted-foreground">
        {value.length > 0
          ? `已解析 ${value.length} 个字符`
          : "简历内容仅用于AI分析，不会存储到服务器"}
      </p>
    </div>
  );
}
