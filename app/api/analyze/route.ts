import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { createAnalysis, updateAnalysis, getAnalysis, initSchema } from '@/lib/db';
import { aiChatJSON, aiChat } from '@/lib/ai';
import {
  JD_ANALYSIS_SYSTEM_PROMPT,
  RESUME_REWRITE_SYSTEM_PROMPT,
  JdAnalysis,
  RewrittenResume,
} from '@/lib/prompt-templates';
import { prepareJdText } from '@/lib/jd-parser';
import { parseTextResume, extractDocxText } from '@/lib/resume-parser';

export async function POST(request: NextRequest) {
  try {
    let jdText: string;
    let originalResume: string;
    let depth = 'full';

    // Handle both FormData and JSON
    const contentType = request.headers.get('content-type') || '';
    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      jdText = (formData.get('jdText') as string) || '';
      const resumeText = formData.get('resumeText') as string;
      const resumeFile = formData.get('resumeFile') as File | null;
      depth = (formData.get('depth') as string) || 'full';

      if (resumeFile) {
        const buffer = Buffer.from(await resumeFile.arrayBuffer());
        // Parse .docx files with mammoth; treat other files as plain text
        if (resumeFile.name.endsWith('.docx')) {
          originalResume = await extractDocxText(buffer);
        } else {
          originalResume = new TextDecoder().decode(buffer);
        }
      } else if (resumeText) {
        originalResume = parseTextResume(resumeText);
      } else {
        originalResume = '';
      }
    } else {
      // JSON body
      const body = await request.json();
      jdText = body.jdText || '';
      originalResume = body.resumeText || '';
      depth = body.depth || 'full';
    }

    if (!jdText) {
      return NextResponse.json({ error: '请提供职位描述 (JD)' }, { status: 400 });
    }
    if (!originalResume) {
      return NextResponse.json({ error: '请提供简历内容' }, { status: 400 });
    }

    // Initialize schema + create analysis record
    await initSchema();
    const id = uuidv4();
    await createAnalysis({
      id,
      jd_text: prepareJdText(jdText),
      original_resume: originalResume,
    });

    // Update status to processing
    await updateAnalysis(id, { status: 'processing' });

    // Run the AI pipeline
    try {
      // Step 1: Analyze JD
      const jdAnalysis = await aiChatJSON<JdAnalysis>(
        JD_ANALYSIS_SYSTEM_PROMPT,
        `Analyze this job description and return JSON:\n\n${prepareJdText(jdText)}`,
        { model: 'fast' }
      );

      // Defensive defaults for AI response
      const safeJd = {
        companyContext: jdAnalysis?.companyContext || '未提取到公司信息',
        explicitRequirements: jdAnalysis?.explicitRequirements || [],
        implicitRequirements: jdAnalysis?.implicitRequirements || [],
        keywords: jdAnalysis?.keywords || [],
        theOneThing: jdAnalysis?.theOneThing || '未提取到核心需求',
      };

      // Step 2: Rewrite resume
      const depthMode = depth === 'quick' ? '快速版（只做核心重写）' : '完整版（全面STAR化+量化+关键词注入）';

      const rewriteInput = `
## 职位描述分析
公司背景: ${safeJd.companyContext}
核心要求: ${safeJd.explicitRequirements.map((r: any) => `[${r.priority}] ${r.category}: ${r.requirement}`).join('; ')}
隐性需求: ${safeJd.implicitRequirements.join('; ')}
关键关键词: ${safeJd.keywords.join(', ')}
最关键能力: ${safeJd.theOneThing}

## 原始简历
${originalResume}

## 处理深度
${depthMode}

请基于以上信息，重写这份简历以匹配目标岗位。每个经历条目都要STAR化、量化、注入JD关键词。严格按照JSON格式返回结果。`;

      const result = await aiChatJSON<RewrittenResume>(
        RESUME_REWRITE_SYSTEM_PROMPT,
        rewriteInput,
        { model: 'pro', maxTokens: 8000 }
      );

      // Save results with safe defaults
      const safeResult = {
        rewrittenResume: result?.rewrittenResume || { name: '', contact: '', sections: [] },
        matchScore: result?.matchScore || 3.0,
        skillMatchSummary: result?.skillMatchSummary || '未生成技能匹配分析',
        experienceMatchSummary: result?.experienceMatchSummary || '未生成经验匹配分析',
        overallAssessment: result?.overallAssessment || '分析完成',
        changesSummary: result?.changesSummary || [],
      };

      await updateAnalysis(id, {
        jd_summary: JSON.stringify(safeJd),
        rewritten_resume_json: JSON.stringify(safeResult.rewrittenResume),
        match_score: safeResult.matchScore,
        skill_match: safeResult.skillMatchSummary,
        experience_match: safeResult.experienceMatchSummary,
        overall_assessment: safeResult.overallAssessment,
        status: 'completed',
      });

      return NextResponse.json({
        id,
        matchScore: safeResult.matchScore,
        skillMatch: safeResult.skillMatchSummary,
        experienceMatch: safeResult.experienceMatchSummary,
        overallAssessment: safeResult.overallAssessment,
        rewrittenResume: safeResult.rewrittenResume,
        changesSummary: safeResult.changesSummary,
        jdKeywords: safeJd.keywords,
        status: 'completed',
      });
    } catch (aiError) {
      await updateAnalysis(id, { status: 'failed' });
      throw aiError;
    }
  } catch (error) {
    console.error('Analyze error:', error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : '分析过程出错，请重试',
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ error: 'Missing id parameter' }, { status: 400 });
  }

  await initSchema();
  const record = await getAnalysis(id);
  if (!record) {
    return NextResponse.json({ error: 'Analysis not found' }, { status: 404 });
  }

  return NextResponse.json({
    id: record.id,
    matchScore: record.match_score,
    skillMatch: record.skill_match,
    experienceMatch: record.experience_match,
    overallAssessment: record.overall_assessment,
    rewrittenResume: record.rewritten_resume_json
      ? JSON.parse(record.rewritten_resume_json)
      : null,
    status: record.status,
    createdAt: record.created_at,
  });
}
