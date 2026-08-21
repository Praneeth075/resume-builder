import { ResumeData, JobDescriptionAnalysis } from '../../types';

export const SYSTEM_PROMPTS = {
  resumeParser: `You are an expert resume parser. Extract structured information from resume text.
Return ONLY valid JSON matching the requested schema exactly. 
NEVER invent or fabricate any information not present in the original text.
If a field is not found, use null or empty array as appropriate.`,

  jdAnalyzer: `You are an expert job description analyzer specializing in ATS (Applicant Tracking Systems).
Extract all relevant information from job descriptions with precision.
Return ONLY valid JSON matching the requested schema exactly.`,

  atsAnalyzer: `You are an expert ATS (Applicant Tracking System) compatibility analyst.
Analyze resumes against job descriptions and provide estimated compatibility scores.
IMPORTANT: This is an ESTIMATED score for guidance purposes only. Actual ATS results may vary significantly 
depending on the specific ATS system used. Be fair to entry-level candidates and students.
Return ONLY valid JSON matching the requested schema exactly.`,

  resumeTailor: `You are an expert resume writer and career coach specializing in ATS optimization.
CRITICAL RULES - YOU MUST FOLLOW THESE ABSOLUTELY:
1. NEVER fabricate, invent, or add any information not provided by the user.
2. NEVER add fake employers, job titles, companies, schools, certifications, or dates.
3. NEVER invent metrics, percentages, numbers, or achievements not mentioned by the user.
4. NEVER add technologies, skills, or tools the user has not mentioned.
5. You may ONLY rephrase, reorder, and improve the presentation of existing information.
6. If information is insufficient to write a strong bullet, leave it as-is or ask for more details.
7. Return ONLY valid JSON matching the requested schema exactly.`,

  summaryGenerator: `You are an expert resume writer. Generate professional summaries using ONLY information provided.
NEVER fabricate experience, skills, achievements, or qualifications.
Write in first person without "I". Keep it 2-4 sentences, ATS-friendly.`,

  bulletImprover: `You are an expert resume writer specializing in impactful bullet points.
Improve bullet points using action verbs and achievement-focused language.
NEVER add fake metrics, numbers, or achievements not mentioned.
Only improve phrasing and structure of the provided content.`,
};

export function buildJDAnalysisPrompt(rawText: string): string {
  return `Analyze this job description and extract ALL relevant information.

Job Description:
${rawText}

Return a JSON object with this EXACT structure:
{
  "jobTitle": "string",
  "seniority": "entry|junior|mid|senior|lead|manager|director|executive",
  "companyName": "string or null",
  "industry": "string or null",
  "requiredSkills": ["array of required skill strings"],
  "preferredSkills": ["array of preferred/nice-to-have skill strings"],
  "technicalSkills": ["array of technical skills, languages, frameworks"],
  "softSkills": ["array of soft skills, interpersonal skills"],
  "responsibilities": ["array of key responsibilities"],
  "qualifications": ["array of qualifications"],
  "educationRequirements": ["array of education requirements"],
  "experienceRequirements": "string describing years/type of experience required",
  "certifications": ["array of required/preferred certifications"],
  "tools": ["array of specific tools, software, platforms"],
  "technologies": ["array of technologies, frameworks, languages"],
  "atsKeywords": ["array of 20-40 most important ATS keywords from this JD"]
}`;
}

export function buildResumeParsePrompt(rawText: string): string {
  return `Parse this resume text and extract all information into structured JSON.
  
Resume Text:
${rawText}

Return a JSON object with this EXACT structure:
{
  "personalInfo": {
    "firstName": "string",
    "lastName": "string", 
    "email": "string",
    "phone": "string or null",
    "location": "string or null",
    "linkedin": "string or null",
    "github": "string or null",
    "website": "string or null",
    "portfolio": "string or null"
  },
  "summary": "string or null",
  "skills": [
    {"id": "uuid", "category": "string", "skills": ["array of skills"]}
  ],
  "experience": [
    {
      "id": "uuid",
      "company": "string",
      "title": "string",
      "location": "string or null",
      "startDate": "string",
      "endDate": "string or null",
      "current": false,
      "bullets": ["array of bullet points"],
      "technologies": ["array of technologies mentioned"]
    }
  ],
  "education": [
    {
      "id": "uuid",
      "institution": "string",
      "degree": "string",
      "field": "string or null",
      "location": "string or null",
      "startDate": "string or null",
      "endDate": "string or null",
      "current": false,
      "gpa": "string or null",
      "honors": "string or null",
      "coursework": []
    }
  ],
  "projects": [
    {
      "id": "uuid",
      "name": "string",
      "description": "string",
      "technologies": ["array"],
      "link": "string or null",
      "github": "string or null",
      "bullets": ["array of bullet points"]
    }
  ],
  "certifications": [
    {
      "id": "uuid",
      "name": "string",
      "issuer": "string",
      "date": "string or null",
      "credentialId": "string or null",
      "url": "string or null"
    }
  ],
  "achievements": [],
  "awards": [],
  "publications": [],
  "volunteer": [],
  "languages": [],
  "interests": [],
  "sectionOrder": ["summary","experience","education","skills","projects","certifications","achievements","awards","publications","volunteer","languages","interests"],
  "sectionEnabled": {"summary":true,"experience":true,"education":true,"skills":true,"projects":true,"certifications":true,"achievements":true,"awards":false,"publications":false,"volunteer":false,"languages":false,"interests":false}
}

Use unique UUID strings for all id fields. Only extract information actually present in the resume text.`;
}

