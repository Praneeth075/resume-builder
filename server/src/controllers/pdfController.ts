import { Request, Response, NextFunction } from 'express';
import prisma, { parseResumeContent } from '../utils/prisma';
import { AppError, ForbiddenError, NotFoundError } from '../utils/errors';
import { ResumeData } from '../types';
import { buildResumeHTML, generatePdfFilename } from '../services/pdf/pdfService';

export async function downloadPdf(req: Request, res: Response, next: NextFunction) {
  try {
    const id = req.params.id as string;
    const resume = await prisma.resume.findUnique({ where: { id }, include: { content: true } });
    if (!resume) throw new NotFoundError('Resume not found');
    if (resume.userId !== req.user!.id) throw new ForbiddenError();
    if (!resume.content) throw new AppError('Resume has no content', 400);

    const resumeData = parseResumeContent(resume.content) as unknown as ResumeData;
    const options = {
      fontSize: parseInt(req.query.fontSize as string) || 11,
      lineSpacing: parseFloat(req.query.lineSpacing as string) || 1.4,
      margins: parseInt(req.query.margins as string) || 18,
    };

    const html = buildResumeHTML(resumeData, resume.template, options);
    const firstName = resumeData.personalInfo?.firstName || 'Resume';
    const lastName = resumeData.personalInfo?.lastName || '';
    const filename = generatePdfFilename(firstName, lastName);

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename.replace('.pdf', '.html')}"`);
    res.setHeader('X-Resume-Filename', filename);
    return res.send(html);
  } catch (err) { next(err); }
}

export async function previewResume(req: Request, res: Response, next: NextFunction) {
  try {
    const id = req.params.id as string;
    const resume = await prisma.resume.findUnique({ where: { id }, include: { content: true } });
    if (!resume) throw new NotFoundError('Resume not found');
    if (resume.userId !== req.user!.id) throw new ForbiddenError();
    if (!resume.content) return res.json({ success: true, data: { html: '' } });

    const resumeData = parseResumeContent(resume.content) as unknown as ResumeData;
    const options = {
      fontSize: parseInt(req.query.fontSize as string) || 11,
      lineSpacing: parseFloat(req.query.lineSpacing as string) || 1.4,
      margins: parseInt(req.query.margins as string) || 18,
    };

    const html = buildResumeHTML(resumeData, resume.template, options);
    return res.json({ success: true, data: { html } });
  } catch (err) { next(err); }
}

export async function generatePdfFromContent(req: Request, res: Response, next: NextFunction) {
  try {
    const { content, template = 'classic-ats', fontSize, lineSpacing, margins } = req.body;
    if (!content) throw new AppError('Resume content is required', 400);

    const html = buildResumeHTML(content, template, { fontSize, lineSpacing, margins });
    const name = content.personalInfo || {};
    const filename = generatePdfFilename(name.firstName || 'Resume', name.lastName || '');

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('X-Resume-Filename', filename);
    return res.send(html);
  } catch (err) { next(err); }
}
