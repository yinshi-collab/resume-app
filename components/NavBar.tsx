"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import AuthModal from "./AuthModal";

export default function NavBar() {
  const [showAuth, setShowAuth] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setUserEmail(localStorage.getItem("user_email"));
    }
  }, []);

  const handleLogin = (email: string) => {
    setUserEmail(email);
  };

  const handleLogout = () => {
    localStorage.removeItem("user_email");
    setUserEmail(null);
  };

  return (
    <>
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-border">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="text-lg font-bold text-primary tracking-tight">
              ResumeAI
            </Link>
            <Link href="/about" className="text-sm text-muted-foreground hover:text-foreground transition-colors hidden sm:block">
              关于殷实
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/history" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              历史
            </Link>
            {userEmail ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground hidden sm:inline">{userEmail}</span>
                <button onClick={handleLogout} className="text-xs text-muted-foreground hover:text-foreground">
                  退出
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowAuth(true)}
                className="text-sm text-primary hover:underline"
              >
                登录
              </button>
            )}
          </div>
        </div>
      </nav>

      <AuthModal isOpen={showAuth} onClose={() => setShowAuth(false)} onLogin={handleLogin} />
    </>
  );
}
