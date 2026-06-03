"use client";

interface MatchResultsProps {
  matchScore: number;
  skillMatch: string;
  experienceMatch: string;
  overallAssessment: string;
  jdKeywords: string[];
}

function getScoreColor(score: number): string {
  if (score >= 4.0) return "text-success";
  if (score >= 3.0) return "text-warning";
  return "text-danger";
}

function getScoreLabel(score: number): string {
  if (score >= 4.0) return "匹配度较高";
  if (score >= 3.0) return "匹配度中等";
  if (score >= 2.0) return "匹配度偏低";
  return "匹配度较低";
}

function getScoreRingStyle(score: number): string {
  const pct = (score / 5) * 100;
  // SVG circle circumference: 2 * PI * r (r=40)
  const circumference = 2 * Math.PI * 40;
  const offset = circumference - (pct / 100) * circumference;

  if (score >= 4.0) return `stroke-dasharray: ${circumference}; stroke-dashoffset: ${offset}; stroke: #10b981;`;
  if (score >= 3.0) return `stroke-dasharray: ${circumference}; stroke-dashoffset: ${offset}; stroke: #f59e0b;`;
  return `stroke-dasharray: ${circumference}; stroke-dashoffset: ${offset}; stroke: #ef4444;`;
}

export default function MatchResults({
  matchScore,
  skillMatch,
  experienceMatch,
  overallAssessment,
  jdKeywords,
}: MatchResultsProps) {
  return (
    <div className="space-y-6 animate-slide-up">
      {/* Score ring */}
      <div className="flex flex-col items-center gap-3">
        <div className="relative w-32 h-32">
          <svg className="w-32 h-32 -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="8"
            />
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              strokeWidth="8"
              strokeLinecap="round"
              style={{
                strokeDasharray: 2 * Math.PI * 40,
                strokeDashoffset:
                  2 * Math.PI * 40 - (matchScore / 5) * (2 * Math.PI * 40),
                stroke:
                  matchScore >= 4
                    ? "#10b981"
                    : matchScore >= 3
                    ? "#f59e0b"
                    : "#ef4444",
              }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span
              className={`text-3xl font-bold ${getScoreColor(matchScore)}`}
            >
              {matchScore.toFixed(1)}
            </span>
            <span className="text-xs text-muted-foreground">/ 5.0</span>
          </div>
        </div>
        <span className={`text-sm font-semibold ${getScoreColor(matchScore)}`}>
          {getScoreLabel(matchScore)}
        </span>
      </div>

      {/* Summaries */}
      <div className="grid gap-3">
        <div className="bg-blue-50 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-blue-800 mb-1">技能匹配</h4>
          <p className="text-sm text-blue-700">{skillMatch}</p>
        </div>
        <div className="bg-amber-50 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-amber-800 mb-1">经验匹配</h4>
          <p className="text-sm text-amber-700">{experienceMatch}</p>
        </div>
      </div>

      {/* Overall assessment */}
      <div className="bg-white border border-border rounded-lg p-4">
        <h4 className="text-sm font-semibold text-foreground mb-2">综合评价</h4>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {overallAssessment}
        </p>
      </div>

      {/* JD Keywords */}
      {jdKeywords.length > 0 && (
        <div className="bg-white border border-border rounded-lg p-4">
          <h4 className="text-sm font-semibold text-foreground mb-2">
            JD 核心关键词
          </h4>
          <div className="flex flex-wrap gap-2">
            {jdKeywords.map((kw) => (
              <span
                key={kw}
                className="inline-block px-2.5 py-1 text-xs font-medium bg-primary/10 text-primary rounded-full"
              >
                {kw}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
