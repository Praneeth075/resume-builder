import { Router } from 'express';
import {
  parseResumeFile, analyzeJD, analyzeAts, tailorResume,
  generateSummary, improveBullet, prioritizeSkills, improveProject,
} from '../controllers/aiController';
import { authenticate } from '../middleware/auth';
import { aiLimiter, uploadLimiter } from '../middleware/rateLimiter';
import { upload } from '../middleware/upload';

const router = Router();

router.use(authenticate);

router.post('/parse-resume', uploadLimiter, upload.single('file'), parseResumeFile);
router.post('/analyze-jd', aiLimiter, upload.single('file'), analyzeJD);
router.post('/analyze-ats', aiLimiter, analyzeAts);
router.post('/tailor-resume', aiLimiter, tailorResume);
router.post('/generate-summary', aiLimiter, generateSummary);
router.post('/improve-bullet', aiLimiter, improveBullet);
router.post('/prioritize-skills', aiLimiter, prioritizeSkills);
router.post('/improve-project', aiLimiter, improveProject);

export default router;
