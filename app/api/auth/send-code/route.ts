import { NextRequest, NextResponse } from 'next/server';
import { initSchema, createOrUpdateUserCode } from '@/lib/db';

// Generate a random 6-digit code
function generateCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export async function POST(request: NextRequest) {
  try {
    await initSchema();
    const { email } = await request.json();

    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: '请输入有效的邮箱地址' }, { status: 400 });
    }

    const code = generateCode();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString(); // 10 minutes

    await createOrUpdateUserCode({
      email: email.toLowerCase().trim(),
      code,
      expiresAt,
    });

    // In production, send email via Resend API
    // For MVP, we log the code and return it (user enters it on the same device)
    console.log(`[AUTH] Verification code for ${email}: ${code}`);

    // Try to send via Resend if API key is configured
    if (process.env.RESEND_API_KEY) {
      try {
        const resendRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: 'ResumeAI <noreply@resumeai.app>',
            to: email,
            subject: 'ResumeAI 登录验证码',
            html: `<p>你的登录验证码是：<strong>${code}</strong></p><p>10分钟内有效。</p>`,
          }),
        });

        if (resendRes.ok) {
          return NextResponse.json({ success: true, message: '验证码已发送到你的邮箱' });
        }
      } catch (e) {
        console.error('Resend send error:', e);
      }
    }

    // Fallback: return code in response for MVP testing
    return NextResponse.json({
      success: true,
      message: '验证码已生成（MVP模式）',
      code, // Remove in production when Resend is configured
    });
  } catch (error) {
    console.error('Send code error:', error);
    return NextResponse.json({ error: '发送验证码失败' }, { status: 500 });
  }
}
