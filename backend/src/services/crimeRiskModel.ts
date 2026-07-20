import fs from 'fs';
import path from 'path';

export type RiskLabel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

type RiskInput = {
  title?: string;
  description?: string;
  location?: string;
  primaryType?: string;
  arrest?: boolean;
  domestic?: boolean;
  date?: string;
};

type TrainedModel = {
  version: number;
  trainedAt: string;
  sampleSize: number;
  labels: RiskLabel[];
  vocabulary: string[];
  classDocCounts: Record<RiskLabel, number>;
  totalDocs: number;
  classTokenTotals: Record<RiskLabel, number>;
  tokenCountsByClass: Record<RiskLabel, Record<string, number>>;
  priors: Record<RiskLabel, number>;
  metrics: {
    accuracy: number;
    macroF1: number;
    perLabel: Record<RiskLabel, { precision: number; recall: number; f1: number; support: number }>;
  };
};

export type RiskPrediction = {
  label: RiskLabel;
  confidence: number;
  probabilities: Record<RiskLabel, number>;
  rationale: string[];
};

const modelPath = path.join(process.cwd(), 'data', 'models', 'crime-risk-model.json');
const stopWords = new Set(['the', 'and', 'for', 'with', 'from', 'that', 'this', 'was', 'are', 'into', 'near', 'after', 'reported', 'incident', 'case', 'crime', 'street', 'road', 'area', 'city']);

let cachedModel: TrainedModel | null = null;

const tokenize = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .map((token) => token.trim())
    .filter((token) => token.length > 2 && !stopWords.has(token));

const buildText = (input: RiskInput) => {
  const date = input.date ? new Date(input.date) : null;
  const hourBucket = date && !Number.isNaN(date.getTime()) ? `hour_${Math.floor(date.getUTCHours() / 6)}` : '';
  const parts = [
    input.title || '',
    input.description || '',
    input.location || '',
    input.arrest ? 'arrest_yes' : 'arrest_no',
    input.domestic ? 'domestic_yes' : 'domestic_no',
    hourBucket,
  ];
  return parts.join(' ');
};

const ensureModelDir = () => {
  fs.mkdirSync(path.dirname(modelPath), { recursive: true });
};

export const saveCrimeRiskModel = (model: TrainedModel) => {
  ensureModelDir();
  fs.writeFileSync(modelPath, JSON.stringify(model, null, 2), 'utf8');
  cachedModel = model;
};

export const loadCrimeRiskModel = (): TrainedModel | null => {
  if (cachedModel) {
    return cachedModel;
  }

  if (!fs.existsSync(modelPath)) {
    return null;
  }

  cachedModel = JSON.parse(fs.readFileSync(modelPath, 'utf8')) as TrainedModel;
  return cachedModel;
};

export const predictCrimeRisk = (input: RiskInput): RiskPrediction => {
  const model = loadCrimeRiskModel();
  if (!model) {
    throw new Error('Crime risk model has not been trained yet.');
  }

  const tokens = tokenize(buildText(input));
  const totalVocabulary = Math.max(model.vocabulary.length, 1);
  const logScores = model.labels.reduce((scores, label) => {
    let score = Math.log(model.priors[label] || 1e-9);
    for (const token of tokens) {
      const tokenCount = model.tokenCountsByClass[label]?.[token] || 0;
      const likelihood = (tokenCount + 1) / (model.classTokenTotals[label] + totalVocabulary);
      score += Math.log(likelihood);
    }
    scores[label] = score;
    return scores;
  }, {} as Record<RiskLabel, number>);

  const maxScore = Math.max(...Object.values(logScores));
  const expScores = Object.fromEntries(
    model.labels.map((label) => [label, Math.exp(logScores[label] - maxScore)])
  ) as Record<RiskLabel, number>;
  const normalizer = Object.values(expScores).reduce((sum, value) => sum + value, 0) || 1;
  const probabilities = Object.fromEntries(
    model.labels.map((label) => [label, expScores[label] / normalizer])
  ) as Record<RiskLabel, number>;
  const ranked = Object.entries(probabilities).sort((a, b) => b[1] - a[1]);
  const label = ranked[0][0] as RiskLabel;
  const confidence = ranked[0][1];

  const tokenInfluence = tokens
    .map((token) => {
      const contributions = model.labels.map((riskLabel) => {
        const tokenCount = model.tokenCountsByClass[riskLabel]?.[token] || 0;
        const likelihood = (tokenCount + 1) / (model.classTokenTotals[riskLabel] + totalVocabulary);
        return { riskLabel, likelihood };
      });
      contributions.sort((a, b) => b.likelihood - a.likelihood);
      return `${token} → ${contributions[0].riskLabel}`;
    })
    .slice(0, 5);

  return {
    label,
    confidence,
    probabilities,
    rationale: tokenInfluence,
  };
};

export const getCrimeRiskModelPath = () => modelPath;
