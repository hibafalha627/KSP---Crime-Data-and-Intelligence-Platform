import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import { getGraphNodes, getGraphEdges, getCaseGraph, createGraphSample } from '../controllers/graphController';

const router = Router();

router.get('/nodes', authenticate, authorize(['Admin', 'SP', 'DSP', 'Inspector', 'Officer']), getGraphNodes);
router.get('/edges', authenticate, authorize(['Admin', 'SP', 'DSP', 'Inspector', 'Officer']), getGraphEdges);
router.get('/case/:title', authenticate, authorize(['Admin', 'SP', 'DSP', 'Inspector', 'Officer']), getCaseGraph);
router.post('/seed', authenticate, authorize(['Admin']), createGraphSample);

export default router;
