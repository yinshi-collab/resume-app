import { NextRequest, NextResponse } from 'next/server';
import { execSync } from 'child_process';
import { writeFileSync, unlinkSync, readFileSync, existsSync, mkdirSync } from 'fs';
import path from 'path';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { resumeData, id } = body;

    // Support both: direct resumeData JSON, or legacy analysis ID
    let data = resumeData;
    if (!data && id) {
      return NextResponse.json({ error: '请提供 resumeData 参数' }, { status: 400 });
    }
    if (!data) {
      return NextResponse.json({ error: '请提供简历数据' }, { status: 400 });
    }

    const tmpDir = path.join(process.cwd(), 'tmp');
    const jsonFile = path.join(tmpDir, `resume_${Date.now()}.json`);
    const outputFile = path.join(tmpDir, `resume_${Date.now()}.docx`);

    if (!existsSync(tmpDir)) {
      mkdirSync(tmpDir, { recursive: true });
    }

    try {
      writeFileSync(jsonFile, JSON.stringify(data, null, 2), 'utf-8');

      const scriptPath = path.join(process.cwd(), 'scripts', 'generate_resume.py');
      const cmd = `python "${scriptPath}" --output "${outputFile}" --data "${jsonFile}"`;
      execSync(cmd, { encoding: 'utf-8', timeout: 15000 });

      if (!existsSync(outputFile)) {
        throw new Error('Word file was not generated');
      }

      const fileBuffer = readFileSync(outputFile);

      return new NextResponse(fileBuffer, {
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'Content-Disposition': `attachment; filename="resume_tailored.docx"`,
        },
      });
    } finally {
      try { if (existsSync(jsonFile)) unlinkSync(jsonFile); } catch {}
      try { if (existsSync(outputFile)) unlinkSync(outputFile); } catch {}
    }
  } catch (error) {
    console.error('Generate DOCX error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Word生成失败' },
      { status: 500 }
    );
  }
}