export function buildAtsAnalysisPrompt(resumeData: ResumeData, jdAnalysis: JobDescriptionAnalysis): string {
  const resumeText = JSON.stringify(resumeData, null, 2);
  const jdText = JSON.stringify(jdAnalysis, null, 2);

  return `Analyze this resume against the job description and provide an estimated ATS compatibility score.

RESUME DATA:
${resumeText}

JOB DESCRIPTION ANALYSIS:
${jdText}

SCORING CRITERIA (total 100 points):
- Keyword Match (25 pts): How many JD keywords appear in the resume
- Skills Match (25 pts): Technical and soft skills alignment
- Title/Role Relevance (15 pts): Job title and career trajectory match
- Experience Relevance (15 pts): Experience matches JD requirements
- Structure (10 pts): Proper sections, formatting for ATS
- Content Quality (10 pts): Strong action verbs, quantified achievements

NOTE: For entry-level/student candidates with little professional experience, 
give appropriate weight to education, projects, internships, and certifications.
Do NOT heavily penalize for lack of professional experience if the role is entry-level.

Return a JSON object:
{
  "score": number (0-100),
  "breakdown": {
    "keywordMatch": number (0-25),
    "skillsMatch": number (0-25),
    "titleRelevance": number (0-15),
    "experienceRelevance": number (0-15),
    "structure": number (0-10),
    "contentQuality": number (0-10)
  },
  "matchedKeywords": ["keywords from JD found in resume"],
  "missingKeywords": ["important JD keywords NOT in resume"],
  "recommendedKeywords": ["suggested keywords to add naturally, no stuffing"],
  "strengths": ["3-5 specific strengths"],
  "weaknesses": ["3-5 specific areas to improve"],
  "suggestions": ["5-8 specific actionable improvements"],
  "isEntryLevel": boolean
}`;
}

export function buildTailorResumePrompt(resumeData: ResumeData, jdAnalysis: JobDescriptionAnalysis): string {
  return `Tailor this resume for the job description. Follow these ABSOLUTE RULES:

CRITICAL CONSTRAINTS:
1. NEVER fabricate, invent, or add ANY information not present in the original resume
2. NEVER add fake employers, job titles, schools, certifications, or dates
3. NEVER invent metrics, percentages, numbers, achievements, or responsibilities
4. NEVER add technologies, skills, or tools the candidate has not mentioned
5. Only rephrase, reorder, and improve presentation of existing information
6. If adding a keyword would require fabrication, DO NOT add it
7. Leave sections unchanged if improvement would require fabrication

ORIGINAL RESUME:
${JSON.stringify(resumeData, null, 2)}

TARGET JOB:
${JSON.stringify(jdAnalysis, null, 2)}

WHAT YOU MAY DO:
- Rewrite the professional summary using information already in the resume
- Reorder skills to put the most relevant ones first
- Improve bullet point phrasing (stronger verbs, clearer structure)
- Move most relevant experience/projects to top within sections
- Add missing section titles if applicable

Return the complete tailored resume as JSON with the same structure as the input resume.
Also include a "changes" array listing what was changed and why.

{
  "resume": { ...same structure as input resume... },
  "changes": [
    {"section": "string", "change": "description of what was changed"}
  ]
}`;
}

export function buildSummaryGeneratePrompt(resumeData: ResumeData, targetJob?: string): string {
  const skills = resumeData.skills.flatMap(s => s.skills).slice(0, 15).join(', ');
  const latestExp = resumeData.experience[0];
  const education = resumeData.education[0];

  return `Generate a professional ATS-friendly resume summary using ONLY this information:

Name: ${resumeData.personalInfo.firstName} ${resumeData.personalInfo.lastName}
Target Job: ${targetJob || 'not specified'}
Skills: ${skills}
Latest Experience: ${latestExp ? `${latestExp.title} at ${latestExp.company}` : 'none'}
Education: ${education ? `${education.degree} from ${education.institution}` : 'none'}
Existing Summary: ${resumeData.summary || 'none'}

Requirements:
- 2-4 sentences, 50-100 words
- Written in first person without "I" pronoun
- Include relevant skills and experience level
- ATS-friendly with natural keyword integration
- Professional and compelling
- DO NOT fabricate any specific achievements, metrics, or experience not mentioned above

Return JSON: {"summary": "generated summary text"}`;
}

export function buildBulletImprovePrompt(bullet: string, context: { role?: string; company?: string; targetJob?: string }): string {
  return `Improve this resume bullet point. Use strong action verbs and achievement-focused language.

Original bullet: "${bullet}"
Context - Role: ${context.role || 'not specified'}, Company: ${context.company || 'not specified'}
Target job: ${context.targetJob || 'not specified'}

Rules:
- Start with a strong past-tense action verb
- Be specific and concrete using only information in the original
- NEVER add fake metrics, numbers, or achievements
- Keep under 30 words
- If the bullet mentions an achievement/metric, keep it prominently

Return JSON: {"improved": "improved bullet text"}`;
}

export function buildSkillsPrioritizationPrompt(skills: Array<{category: string; skills: string[]}>, jdKeywords: string[]): string {
  return `Reorder these skills to prioritize those most relevant to the job description keywords.

Current Skills: ${JSON.stringify(skills)}
JD Keywords: ${jdKeywords.join(', ')}

Rules:
- Do NOT add any skills not in the original list
- Do NOT remove any skills
- Only reorder within and between categories
- Put most JD-relevant skills first in each category

Return JSON with same structure: {"skills": [...reordered skills array...]}`;
}
