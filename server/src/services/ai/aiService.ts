import { z } from 'zod';
import { getOpenAIClient, AI_MODEL } from './openaiClient';
import {
  SYSTEM_PROMPTS,
  buildJDAnalysisPrompt,
  buildResumeParsePrompt,
  buildAtsAnalysisPrompt,
  buildTailorResumePrompt,
  buildSummaryGeneratePrompt,
  buildBulletImprovePrompt,
  buildSkillsPrioritizationPrompt,
} from './prompts';
import { ResumeData, JobDescriptionAnalysis, AtsAnalysisResult } from '../../types';
import { AppError } from '../../utils/errors';

async function callAI(systemPrompt: string, userPrompt: string, temperature = 0.3): Promise<string> {
  const client = getOpenAIClient();
  const response = await client.chat.completions.create({
    model: AI_MODEL,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature,
    response_format: { type: 'json_object' },
    max_tokens: 4096,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new AppError('AI returned empty response', 500);
  }
  return content;
}

function parseJSON<T>(raw: string): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    throw new AppError('Failed to parse AI response', 500);
  }
}

export async function analyzeJobDescription(rawText: string): Promise<JobDescriptionAnalysis> {
  const prompt = buildJDAnalysisPrompt(rawText);
  const raw = await callAI(SYSTEM_PROMPTS.jdAnalyzer, prompt);
  const data = parseJSON<JobDescriptionAnalysis>(raw);
  return data;
}

export async function parseResume(rawText: string): Promise<ResumeData> {
  const prompt = buildResumeParsePrompt(rawText);
  const raw = await callAI(SYSTEM_PROMPTS.resumeParser, prompt, 0.1);
  const data = parseJSON<ResumeData>(raw);
  return data;
}

export async function analyzeAtsCompatibility(
  resumeData: ResumeData,
  jdAnalysis: JobDescriptionAnalysis
): Promise<AtsAnalysisResult> {
  const prompt = buildAtsAnalysisPrompt(resumeData, jdAnalysis);
  const raw = await callAI(SYSTEM_PROMPTS.atsAnalyzer, prompt, 0.2);
  const data = parseJSON<AtsAnalysisResult>(raw);
  
  // Validate score range
  data.score = Math.max(0, Math.min(100, data.score));
  return data;
}

export async function tailorResume(
  resumeData: ResumeData,
  jdAnalysis: JobDescriptionAnalysis
): Promise<{ resume: ResumeData; changes: Array<{ section: string; change: string }> }> {
  const prompt = buildTailorResumePrompt(resumeData, jdAnalysis);
  const raw = await callAI(SYSTEM_PROMPTS.resumeTailor, prompt, 0.3);
  const data = parseJSON<{ resume: ResumeData; changes: Array<{ section: string; change: string }> }>(raw);
  return data;
}

export async function generateSummary(resumeData: ResumeData, targetJob?: string): Promise<string> {
  const prompt = buildSummaryGeneratePrompt(resumeData, targetJob);
  const raw = await callAI(SYSTEM_PROMPTS.summaryGenerator, prompt, 0.5);
  const data = parseJSON<{ summary: string }>(raw);
  return data.summary || '';
}

export async function improveSummary(currentSummary: string, targetJob?: string): Promise<string> {
  const prompt = `Improve this professional summary for better ATS compatibility and impact.
Current summary: "${currentSummary}"
Target job: ${targetJob || 'not specified'}
Requirements: 2-4 sentences, strong action-oriented language, ATS keywords naturally integrated.
DO NOT add fake experience or achievements.
Return JSON: {"summary": "improved summary"}`;
  const raw = await callAI(SYSTEM_PROMPTS.summaryGenerator, prompt, 0.4);
  const data = parseJSON<{ summary: string }>(raw);
  return data.summary || currentSummary;
}

export async function makeSummaryConcise(currentSummary: string): Promise<string> {
  const prompt = `Make this professional summary more concise (2-3 sentences max, under 60 words).
Current summary: "${currentSummary}"
Keep the most impactful content. DO NOT add new information.
Return JSON: {"summary": "concise summary"}`;
  const raw = await callAI(SYSTEM_PROMPTS.summaryGenerator, prompt, 0.3);
  const data = parseJSON<{ summary: string }>(raw);
  return data.summary || currentSummary;
}

export async function makeAtsFriendly(text: string, type: 'summary' | 'bullet'): Promise<string> {
  const prompt = `Rewrite this ${type} to be more ATS-friendly by naturally incorporating relevant keywords.
Content: "${text}"
Rules: Keep the same meaning, use clear language, avoid special characters or formatting.
Return JSON: {"result": "ats-friendly version"}`;
  const raw = await callAI(SYSTEM_PROMPTS.summaryGenerator, prompt, 0.3);
  const data = parseJSON<{ result: string }>(raw);
  return data.result || text;
}

export async function improveBullet(
  bullet: string,
  context: { role?: string; company?: string; targetJob?: string }
): Promise<string> {
  const prompt = buildBulletImprovePrompt(bullet, context);
  const raw = await callAI(SYSTEM_PROMPTS.bulletImprover, prompt, 0.4);
  const data = parseJSON<{ improved: string }>(raw);
  return data.improved || bullet;
}

export async function addActionVerbs(bullet: string): Promise<string> {
  const prompt = `Rewrite this bullet point starting with a strong past-tense action verb.
Bullet: "${bullet}"
Choose from: Developed, Implemented, Designed, Led, Optimized, Built, Created, Managed, Reduced, Increased, Streamlined, Architected, Delivered, Launched, etc.
DO NOT add fake metrics.
Return JSON: {"bullet": "improved bullet"}`;
  const raw = await callAI(SYSTEM_PROMPTS.bulletImprover, prompt, 0.4);
  const data = parseJSON<{ bullet: string }>(raw);
  return data.bullet || bullet;
}

export async function makeAchievementFocused(bullet: string): Promise<string> {
  const prompt = `Rewrite this bullet point to be achievement-focused using the STAR or XYZ method.
Bullet: "${bullet}"
If no specific achievement/result is mentioned, improve clarity and impact without fabricating metrics.
Return JSON: {"bullet": "achievement-focused bullet"}`;
  const raw = await callAI(SYSTEM_PROMPTS.bulletImprover, prompt, 0.4);
  const data = parseJSON<{ bullet: string }>(raw);
  return data.bullet || bullet;
}

export async function prioritizeSkills(
  skills: Array<{ id: string; category: string; skills: string[] }>,
  jdKeywords: string[]
): Promise<Array<{ id: string; category: string; skills: string[] }>> {
  const prompt = buildSkillsPrioritizationPrompt(skills, jdKeywords);
  const raw = await callAI(SYSTEM_PROMPTS.resumeTailor, prompt, 0.2);
  const data = parseJSON<{ skills: Array<{ id: string; category: string; skills: string[] }> }>(raw);
  return data.skills || skills;
}

export async function improveProjectDescription(
  project: { name: string; description: string; bullets?: string[] },
  targetJob?: string
): Promise<{ description: string; bullets: string[] }> {
  const prompt = `Improve this project description for a resume.
Project: ${JSON.stringify(project)}
Target job: ${targetJob || 'not specified'}
Rules: Only improve phrasing. DO NOT add fake technologies or achievements.
Return JSON: {"description": "improved description", "bullets": ["improved bullets array"]}`;
  const raw = await callAI(SYSTEM_PROMPTS.bulletImprover, prompt, 0.4);
  const data = parseJSON<{ description: string; bullets: string[] }>(raw);
  return data;
}
