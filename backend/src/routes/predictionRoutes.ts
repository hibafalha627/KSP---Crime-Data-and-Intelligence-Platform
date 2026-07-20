import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import { predictRisk } from '../controllers/predictionController';

const router = Router();

router.post('/risk', authenticate, authorize(['Admin', 'SP', 'DSP', 'Inspector', 'Officer']), predictRisk);

export default router;
