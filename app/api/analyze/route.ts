import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { aiChatJSON } from '@/lib/ai';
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

    const contentType = request.headers.get('content-type') || '';
    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      jdText = (formData.get('jdText') as string) || '';
      const resumeText = formData.get('resumeText') as string;
      const resumeFile = formData.get('resumeFile') as File | null;
      depth = (formData.get('depth') as string) || 'full';

      if (resumeFile) {
        const buffer = Buffer.from(await resumeFile.arrayBuffer());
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

    // Run the AI pipeline (stateless - no DB dependency)
    // Step 1: Analyze JD
    const jdAnalysis = await aiChatJSON<JdAnalysis>(
      JD_ANALYSIS_SYSTEM_PROMPT,
      `Analyze this job description and return JSON:\n\n${prepareJdText(jdText)}`,
      { model: 'fast' }
    );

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

    const safeResult = {
      rewrittenResume: result?.rewrittenResume || { name: '', contact: '', sections: [] },
      matchScore: result?.matchScore || 3.0,
      skillMatchSummary: result?.skillMatchSummary || '未生成技能匹配分析',
      experienceMatchSummary: result?.experienceMatchSummary || '未生成经验匹配分析',
      overallAssessment: result?.overallAssessment || '分析完成',
      changesSummary: result?.changesSummary || [],
    };

    const id = uuidv4();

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
  } catch (error) {
    console.error('Analyze error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : '分析过程出错，请重试' },
      { status: 500 }
    );
  }
}
