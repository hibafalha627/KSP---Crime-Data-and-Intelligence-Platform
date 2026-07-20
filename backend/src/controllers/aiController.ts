import { Request, Response } from 'express';
import { getAiConnectionStatus, queryLocalAi } from '../services/aiService';
import { buildAiPrompt } from '../services/aiContextService';

export const askAiAssistant = async (req: Request, res: Response) => {
  const { question, caseId } = req.body;
  if (!question) {
    return res.status(400).json({ message: 'Question is required.' });
  }

  try {
    const prompt = await buildAiPrompt(question, caseId);
    const answer = await queryLocalAi(prompt);
    return res.json({ answer });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Local AI request failed.', details: (error as Error).message });
  }
};

export const getAiStatus = async (req: Request, res: Response) => {
  const status = await getAiConnectionStatus();
  return res.json(status);
};
