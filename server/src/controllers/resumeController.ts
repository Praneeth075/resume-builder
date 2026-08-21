import { Request, Response, NextFunction } from 'express';
import prisma, { parseResumeContent, buildContentInput, toJson, fromJson } from '../utils/prisma';
import { AppError, ForbiddenError, NotFoundError } from '../utils/errors';

const DEFAULT_SECTION_ORDER = [
  'summary', 'experience', 'education', 'skills', 'projects',
  'certifications', 'achievements', 'awards', 'publications',
  'volunteer', 'languages', 'interests',
];

const DEFAULT_SECTION_ENABLED: Record<string, boolean> = {
  summary: true, experience: true, education: true, skills: true,
  projects: true, certifications: true, achievements: true, awards: false,
  publications: false, volunteer: false, languages: false, interests: false,
};

function emptyContentInput() {
  return {
    personalInfo: toJson({ firstName: '', lastName: '', email: '', phone: '', location: '' }),
    summary: null,
    skills: toJson([]),
    experience: toJson([]),
    education: toJson([]),
    projects: toJson([]),
    certifications: toJson([]),
    achievements: toJson([]),
    awards: toJson([]),
    publications: toJson([]),
    volunteer: toJson([]),
    languages: toJson([]),
    interests: toJson([]),
    sectionOrder: toJson(DEFAULT_SECTION_ORDER),
    sectionEnabled: toJson(DEFAULT_SECTION_ENABLED),
  };
}

function formatResume(resume: any) {
  return {
    ...resume,
    content: resume.content ? parseResumeContent(resume.content) : null,
  };
}

export async function createResume(req: Request, res: Response, next: NextFunction) {
  try {
    const { title, targetJob, template } = req.body;
    if (!title) throw new AppError('Resume title is required', 400);

    const resume = await prisma.resume.create({
      data: {
        userId: req.user!.id,
        title,
        targetJob,
        template: template || 'classic-ats',
        content: { create: emptyContentInput() },
      },
      include: { content: true },
    });

    return res.status(201).json({ success: true, data: formatResume(resume) });
  } catch (err) {
    next(err);
  }
}

export async function getResumes(req: Request, res: Response, next: NextFunction) {
  try {
    const { search, sortBy = 'updatedAt', order = 'desc' } = req.query;

    const where: any = { userId: req.user!.id, isActive: true };
    if (search) {
      where.OR = [
        { title: { contains: search as string } },
        { targetJob: { contains: search as string } },
        { targetCompany: { contains: search as string } },
      ];
    }

    const resumes = await prisma.resume.findMany({
      where,
      orderBy: { [sortBy as string]: order },
      include: { content: { select: { personalInfo: true } } },
    });

    const formattedResumes = resumes.map(r => ({
      ...r,
      content: r.content ? { personalInfo: fromJson(r.content.personalInfo, {}) } : null,
    }));

    // Stats
    const allResumes = await prisma.resume.findMany({
      where: { userId: req.user!.id, isActive: true },
      select: { lastAtsScore: true },
    });
    const scores = allResumes.map(r => r.lastAtsScore).filter((s): s is number => s !== null);
    const stats = {
      count: allResumes.length,
      avgAtsScore: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null,
      highestAtsScore: scores.length ? Math.max(...scores) : null,
    };

    return res.json({ success: true, data: formattedResumes, stats });
  } catch (err) {
    next(err);
  }
}

export async function getResume(req: Request, res: Response, next: NextFunction) {
  try {
    const id = req.params.id as string;
    const resume = await prisma.resume.findUnique({ where: { id }, include: { content: true } });
    if (!resume) throw new NotFoundError('Resume not found');
    if (resume.userId !== req.user!.id) throw new ForbiddenError();
    return res.json({ success: true, data: formatResume(resume) });
  } catch (err) { next(err); }
}

export async function updateResume(req: Request, res: Response, next: NextFunction) {
  try {
    const id = req.params.id as string;
    const resume = await prisma.resume.findUnique({ where: { id } });
    if (!resume) throw new NotFoundError('Resume not found');
    if (resume.userId !== req.user!.id) throw new ForbiddenError();

    const { title, targetJob, targetCompany, template, content } = req.body;
    const contentInput = content ? buildContentInput(content) : undefined;

    const updated = await prisma.resume.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(targetJob !== undefined && { targetJob }),
        ...(targetCompany !== undefined && { targetCompany }),
        ...(template && { template }),
        ...(contentInput && { content: { upsert: { create: contentInput, update: contentInput } } }),
      },
      include: { content: true },
    });
    return res.json({ success: true, data: formatResume(updated) });
  } catch (err) { next(err); }
}

