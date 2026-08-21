import { Router } from 'express';
import { downloadPdf, previewResume, generatePdfFromContent } from '../controllers/pdfController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/download/:id', downloadPdf);
router.get('/preview/:id', previewResume);
router.post('/generate', generatePdfFromContent);

export default router;
