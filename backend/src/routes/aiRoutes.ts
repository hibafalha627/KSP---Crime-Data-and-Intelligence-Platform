import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import { askAiAssistant, getAiStatus } from '../controllers/aiController';

const router = Router();
router.get('/status', authenticate, authorize(['Admin', 'SP', 'DSP', 'Inspector', 'Officer']), getAiStatus);
router.post('/assistant', authenticate, authorize(['Admin', 'SP', 'DSP', 'Inspector', 'Officer']), askAiAssistant);
export default router;
