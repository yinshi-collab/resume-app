import { NextRequest, NextResponse } from 'next/server';
import { fetchJdFromUrl, prepareJdText } from '@/lib/jd-parser';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url } = body;

    if (!url) {
      return NextResponse.json({ error: '请提供JD链接' }, { status: 400 });
    }

    // Basic URL validation
    let validUrl: URL;
    try {
      validUrl = new URL(url);
      if (!['http:', 'https:'].includes(validUrl.protocol)) {
        return NextResponse.json({ error: '只支持 http/https 链接' }, { status: 400 });
      }
    } catch {
      return NextResponse.json({ error: '无效的URL格式' }, { status: 400 });
    }

    const rawText = await fetchJdFromUrl(url);
    const cleaned = prepareJdText(rawText);

    if (!cleaned || cleaned.length < 50) {
      return NextResponse.json(
        {
          error: '未能从链接提取到足够内容，请尝试直接粘贴JD文本',
          rawPreview: cleaned.slice(0, 200),
        },
        { status: 422 }
      );
    }

    return NextResponse.json({
      text: cleaned,
      length: cleaned.length,
      source: url,
    });
  } catch (error) {
    console.error('Parse JD error:', error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'JD解析失败，请尝试直接粘贴文本',
      },
      { status: 500 }
    );
  }
}
