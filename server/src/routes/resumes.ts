import { Router } from 'express';
import {
  createResume, getResumes, getResume, updateResume, deleteResume,
  duplicateResume, getVersions, createVersion, restoreVersion,
} from '../controllers/resumeController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.post('/', createResume);
router.get('/', getResumes);
router.get('/:id', getResume);
router.put('/:id', updateResume);
router.delete('/:id', deleteResume);
router.post('/:id/duplicate', duplicateResume);
router.get('/:id/versions', getVersions);
router.post('/:id/versions', createVersion);
router.post('/:id/versions/:versionId/restore', restoreVersion);

export default router;
