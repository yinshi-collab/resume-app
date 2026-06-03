import { NextRequest, NextResponse } from 'next/server';
import { initSchema, verifyUserCode, getUserByEmail } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    await initSchema();
    const { email, code } = await request.json();

    if (!email || !code) {
      return NextResponse.json({ error: '请提供邮箱和验证码' }, { status: 400 });
    }

    const user = await verifyUserCode(email.toLowerCase().trim(), code.trim());

    if (!user) {
      return NextResponse.json({ error: '验证码错误或已过期' }, { status: 401 });
    }

    return NextResponse.json({
      success: true,
      user: {
        email: user.email,
        name: user.name,
        createdAt: user.created_at,
        freeAnalysisCount: user.free_analysis_count,
      },
    });
  } catch (error) {
    console.error('Verify code error:', error);
    return NextResponse.json({ error: '验证失败' }, { status: 500 });
  }
}
