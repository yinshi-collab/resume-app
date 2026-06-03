import mammoth from 'mammoth';

/**
 * Extract plain text from a .docx file buffer.
 * Falls back gracefully for other file types.
 */
export async function extractDocxText(buffer: Buffer): Promise<string> {
  const result = await mammoth.extractRawText({ buffer });
  return result.value.trim();
}

/**
 * Extract plain text from a .txt or pasted resume.
 */
export function parseTextResume(text: string): string {
  // Basic cleanup: normalize whitespace, remove excessive blank lines
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Simple structured parse of a resume text into sections.
 * Tries to identify common section headers (工作经验, 教育背景, 项目经历, etc.)
 */
export function parseResumeStructure(text: string): {
  name?: string;
  contact?: string;
  sections: { title: string; content: string }[];
} {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);

  // First line is usually the name
  const name = lines[0] || undefined;
  // Second line is usually contact info
  const contact = lines[1] || undefined;

  const sectionHeaders = [
    '工作经验', 'WORK EXPERIENCE', 'Experience',
    '教育背景', 'EDUCATION', 'Education',
    '项目经历', 'PROJECTS', 'Projects',
    '技能', 'SKILLS', 'Skills',
    '实习经历', 'INTERNSHIP',
    '个人总结', 'SUMMARY', 'Professional Summary',
        '证书', 'CERTIFICATIONS',
    '语言', 'LANGUAGES',
  ];

  const sections: { title: string; content: string }[] = [];
  let currentSection: { title: string; content: string } | null = null;

  for (let i = 2; i < lines.length; i++) {
    const line = lines[i];
    const isHeader = sectionHeaders.some(
      (h) => line.toUpperCase().includes(h.toUpperCase()) && line.length < 30
    );

    if (isHeader) {
      if (currentSection) {
        sections.push(currentSection);
      }
      currentSection = { title: line, content: '' };
    } else if (currentSection) {
      currentSection.content += line + '\n';
    }
  }

  if (currentSection) {
    sections.push(currentSection);
  }

  return { name, contact, sections };
}
