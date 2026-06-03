import { NextRequest, NextResponse } from 'next/server';
import { getAnalysis, initSchema } from '@/lib/db';
import { execSync } from 'child_process';
import { writeFileSync, unlinkSync, readFileSync, existsSync } from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json({ error: 'Missing analysis id' }, { status: 400 });
    }

    await initSchema();
    const record = await getAnalysis(id);
    if (!record) {
      return NextResponse.json({ error: 'Analysis not found' }, { status: 404 });
    }

    if (!record.rewritten_resume_json) {
      return NextResponse.json(
        { error: 'Resume not yet generated' },
        { status: 400 }
      );
    }

    const resumeData = JSON.parse(record.rewritten_resume_json);

    // Write temporary JSON file for the Python script
    const tmpDir = path.join(process.cwd(), 'data');
    const jsonFile = path.join(tmpDir, `resume_${id}.json`);
    const outputFile = path.join(tmpDir, `resume_${id}.docx`);

    // Ensure data directory exists
    if (!existsSync(tmpDir)) {
      const { mkdirSync } = await import('fs');
      mkdirSync(tmpDir, { recursive: true });
    }

    try {
      writeFileSync(jsonFile, JSON.stringify(resumeData, null, 2), 'utf-8');

      // Call Python script
      const scriptPath = path.join(process.cwd(), 'scripts', 'generate_resume.py');
      const cmd = `python "${scriptPath}" --output "${outputFile}" --data "${jsonFile}"`;
      execSync(cmd, { encoding: 'utf-8', timeout: 15000 });

      if (!existsSync(outputFile)) {
        throw new Error('Word file was not generated');
      }

      const fileBuffer = readFileSync(outputFile);

      return new NextResponse(fileBuffer, {
        headers: {
          'Content-Type':
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'Content-Disposition': `attachment; filename="resume_tailored.docx"`,
        },
      });
    } finally {
      // Cleanup temp files
      try {
        if (existsSync(jsonFile)) unlinkSync(jsonFile);
        if (existsSync(outputFile)) unlinkSync(outputFile);
      } catch {
        // Best effort cleanup
      }
    }
  } catch (error) {
    console.error('Generate DOCX error:', error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Word生成失败',
      },
      { status: 500 }
    );
  }
}
