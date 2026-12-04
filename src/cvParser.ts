// Rule-based CV field extraction.
// This is basic pattern matching — NOT AI-generated.
// For LLM integration, replace parseCV() body with an API call and keep the same CandidateProfile return type.

export interface WorkExperience {
  company: string;
  role: string;
  duration: string;
}

export interface Education {
  institution: string;
  degree: string;
  year: string;
}

export interface CandidateProfile {
  fullName: string;
  email: string;
  phone: string;
  summary: string;
  education: Education[];
  experience: WorkExperience[];
  technicalSkills: string[];
  softSkills: string[];
  certifications: string[];
  projects: string[];
}

const NOT_FOUND = 'Not found in CV';

// --- helpers ---

function extractEmail(text: string): string {
  const m = text.match(/[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/);
  return m ? m[0] : NOT_FOUND;
}

function extractPhone(text: string): string {
  const m = text.match(
    /(?:\+?\d{1,3}[\s\-.]?)?\(?\d{2,4}\)?[\s\-.]?\d{3,4}[\s\-.]?\d{3,4}/
  );
  return m ? m[0].trim() : NOT_FOUND;
}

function extractName(text: string): string {
  // Try NAME: label first
  const labeled = text.match(
    /(?:name\s*[:\-]\s*)([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,3})/i
  );
  if (labeled) return labeled[1].trim();

  // Heuristic: first line that looks like a proper name (2-4 capitalised words, no digits)
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  for (const line of lines.slice(0, 10)) {
    if (/^[A-Z][a-z]+(?:\s+[A-Z][a-zA-Z'\-]+){1,3}$/.test(line) && line.length < 60) {
      return line;
    }
  }
  return NOT_FOUND;
}

function sectionText(text: string, headers: string[]): string {
  const pattern = new RegExp(
    `(?:${headers.map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\s*[:\\-]?\\s*\\n([\\s\\S]*?)(?=\\n[A-Z][A-Z ]{3,}\\s*\\n|$)`,
    'i'
  );
  const m = text.match(pattern);
  return m ? m[1].trim() : '';
}

function extractSummary(text: string): string {
  const raw = sectionText(text, [
    'SUMMARY',
    'PROFESSIONAL SUMMARY',
    'PROFILE',
    'OBJECTIVE',
    'ABOUT',
    'ABOUT ME',
  ]);
  if (raw) return raw.replace(/\s+/g, ' ').slice(0, 600);
  return NOT_FOUND;
}

function extractEducation(text: string): Education[] {
  const raw = sectionText(text, ['EDUCATION', 'ACADEMIC BACKGROUND', 'QUALIFICATIONS']);
  if (!raw) return [];

  const results: Education[] = [];
  // Split by lines and look for degree keywords
  const blocks = raw.split(/\n{2,}/).filter(Boolean);
  for (const block of blocks.slice(0, 6)) {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) continue;
    const degreeMatch = block.match(
      /(?:Bachelor|Master|PhD|B\.?Sc|M\.?Sc|B\.?E|M\.?E|B\.?Tech|M\.?Tech|MBA|B\.?A|M\.?A|Associate|Diploma)[^,\n]*/i
    );
    const yearMatch = block.match(/\b(19|20)\d{2}\b/);
    results.push({
      institution: lines[0],
      degree: degreeMatch ? degreeMatch[0].trim() : lines[1] ?? '',
      year: yearMatch ? yearMatch[0] : '',
    });
  }
  return results;
}

function extractExperience(text: string): WorkExperience[] {
  const raw = sectionText(text, [
    'EXPERIENCE',
    'WORK EXPERIENCE',
    'EMPLOYMENT HISTORY',
    'PROFESSIONAL EXPERIENCE',
    'CAREER HISTORY',
  ]);
  if (!raw) return [];

  const results: WorkExperience[] = [];
  const blocks = raw.split(/\n{2,}/).filter(Boolean);

  for (const block of blocks.slice(0, 6)) {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) continue;
    const durationMatch = block.match(
      /(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|\d{4})[\s\w]*[-–][\s\w]*(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|\d{4}|Present|Current)/i
    );
    results.push({
      role: lines[0],
      company: lines[1] ?? '',
      duration: durationMatch ? durationMatch[0].trim() : '',
    });
  }
  return results;
}

const TECHNICAL_KEYWORDS = [
  'JavaScript','TypeScript','Python','Java','C++','C#','Go','Rust','PHP','Ruby',
  'React','Vue','Angular','Node.js','Express','Django','Flask','Spring','Laravel',
  'HTML','CSS','SQL','PostgreSQL','MySQL','MongoDB','Redis','GraphQL','REST','gRPC',
  'Docker','Kubernetes','AWS','Azure','GCP','Terraform','CI/CD','Git','Linux',
  'TensorFlow','PyTorch','scikit-learn','Pandas','NumPy','Figma','Photoshop',
  'Swift','Kotlin','Dart','Flutter','React Native','Webpack','Vite','Jest','Cypress',
];

const SOFT_SKILL_KEYWORDS = [
  'Communication','Leadership','Teamwork','Problem Solving','Critical Thinking',
  'Time Management','Adaptability','Creativity','Collaboration','Presentation',
  'Attention to Detail','Analytical','Organised','Self-motivated','Mentoring',
  'Negotiation','Decision Making','Conflict Resolution','Empathy','Initiative',
];

function extractKeywords(text: string, keywords: string[]): string[] {
  const lower = text.toLowerCase();
  return keywords.filter((kw) => lower.includes(kw.toLowerCase()));
}

function extractCertifications(text: string): string[] {
  const raw = sectionText(text, ['CERTIFICATIONS', 'CERTIFICATES', 'CREDENTIALS', 'LICENSES']);
  if (!raw) return [];
  return raw
    .split('\n')
    .map((l) => l.replace(/^[-•*]\s*/, '').trim())
    .filter((l) => l.length > 3)
    .slice(0, 10);
}

function extractProjects(text: string): string[] {
  const raw = sectionText(text, ['PROJECTS', 'PERSONAL PROJECTS', 'KEY PROJECTS', 'PORTFOLIO']);
  if (!raw) return [];
  return raw
    .split(/\n{2,}/)
    .map((block) => block.split('\n')[0].replace(/^[-•*]\s*/, '').trim())
    .filter((l) => l.length > 3)
    .slice(0, 8);
}

// --- Public API ---

export function parseCV(text: string): CandidateProfile {
  return {
    fullName: extractName(text),
    email: extractEmail(text),
    phone: extractPhone(text),
    summary: extractSummary(text),
    education: extractEducation(text),
    experience: extractExperience(text),
    technicalSkills: extractKeywords(text, TECHNICAL_KEYWORDS),
    softSkills: extractKeywords(text, SOFT_SKILL_KEYWORDS),
    certifications: extractCertifications(text),
    projects: extractProjects(text),
  };
}

// --- Future LLM integration hook ---
// Replace this function's body with an API call to your LLM provider.
// Keep the same return type (Promise<CandidateProfile>) so the UI requires no changes.
export async function parseWithLLM(
  _text: string,
  _apiKey: string
): Promise<CandidateProfile> {
  throw new Error(
    'LLM integration is not yet configured. Provide an API key and implement this function.'
  );
}
