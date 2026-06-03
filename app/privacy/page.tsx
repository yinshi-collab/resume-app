import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-10 space-y-6 text-sm leading-relaxed">
      <h1 className="text-2xl font-bold">隐私政策</h1>
      <p className="text-muted-foreground">最后更新日期：2026年6月</p>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">1. 我们收集的信息</h2>
        <p>当您使用 ResumeAI 服务时，我们可能收集以下信息：</p>
        <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
          <li><strong>简历内容</strong>：您上传或粘贴的简历文本，用于AI分析和优化</li>
          <li><strong>职位描述</strong>：您输入的JD文本，用于匹配分析</li>
          <li><strong>邮箱地址</strong>：用于登录和接收服务通知</li>
          <li><strong>订单信息</strong>：支付记录和服务类型</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">2. 信息使用方式</h2>
        <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
          <li>简历和JD数据仅用于生成AI优化结果，不会用于其他目的</li>
          <li>我们不会将您的简历内容用于训练AI模型</li>
          <li>我们不会向第三方出售或分享您的个人信息</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">3. 数据存储与删除</h2>
        <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
          <li>您的数据存储在加密的云数据库中</li>
          <li>AI分析完成后24小时内，原始JD文本将被自动清除</li>
          <li>您可以随时联系我们删除所有个人数据</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">4. 联系方式</h2>
        <p className="text-muted-foreground">
          如有任何隐私相关的问题，请发送邮件至 yin_shi@yeah.net。
        </p>
      </section>

      <Link href="/" className="inline-block text-primary hover:underline">← 返回首页</Link>
    </div>
  );
}
