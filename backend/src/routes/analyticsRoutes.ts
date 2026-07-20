import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import { getDashboardSummary, getHotspotTrend, getGraphSummary } from '../controllers/analyticsController';

const router = Router();

router.get('/summary', authenticate, authorize(['Admin', 'SP', 'DSP', 'Inspector', 'Officer']), getDashboardSummary);
router.get('/hotspots', authenticate, authorize(['Admin', 'SP', 'DSP', 'Inspector']), getHotspotTrend);
router.get('/graph-summary', authenticate, authorize(['Admin', 'SP', 'DSP', 'Inspector']), getGraphSummary);

export default router;
