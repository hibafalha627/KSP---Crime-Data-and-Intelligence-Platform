import { Request, Response } from 'express';
import { predictCrimeRisk } from '../services/crimeRiskModel';

export const predictRisk = async (req: Request, res: Response) => {
  const { title, description, location, primaryType, arrest, domestic, date } = req.body;

  if (!title && !description && !location && !primaryType) {
    return res.status(400).json({ message: 'At least one case field is required for a risk prediction.' });
  }

  try {
    const prediction = predictCrimeRisk({ title, description, location, primaryType, arrest, domestic, date });
    return res.json({
      prediction,
      summary: `Predicted ${prediction.label} risk with ${(prediction.confidence * 100).toFixed(1)}% confidence.`,
    });
  } catch (error) {
    return res.status(503).json({ message: (error as Error).message });
  }
};
