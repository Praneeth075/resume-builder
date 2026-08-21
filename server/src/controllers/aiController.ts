import { Request, Response, NextFunction } from 'express';
import prisma, { parseResumeContent, buildContentInput, toJson, fromJson } from '../utils/prisma';
import { AppError, ForbiddenError, NotFoundError } from '../utils/errors';
import { ResumeData } from '../types';
import * as aiService from '../services/ai/aiService';
import { extractTextFromBuffer } from '../services/parsers/fileParser';

async function getResumeData(resumeId: string, userId: string): Promise<ResumeData> {
  const resume = await prisma.resume.findUnique({
    where: { id: resumeId },
    include: { content: true },
  });
  if (!resume) throw new NotFoundError('Resume not found');
  if (resume.userId !== userId) throw new ForbiddenError();

  const c = resume.content;
  if (!c) throw new AppError('Resume has no content yet', 400);

  const parsed = parseResumeContent(c);
  return parsed as unknown as ResumeData;
}

export async function parseResumeFile(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.file) throw new AppError('No file uploaded', 400);
    const text = await extractTextFromBuffer(req.file.buffer, req.file.mimetype);
    if (!text || text.length < 50) throw new AppError('Could not extract sufficient text from the file', 400);

    const parsed = await aiService.parseResume(text);
    return res.json({ success: true, data: parsed });
  } catch (err) {
    next(err);
  }
}

export async function analyzeJD(req: Request, res: Response, next: NextFunction) {
  try {
    let rawText = '';

    if (req.file) {
      rawText = await extractTextFromBuffer(req.file.buffer, req.file.mimetype);
    } else if (req.body.text) {
      rawText = req.body.text;
    } else {
      throw new AppError('No job description provided', 400);
    }

    if (!rawText || rawText.length < 20) {
      throw new AppError('Job description text is too short', 400);
    }

    const analysis = await aiService.analyzeJobDescription(rawText);

    const jd = await prisma.jobDescription.create({
      data: {
        userId: req.user!.id,
        title: analysis.jobTitle,
        rawText,
        analysis: toJson(analysis),
      },
    });

    return res.json({ success: true, data: { jobDescriptionId: jd.id, analysis } });
  } catch (err) {
    next(err);
  }
}

export async function analyzeAts(req: Request, res: Response, next: NextFunction) {
  try {
    const { resumeId, jobDescriptionId } = req.body;
    if (!resumeId || !jobDescriptionId) {
      throw new AppError('resumeId and jobDescriptionId are required', 400);
    }

    const resumeData = await getResumeData(resumeId, req.user!.id);
    const jd = await prisma.jobDescription.findUnique({ where: { id: jobDescriptionId } });
    if (!jd) throw new NotFoundError('Job description not found');

    const jdAnalysis = fromJson(jd.analysis, {});
    const atsResult = await aiService.analyzeAtsCompatibility(resumeData, jdAnalysis as any);

    const [atsAnalysis] = await Promise.all([
      prisma.atsAnalysis.create({
        data: {
          resumeId,
          jobDescriptionId,
          score: atsResult.score,
          details: toJson(atsResult),
        },
      }),
      prisma.resume.update({
        where: { id: resumeId },
        data: { lastAtsScore: atsResult.score },
      }),
    ]);

    return res.json({ success: true, data: { analysisId: atsAnalysis.id, ...atsResult } });
  } catch (err) {
    next(err);
  }
}

