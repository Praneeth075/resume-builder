export interface PersonalInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  location?: string;
  linkedin?: string;
  github?: string;
  website?: string;
  portfolio?: string;
}

export interface SkillCategory {
  id: string;
  category: string;
  skills: string[];
}

export interface WorkExperience {
  id: string;
  company: string;
  title: string;
  location?: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  bullets: string[];
  technologies?: string[];
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  field?: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  current: boolean;
  gpa?: string;
  honors?: string;
  coursework?: string[];
}

export interface Project {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  link?: string;
  github?: string;
  startDate?: string;
  endDate?: string;
  bullets?: string[];
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  date?: string;
  expiryDate?: string;
  credentialId?: string;
  url?: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  date?: string;
}

export interface Award {
  id: string;
  title: string;
  issuer: string;
  date?: string;
  description?: string;
}

export interface Publication {
  id: string;
  title: string;
  publisher: string;
  date?: string;
  url?: string;
  description?: string;
}

export interface VolunteerExperience {
  id: string;
  organization: string;
  role: string;
  startDate?: string;
  endDate?: string;
  current: boolean;
  description: string;
}

export interface Language {
  id: string;
  language: string;
  proficiency: string;
}

export interface Interest {
  id: string;
  name: string;
}

export interface ResumeData {
  personalInfo: PersonalInfo;
  summary?: string;
  skills: SkillCategory[];
  experience: WorkExperience[];
  education: Education[];
  projects: Project[];
  certifications: Certification[];
  achievements: Achievement[];
  awards: Award[];
  publications: Publication[];
  volunteer: VolunteerExperience[];
  languages: Language[];
  interests: Interest[];
  sectionOrder: string[];
  sectionEnabled: Record<string, boolean>;
}

export interface JobDescriptionAnalysis {
  jobTitle: string;
  seniority: string;
  requiredSkills: string[];
  preferredSkills: string[];
  technicalSkills: string[];
  softSkills: string[];
  responsibilities: string[];
  qualifications: string[];
  educationRequirements: string[];
  experienceRequirements: string;
  certifications: string[];
  tools: string[];
  technologies: string[];
  atsKeywords: string[];
  companyName?: string;
  industry?: string;
}

export interface AtsAnalysisResult {
  score: number;
  breakdown: {
    keywordMatch: number;
    skillsMatch: number;
    titleRelevance: number;
    experienceRelevance: number;
    structure: number;
    formatting: number;
    contentQuality: number;
  };
  matchedKeywords: string[];
  missingKeywords: string[];
  recommendedKeywords: string[];
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  isEntryLevel: boolean;
}

export interface AuthRequest extends Request {
  user?: { id: string; email: string };
}

declare global {
  namespace Express {
    interface Request {
      user?: { id: string; email: string };
    }
  }
}
