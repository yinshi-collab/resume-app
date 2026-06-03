import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-12 space-y-10 animate-fade-in">
      {/* Hero */}
      <div className="text-center space-y-4">
        <div className="w-24 h-24 mx-auto rounded-full bg-primary/10 flex items-center justify-center text-4xl">
          👨‍💻
        </div>
        <h1 className="text-2xl font-bold">殷实 | 你的简历顾问</h1>
        <div className="flex flex-wrap justify-center gap-2 text-sm">
          <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full">🏢 腾讯暑期实习 · 产品岗</span>
          <span className="px-3 py-1 bg-red-50 text-red-700 rounded-full">🛒 京东白条 · 校招产品经理</span>
          <span className="px-3 py-1 bg-amber-50 text-amber-700 rounded-full">✈️ 携程 · 优秀员工</span>
        </div>
      </div>

      {/* Background */}
      <section className="bg-white border border-border rounded-xl p-6 space-y-4">
        <h2 className="text-lg font-bold">我的经历</h2>
        <div className="space-y-3">
          <div className="flex gap-3">
            <div className="text-2xl shrink-0">🎓</div>
            <div>
              <p className="font-semibold text-sm">大连理工大学 (985) + 香港大学硕士</p>
              <p className="text-sm text-muted-foreground">信息管理与信息系统 · Data Science 方向</p>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="text-2xl shrink-0">💼</div>
            <div>
              <p className="font-semibold text-sm">6年互联网大厂产品经理</p>
              <p className="text-sm text-muted-foreground">腾讯 → 京东白条 → 携程，完整覆盖用户端、支付端、平台端</p>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="text-2xl shrink-0">👀</div>
            <div>
              <p className="font-semibold text-sm">看过上千份简历，面过上百人</p>
              <p className="text-sm text-muted-foreground">知道什么样的简历能在10秒内抓住面试官的眼球</p>
            </div>
          </div>
        </div>
      </section>

      {/* Philosophy */}
      <section className="bg-white border border-border rounded-xl p-6 space-y-3">
        <h2 className="text-lg font-bold">我为什么做这个</h2>
        <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
          <p>我在大厂面试过上百人。让我最难受的不是候选人能力不行，而是很多人明明有很好的经历，却因为简历写得不好，连面试机会都拿不到。</p>
          <p>简历的本质是「把你的经历翻译成面试官想看的语言」。大部分人恰好不擅长这个翻译——这不是能力问题，是视角问题。</p>
          <p>AI可以完成90%的STAR重写和关键词优化，剩下10%的「人的温度」和「面试官直觉」，由我来补上。</p>
          <p>所以有了这个产品：<strong className="text-foreground">AI秒改简历，我来做最后的把关。</strong></p>
        </div>
      </section>

      {/* Services */}
      <section className="grid grid-cols-2 gap-4">
        <div className="bg-primary/5 border border-primary/20 rounded-xl p-5 text-center space-y-3">
          <div className="text-3xl">⚡</div>
          <h3 className="font-bold">AI 快速优化</h3>
          <p className="text-3xl font-bold text-primary">¥19.9</p>
          <p className="text-xs text-muted-foreground">STAR重写 · 关键词注入 · Word下载</p>
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 text-center space-y-3">
          <div className="text-3xl">✨</div>
          <h3 className="font-bold">殷实人工精修</h3>
          <p className="text-3xl font-bold text-amber-600">¥299</p>
          <p className="text-xs text-muted-foreground">AI完整版 + 15分钟语音 + 我亲自改</p>
        </div>
      </section>

      {/* CTA */}
      <div className="text-center space-y-3">
        <Link
          href="/"
          className="inline-block px-8 py-3 bg-primary text-primary-foreground font-semibold rounded-xl hover:opacity-90 transition-opacity"
        >
          试试 AI 优化你的简历 →
        </Link>
      </div>
    </div>
  );
}