export async function tailorResume(req: Request, res: Response, next: NextFunction) {
  try {
    const { resumeId, jobDescriptionId } = req.body;
    if (!resumeId || !jobDescriptionId) {
      throw new AppError('resumeId and jobDescriptionId are required', 400);
    }

    const resume = await prisma.resume.findUnique({
      where: { id: resumeId },
      include: { content: true },
    });
    if (!resume) throw new NotFoundError('Resume not found');
    if (resume.userId !== req.user!.id) throw new ForbiddenError();

    const jd = await prisma.jobDescription.findUnique({ where: { id: jobDescriptionId } });
    if (!jd) throw new NotFoundError('Job description not found');

    const resumeData = await getResumeData(resumeId, req.user!.id);
    const jdAnalysis = fromJson(jd.analysis, {}) as any;

    // Save version before tailoring
    const lastVersion = await prisma.resumeVersion.findFirst({
      where: { resumeId },
      orderBy: { versionNum: 'desc' },
    });
    const versionNum = (lastVersion?.versionNum || 0) + 1;
    await prisma.resumeVersion.create({
      data: {
        resumeId,
        versionNum,
        label: `Before AI Tailoring - ${new Date().toLocaleDateString()}`,
        contentSnapshot: toJson(resume.content || {}),
        createdBy: 'system',
      },
    });

    const { resume: tailored, changes } = await aiService.tailorResume(resumeData, jdAnalysis);
    const contentInput = buildContentInput(tailored);

    await prisma.resumeContent.upsert({
      where: { resumeId },
      create: { resumeId, ...contentInput },
      update: contentInput,
    });

    return res.json({ success: true, data: { resume: tailored, changes } });
  } catch (err) {
    next(err);
  }
}

export async function generateSummary(req: Request, res: Response, next: NextFunction) {
  try {
    const { resumeId, targetJob, action = 'generate' } = req.body;
    if (!resumeId) throw new AppError('resumeId is required', 400);

    const resumeData = await getResumeData(resumeId, req.user!.id);
    let summary: string;

    switch (action) {
      case 'generate':
        summary = await aiService.generateSummary(resumeData, targetJob);
        break;
      case 'improve':
        summary = await aiService.improveSummary(resumeData.summary || '', targetJob);
        break;
      case 'concise':
        summary = await aiService.makeSummaryConcise(resumeData.summary || '');
        break;
      case 'ats-friendly':
        summary = await aiService.makeAtsFriendly(resumeData.summary || '', 'summary');
        break;
      default:
        throw new AppError('Invalid action', 400);
    }

    return res.json({ success: true, data: { summary } });
  } catch (err) {
    next(err);
  }
}

export async function improveBullet(req: Request, res: Response, next: NextFunction) {
  try {
    const { bullet, role, company, targetJob, action = 'improve' } = req.body;
    if (!bullet) throw new AppError('bullet text is required', 400);

    let improved: string;
    switch (action) {
      case 'improve':
        improved = await aiService.improveBullet(bullet, { role, company, targetJob });
        break;
      case 'action-verbs':
        improved = await aiService.addActionVerbs(bullet);
        break;
      case 'achievement':
        improved = await aiService.makeAchievementFocused(bullet);
        break;
      case 'ats-friendly':
        improved = await aiService.makeAtsFriendly(bullet, 'bullet');
        break;
      default:
        improved = await aiService.improveBullet(bullet, { role, company, targetJob });
    }

    return res.json({ success: true, data: { improved } });
  } catch (err) {
    next(err);
  }
}

export async function prioritizeSkills(req: Request, res: Response, next: NextFunction) {
  try {
    const { resumeId, jobDescriptionId } = req.body;
    if (!resumeId || !jobDescriptionId) {
      throw new AppError('resumeId and jobDescriptionId are required', 400);
    }

    const resumeData = await getResumeData(resumeId, req.user!.id);
    const jd = await prisma.jobDescription.findUnique({ where: { id: jobDescriptionId } });
    if (!jd) throw new NotFoundError('Job description not found');

    const jdAnalysis = fromJson(jd.analysis, {}) as any;
    const keywords = [...(jdAnalysis.atsKeywords || []), ...(jdAnalysis.technicalSkills || [])];
    const prioritized = await aiService.prioritizeSkills(resumeData.skills, keywords);

    return res.json({ success: true, data: { skills: prioritized } });
  } catch (err) {
    next(err);
  }
}

export async function improveProject(req: Request, res: Response, next: NextFunction) {
  try {
    const { project, targetJob } = req.body;
    if (!project) throw new AppError('project is required', 400);
    const improved = await aiService.improveProjectDescription(project, targetJob);
    return res.json({ success: true, data: improved });
  } catch (err) {
    next(err);
  }
}
