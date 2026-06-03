import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-10 space-y-6 text-sm leading-relaxed">
      <h1 className="text-2xl font-bold">服务条款</h1>
      <p className="text-muted-foreground">最后更新日期：2026年6月</p>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">1. 服务说明</h2>
        <p className="text-muted-foreground">
          ResumeAI 提供基于人工智能的简历优化服务。AI生成的简历内容仅供参考，不保证特定结果（如获得面试机会或工作offer）。
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">2. AI生成内容声明</h2>
        <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
          <li>AI优化后的简历基于您提供的原始信息，不会编造虚假经历</li>
          <li>您有责任审核AI生成的内容，确保其准确性和真实性</li>
          <li>我们强烈建议您在使用AI优化后，自行检查和调整简历内容</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">3. 人工精修服务</h2>
        <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
          <li>¥299人工精修服务包含15分钟语音沟通和简历修改</li>
          <li>付款后24小时内安排沟通时间</li>
          <li>精修交付后支持一次免费修改</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">4. 退款政策</h2>
        <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
          <li>AI优化服务：因AI服务为即时交付的数字产品，原则上不支持退款</li>
          <li>人工精修服务：沟通前可全额退款；沟通后不支持退款</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">5. 免责声明</h2>
        <p className="text-muted-foreground">
          ResumeAI 不对以下情况承担责任：用户提供的简历信息不实导致的后果；AI优化后用户未审核直接投递导致的问题；因使用本服务而产生的任何间接损失。
        </p>
      </section>

      <Link href="/" className="inline-block text-primary hover:underline">← 返回首页</Link>
    </div>
  );
}
