import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
});

export default prisma;

// SQLite stores JSON as strings - these helpers convert between JS objects and JSON strings
export function toJson(val: any): string {
  if (val === null || val === undefined) return 'null';
  if (typeof val === 'string') return val;
  return JSON.stringify(val);
}

export function fromJson<T = any>(val: string | null | undefined, fallback: T): T {
  if (!val) return fallback;
  try {
    return JSON.parse(val) as T;
  } catch {
    return fallback;
  }
}

export function parseResumeContent(c: any) {
  if (!c) return null;
  return {
    id: c.id,
    resumeId: c.resumeId,
    personalInfo: fromJson(c.personalInfo, {}),
    summary: c.summary || undefined,
    skills: fromJson(c.skills, []),
    experience: fromJson(c.experience, []),
    education: fromJson(c.education, []),
    projects: fromJson(c.projects, []),
    certifications: fromJson(c.certifications, []),
    achievements: fromJson(c.achievements, []),
    awards: fromJson(c.awards, []),
    publications: fromJson(c.publications, []),
    volunteer: fromJson(c.volunteer, []),
    languages: fromJson(c.languages, []),
    interests: fromJson(c.interests, []),
    sectionOrder: fromJson(c.sectionOrder, []),
    sectionEnabled: fromJson(c.sectionEnabled, {}),
  };
}

export function buildContentInput(content: any) {
  return {
    personalInfo: toJson(content.personalInfo),
    summary: content.summary || null,
    skills: toJson(content.skills),
    experience: toJson(content.experience),
    education: toJson(content.education),
    projects: toJson(content.projects),
    certifications: toJson(content.certifications),
    achievements: toJson(content.achievements),
    awards: toJson(content.awards),
    publications: toJson(content.publications),
    volunteer: toJson(content.volunteer),
    languages: toJson(content.languages),
    interests: toJson(content.interests),
    sectionOrder: toJson(content.sectionOrder),
    sectionEnabled: toJson(content.sectionEnabled),
  };
}
