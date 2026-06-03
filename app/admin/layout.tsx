"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (pathname === "/admin/login") {
      setChecking(false);
      return;
    }

    const token = localStorage.getItem("admin_token");
    if (token) {
      // Verify token with server
      fetch("/api/admin/verify-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      })
        .then((r) => r.json())
        .then((d) => {
          if (d.valid) {
            setAuthorized(true);
          } else {
            localStorage.removeItem("admin_token");
            router.push("/admin/login");
          }
        })
        .catch(() => router.push("/admin/login"))
        .finally(() => setChecking(false));
    } else {
      router.push("/admin/login");
      setChecking(false);
    }
  }, [pathname, router]);

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted">
        <div className="w-8 h-8 rounded-full border-3 border-muted border-t-primary animate-spin" />
      </div>
    );
  }

  if (!authorized) return null;

  return (
    <div className="min-h-screen bg-muted flex">
      {/* Sidebar */}
      <aside className="w-56 bg-white border-r border-border p-4 space-y-2 shrink-0">
        <div className="text-sm font-bold text-primary px-3 py-2">ResumeAI 管理</div>
        <Link href="/admin" className={`block px-3 py-2 text-sm rounded-lg ${pathname === "/admin" ? "bg-primary/10 text-primary font-semibold" : "text-muted-foreground hover:bg-muted"}`}>
          📊 概览
        </Link>
        <Link href="/admin/orders" className={`block px-3 py-2 text-sm rounded-lg ${pathname === "/admin/orders" ? "bg-primary/10 text-primary font-semibold" : "text-muted-foreground hover:bg-muted"}`}>
          📋 订单管理
        </Link>
        <Link href="/" className="block px-3 py-2 text-sm text-muted-foreground hover:bg-muted rounded-lg">
          ← 返回前台
        </Link>
      </aside>

      {/* Content */}
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
