"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/verify-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "密码错误");
      // Store session token
      if (typeof window !== "undefined") {
        localStorage.setItem("admin_token", data.token);
      }
      router.push("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "密码错误");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted px-4">
      <div className="bg-white rounded-2xl shadow-lg max-w-sm w-full p-6 space-y-5">
        <div className="text-center">
          <h1 className="text-xl font-bold">管理后台</h1>
          <p className="text-sm text-muted-foreground mt-1">ResumeAI Admin</p>
        </div>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="请输入管理密码"
          className="w-full px-4 py-2.5 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          onKeyDown={(e) => e.key === "Enter" && handleLogin()}
          autoFocus
        />
        {error && <p className="text-sm text-danger text-center">{error}</p>}
        <button
          onClick={handleLogin}
          disabled={loading || !password}
          className="w-full py-2.5 bg-primary text-primary-foreground font-semibold rounded-lg hover:opacity-90 disabled:opacity-40"
        >
          {loading ? "验证中..." : "登录"}
        </button>
      </div>
    </div>
  );
}
