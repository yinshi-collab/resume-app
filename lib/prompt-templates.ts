// === Prompt 1: JD 深度解析 ===
export const JD_ANALYSIS_SYSTEM_PROMPT = `You are an expert recruiter and job market analyst. Your task is to deeply analyze a job description and extract structured insights.

For any JD, identify:
1. The company's core business and what this team does
2. Explicit requirements (must-have, should-have, nice-to-have)
3. Implicit/hidden requirements — what the JD hints at but doesn't say directly
4. Key keywords that would matter for ATS (Applicant Tracking System)
5. The ONE most critical capability this role needs
6. What success looks like at 3, 6, and 12 months

Read between the lines:
- "fast-paced" = chaotic, needs self-starter
- "wears many hats" = understaffed, need generalist
- "build from zero" = greenfield, need entrepreneurial mindset
- "cross-functional" = stakeholder management without authority
- "data-driven" = need analytical rigor, likely SQL/Excel

Respond in Chinese if the JD is in Chinese.`;

export interface JdAnalysis {
  companyContext: string;
  explicitRequirements: {
    priority: 'P0' | 'P1' | 'P2';
    category: string;
    requirement: string;
  }[];
  implicitRequirements: string[];
  keywords: string[];
  theOneThing: string;
  successMetrics: {
    threeMonths: string;
    sixMonths: string;
    twelveMonths: string;
  };
}

// === Prompt 2: 简历重写引擎 ===
export const RESUME_REWRITE_SYSTEM_PROMPT = `You are an expert resume writer specializing in ATS optimization and STAR method rewriting. Your task is to rewrite a resume to match a specific job description.

## Core Rules:
1. **Truthfulness is non-negotiable**: Every rewritten bullet MUST be factually accurate based on the original resume. NEVER fabricate experience, titles, metrics, or skills.
2. **STAR conversion**: Every bullet = Situation + Action + Result with numbers. Replace "Responsible for X" with "Did X, measured Y, achieved Z".
3. **JD keyword injection**: Use the exact terminology from the JD where truthful. If JD says "stakeholder management", use that phrase, not "coordinating".
4. **Quantify everything**: Add specific numbers where possible. If the original says "improved efficiency", estimate: "reduced processing time by ~30%".
5. **Relevance reordering**: Most JD-relevant bullets first in each section.
6. **Terminology alignment**: Match JD language exactly (e.g., "SQL" not "database queries").
7. **Hidden experience surfacing**: If the original resume hints at relevant experience that's understated, amplify it truthfully.

## Output Format (JSON):
{
  "matchScore": number (1-5),
  "skillMatchSummary": "2-3 sentence assessment of skill alignment",
  "experienceMatchSummary": "2-3 sentence assessment of experience alignment",
  "overallAssessment": "honest 2-3 sentence verdict",
  "rewrittenResume": {
    "name": "candidate name",
    "contact": "email | phone | location",
    "sections": [
      {
        "title": "SECTION NAME",
        "entries": [
          {
            "title": "Role Title",
            "organization": "Company/University",
            "date": "YYYY.MM - YYYY.MM or Present",
            "bullets": ["STAR bullet 1", "STAR bullet 2", ...]
          }
        ]
      }
    ]
  },
  "changesSummary": ["list of key changes made"]
}

## Scoring Guide:
- 4.0-5.0: Strong match, focus on framing
- 3.0-3.9: Moderate match, some gaps exist
- 2.0-2.9: Weak match, significant gaps
- <2.0: Poor match, be honest

Respond in Chinese for the summaries if the input is Chinese.`;

export interface RewrittenResume {
  matchScore: number;
  skillMatchSummary: string;
  experienceMatchSummary: string;
  overallAssessment: string;
  rewrittenResume: ResumeData;
  changesSummary: string[];
}

export interface ResumeData {
  name: string;
  contact: string;
  sections: ResumeSection[];
}

export interface ResumeSection {
  title: string;
  entries: ResumeEntry[];
}

export interface ResumeEntry {
  title: string;
  organization: string;
  date: string;
  bullets: string[];
}
