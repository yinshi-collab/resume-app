import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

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
        {/* Navbar */}
        <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-border">
          <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
            <a
              href="/"
              className="text-lg font-bold text-primary tracking-tight"
            >
              ResumeAI
            </a>
            <div className="flex items-center gap-4">
              <a
                href="/history"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                历史记录
              </a>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-1">{children}</main>

        {/* Footer */}
        <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">
          ResumeAI — AI-powered resume optimization
        </footer>
      </body>
    </html>
  );
}