export async function deleteResume(req: Request, res: Response, next: NextFunction) {
  try {
    const id = req.params.id as string;
    const resume = await prisma.resume.findUnique({ where: { id } });
    if (!resume) throw new NotFoundError('Resume not found');
    if (resume.userId !== req.user!.id) throw new ForbiddenError();
    await prisma.resume.update({ where: { id }, data: { isActive: false } });
    return res.json({ success: true, message: 'Resume deleted successfully' });
  } catch (err) { next(err); }
}

export async function duplicateResume(req: Request, res: Response, next: NextFunction) {
  try {
    const id = req.params.id as string;
    const original = await prisma.resume.findUnique({ where: { id }, include: { content: true } });
    if (!original) throw new NotFoundError('Resume not found');
    if (original.userId !== req.user!.id) throw new ForbiddenError();

    const c = original.content;
    const contentData = c ? {
      personalInfo: c.personalInfo, summary: c.summary, skills: c.skills,
      experience: c.experience, education: c.education, projects: c.projects,
      certifications: c.certifications, achievements: c.achievements, awards: c.awards,
      publications: c.publications, volunteer: c.volunteer, languages: c.languages,
      interests: c.interests, sectionOrder: c.sectionOrder, sectionEnabled: c.sectionEnabled,
    } : emptyContentInput();

    const copy = await prisma.resume.create({
      data: {
        userId: req.user!.id, title: `${original.title} (Copy)`,
        targetJob: original.targetJob, targetCompany: original.targetCompany,
        template: original.template, content: { create: contentData },
      },
      include: { content: true },
    });
    return res.status(201).json({ success: true, data: formatResume(copy) });
  } catch (err) { next(err); }
}

export async function getVersions(req: Request, res: Response, next: NextFunction) {
  try {
    const id = req.params.id as string;
    const resume = await prisma.resume.findUnique({ where: { id } });
    if (!resume) throw new NotFoundError('Resume not found');
    if (resume.userId !== req.user!.id) throw new ForbiddenError();

    const versions = await prisma.resumeVersion.findMany({
      where: { resumeId: id }, orderBy: { versionNum: 'desc' },
    });
    return res.json({ success: true, data: versions.map(v => ({ ...v, contentSnapshot: fromJson(v.contentSnapshot, {}) })) });
  } catch (err) { next(err); }
}

export async function createVersion(req: Request, res: Response, next: NextFunction) {
  try {
    const id = req.params.id as string;
    const resume = await prisma.resume.findUnique({ where: { id }, include: { content: true } });
    if (!resume) throw new NotFoundError('Resume not found');
    if (resume.userId !== req.user!.id) throw new ForbiddenError();

    const lastVersion = await prisma.resumeVersion.findFirst({
      where: { resumeId: id }, orderBy: { versionNum: 'desc' },
    });
    const versionNum = (lastVersion?.versionNum || 0) + 1;
    const version = await prisma.resumeVersion.create({
      data: {
        resumeId: id, versionNum,
        label: req.body.label || `Version ${versionNum}`,
        contentSnapshot: toJson(resume.content || {}),
        createdBy: req.body.createdBy || 'user',
      },
    });
    return res.status(201).json({ success: true, data: version });
  } catch (err) { next(err); }
}

export async function restoreVersion(req: Request, res: Response, next: NextFunction) {
  try {
    const id = req.params.id as string;
    const versionId = req.params.versionId as string;
    const resume = await prisma.resume.findUnique({ where: { id } });
    if (!resume) throw new NotFoundError('Resume not found');
    if (resume.userId !== req.user!.id) throw new ForbiddenError();

    const version = await prisma.resumeVersion.findUnique({ where: { id: versionId } });
    if (!version || version.resumeId !== id) throw new NotFoundError('Version not found');

    const snapshot = fromJson(version.contentSnapshot, {}) as any;
    const ci = buildContentInput(snapshot);
    await prisma.resumeContent.upsert({
      where: { resumeId: id },
      create: { resumeId: id, ...ci },
      update: ci,
    });
    return res.json({ success: true, message: 'Version restored successfully' });
  } catch (err) { next(err); }
}
