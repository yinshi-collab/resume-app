"use client";

import { useState, useEffect, useCallback } from "react";

interface PaywallModalProps {
  isOpen: boolean;
  onClose: () => void;
  analysisId: string;
  orderType: "ai_full" | "manual";
  amount: number;
  onPaymentConfirmed: () => void;
}

export default function PaywallModal({
  isOpen,
  onClose,
  analysisId,
  orderType,
  amount,
  onPaymentConfirmed,
}: PaywallModalProps) {
  const [step, setStep] = useState<"qr" | "waiting" | "confirmed">("qr");
  const [orderId, setOrderId] = useState("");
  const [error, setError] = useState("");

  const isManual = orderType === "manual";

  // Poll for payment confirmation
  const checkOrderStatus = useCallback(async () => {
    if (!orderId) return;
    try {
      const res = await fetch(`/api/orders?orderId=${orderId}`);
      if (res.ok) {
        const data = await res.json();
        if (data.status === "paid" || data.status === "completed") {
          setStep("confirmed");
          setTimeout(() => onPaymentConfirmed(), 1000);
        }
      }
    } catch {
      // Keep polling
    }
  }, [orderId, onPaymentConfirmed]);

  useEffect(() => {
    if (step !== "waiting") return;
    const interval = setInterval(checkOrderStatus, 3000);
    return () => clearInterval(interval);
  }, [step, checkOrderStatus]);

  const handlePaid = async () => {
    setError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          analysisId,
          orderType,
          amount,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "创建订单失败");
      }

      const data = await res.json();
      setOrderId(data.orderId);
      setStep("waiting");
    } catch (err) {
      // If API fails, still proceed to waiting (no DB dependency in v2)
      setStep("waiting");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 animate-fade-in" onClick={(e) => e.stopPropagation()}>
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors text-lg leading-none z-10"
        >
          ✕
        </button>

        {step === "qr" && (
          <div className="space-y-5 text-center pt-2">
            <div>
              <h3 className="text-xl font-bold">
                {isManual ? "殷实人工精修" : "解锁完整简历"}
              </h3>
              <p className="text-3xl font-bold text-primary mt-2">
                ¥{amount}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                {isManual
                  ? "AI完整版 + 15分钟语音沟通 + 殷实亲改"
                  : "完整简历预览 + Word文档下载"}
              </p>
            </div>

            {/* WeChat QR Code Placeholder */}
            <div className="bg-muted rounded-xl p-6 space-y-3">
              <div className="bg-white w-48 h-48 mx-auto rounded-lg border-2 border-border flex items-center justify-center">
                <div className="text-center text-muted-foreground">
                  <div className="text-4xl mb-2">💳</div>
                  <p className="text-xs">微信收款码</p>
                  <p className="text-xs">（替换为你的真实收款码）</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                请使用微信扫码支付 ¥{amount}
              </p>
            </div>

            <div className="space-y-2">
              <button
                onClick={handlePaid}
                className="w-full py-3 bg-primary text-primary-foreground font-semibold rounded-xl hover:opacity-90 transition-opacity"
              >
                我已付款，下一步
              </button>
              <button
                onClick={onClose}
                className="w-full py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                稍后再付，先关闭
              </button>
              {isManual && (
                <p className="text-xs text-muted-foreground">
                  付款后殷实将在24小时内联系你预约沟通时间
                </p>
              )}
            </div>

            {error && (
              <p className="text-sm text-danger bg-red-50 rounded-lg p-3">
                {error}
              </p>
            )}
          </div>
        )}

        {step === "waiting" && (
          <div className="space-y-5 text-center py-4">
            <div className="w-16 h-16 mx-auto rounded-full border-4 border-muted border-t-primary animate-spin" />
            <div>
              <h3 className="text-lg font-bold">等待确认付款</h3>
              <p className="text-sm text-muted-foreground mt-2">
                我们正在确认你的付款，通常需要 2-5 分钟。
                <br />
                你也可以截图发给殷实微信加速确认。
              </p>
            </div>
            {isManual && (
              <div className="bg-amber-50 rounded-lg p-3 text-sm text-amber-800">
                人工精修订单：付款确认后，殷实会在24小时内联系你
              </div>
            )}
            <button
              onClick={onClose}
              className="w-full py-2.5 text-sm font-medium text-primary border border-primary rounded-lg hover:bg-primary/5 transition-colors"
            >
              关闭窗口，稍后查看
            </button>
          </div>
        )}

        {step === "confirmed" && (
          <div className="space-y-4 text-center py-6">
            <div className="text-5xl">✅</div>
            <div>
              <h3 className="text-lg font-bold text-success">付款已确认！</h3>
              <p className="text-sm text-muted-foreground mt-1">
                正在为你解锁完整内容...
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
