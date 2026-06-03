import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import NavBar from "@/components/NavBar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ResumeAI - AI简历优化",
  description:
    "输入职位描述，AI自动优化你的简历。STAR法则重写、ATS关键词匹配、匹配度评分、Word文档导出。",
  keywords: ["简历优化", "AI改简历", "ATS", "求职", "简历重写"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-CN"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <NavBar />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground space-y-2">
          <div className="flex justify-center gap-4">
            <Link href="/about" className="hover:text-foreground transition-colors">关于殷实</Link>
            <Link href="/privacy" className="hover:text-foreground transition-colors">隐私政策</Link>
            <Link href="/terms" className="hover:text-foreground transition-colors">服务条款</Link>
          </div>
          <p>ResumeAI — AI-powered resume optimization</p>
        </footer>
      </body>
    </html>
  );
}
