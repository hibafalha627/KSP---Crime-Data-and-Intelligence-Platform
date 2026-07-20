import { saveCrimeRiskModel, type RiskLabel, type RiskPrediction } from '../services/crimeRiskModel';

type DatasetRow = {
  date?: string;
  primary_type?: string;
  description?: string;
  location_description?: string;
  arrest?: boolean;
  domestic?: boolean;
};

type Example = {
  label: RiskLabel;
  text: string;
};

const trainingUrl = 'https://data.cityofchicago.org/resource/ijzp-q8t2.json?$select=date,primary_type,description,location_description,arrest,domestic&$limit=5000&$order=date%20DESC';

const stopWords = new Set(['the', 'and', 'for', 'with', 'from', 'that', 'this', 'was', 'are', 'into', 'near', 'after', 'reported', 'incident', 'case', 'crime', 'street', 'road', 'area', 'city']);
const labels: RiskLabel[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

const criticalTypes = new Set(['HOMICIDE', 'CRIM SEXUAL ASSAULT', 'KIDNAPPING', 'HUMAN TRAFFICKING']);
const highTypes = new Set(['ASSAULT', 'BATTERY', 'ROBBERY', 'ARSON', 'WEAPONS VIOLATION', 'SEX OFFENSE']);
const mediumTypes = new Set(['BURGLARY', 'THEFT', 'MOTOR VEHICLE THEFT', 'DECEPTIVE PRACTICE', 'NARCOTICS', 'OFFENSE INVOLVING CHILDREN', 'STALKING', 'INTIMIDATION']);

const tokenize = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .map((token) => token.trim())
    .filter((token) => token.length > 2 && !stopWords.has(token));

const buildText = (row: DatasetRow) => {
  const date = row.date ? new Date(row.date) : null;
  const hourBucket = date && !Number.isNaN(date.getTime()) ? `hour_${Math.floor(date.getUTCHours() / 6)}` : '';

  return [
    row.description || '',
    row.location_description || '',
    row.arrest ? 'arrest_yes' : 'arrest_no',
    row.domestic ? 'domestic_yes' : 'domestic_no',
    hourBucket,
  ]
    .join(' ')
    .trim();
};

const labelRow = (row: DatasetRow): RiskLabel => {
  const primaryType = (row.primary_type || '').toUpperCase();
  if (criticalTypes.has(primaryType)) return 'CRITICAL';
  if (highTypes.has(primaryType)) return 'HIGH';
  if (mediumTypes.has(primaryType)) return 'MEDIUM';
  return 'LOW';
};

const createSeededRandom = (seed: number) => {
  let value = seed;
  return () => {
    value = (value * 1664525 + 1013904223) % 4294967296;
    return value / 4294967296;
  };
};

const shuffle = <T,>(items: T[], seed = 42) => {
  const random = createSeededRandom(seed);
  const clone = [...items];
  for (let index = clone.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [clone[index], clone[swapIndex]] = [clone[swapIndex], clone[index]];
  }
  return clone;
};

const trainNaiveBayes = (examples: Example[]) => {
  const vocabulary = new Set<string>();
  const classDocCounts = { LOW: 0, MEDIUM: 0, HIGH: 0, CRITICAL: 0 } as Record<RiskLabel, number>;
  const classTokenTotals = { LOW: 0, MEDIUM: 0, HIGH: 0, CRITICAL: 0 } as Record<RiskLabel, number>;
  const tokenCountsByClass = { LOW: {}, MEDIUM: {}, HIGH: {}, CRITICAL: {} } as Record<RiskLabel, Record<string, number>>;

  for (const example of examples) {
    classDocCounts[example.label] += 1;
    const tokens = tokenize(example.text);
    classTokenTotals[example.label] += tokens.length;
    for (const token of tokens) {
      vocabulary.add(token);
      tokenCountsByClass[example.label][token] = (tokenCountsByClass[example.label][token] || 0) + 1;
    }
  }

  const totalDocs = examples.length;
  const priors = labels.reduce((accumulator, label) => {
    accumulator[label] = classDocCounts[label] / totalDocs;
    return accumulator;
  }, {} as Record<RiskLabel, number>);

  return {
    vocabulary: [...vocabulary],
    classDocCounts,
    classTokenTotals,
    tokenCountsByClass,
    priors,
    totalDocs,
  };
};

const predictFromModel = (
  model: ReturnType<typeof trainNaiveBayes>,
  text: string
): RiskPrediction => {
  const tokens = tokenize(text);
  const vocabularySize = Math.max(model.vocabulary.length, 1);

  const scores = labels.reduce((accumulator, label) => {
    let score = Math.log(model.priors[label] || 1e-9);
    for (const token of tokens) {
      const tokenCount = model.tokenCountsByClass[label][token] || 0;
      score += Math.log((tokenCount + 1) / (model.classTokenTotals[label] + vocabularySize));
    }
    accumulator[label] = score;
    return accumulator;
  }, {} as Record<RiskLabel, number>);

  const maxScore = Math.max(...Object.values(scores));
  const expScores = Object.fromEntries(labels.map((label) => [label, Math.exp(scores[label] - maxScore)])) as Record<RiskLabel, number>;
  const normalizer = Object.values(expScores).reduce((sum, value) => sum + value, 0) || 1;
  const probabilities = Object.fromEntries(labels.map((label) => [label, expScores[label] / normalizer])) as Record<RiskLabel, number>;
  const ranked = Object.entries(probabilities).sort((a, b) => b[1] - a[1]);
  const label = ranked[0][0] as RiskLabel;

  return {
    label,
    confidence: ranked[0][1],
    probabilities,
    rationale: tokens.slice(0, 5).map((token) => `${token} -> ${label}`),
  };
};

const evaluate = (model: ReturnType<typeof trainNaiveBayes>, examples: Example[]) => {
  const matrix = labels.reduce((accumulator, label) => {
    accumulator[label] = { precision: 0, recall: 0, f1: 0, support: 0 };
    return accumulator;
  }, {} as Record<RiskLabel, { precision: number; recall: number; f1: number; support: number }>);

  let correct = 0;
  const counts = labels.reduce((accumulator, label) => {
    accumulator[label] = { tp: 0, fp: 0, fn: 0 };
    return accumulator;
  }, {} as Record<RiskLabel, { tp: number; fp: number; fn: number }>);

  for (const example of examples) {
    const prediction = predictFromModel(model, example.text);
    if (prediction.label === example.label) {
      correct += 1;
      counts[example.label].tp += 1;
    } else {
      counts[prediction.label].fp += 1;
      counts[example.label].fn += 1;
    }
    matrix[example.label].support += 1;
  }

  let macroF1 = 0;
  for (const label of labels) {
    const { tp, fp, fn } = counts[label];
    const precision = tp / Math.max(tp + fp, 1);
    const recall = tp / Math.max(tp + fn, 1);
    const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
    matrix[label] = { precision, recall, f1, support: matrix[label].support };
    macroF1 += f1;
  }

  return {
    accuracy: correct / Math.max(examples.length, 1),
    macroF1: macroF1 / labels.length,
    perLabel: matrix,
  };
};

async function main() {
  console.log(`Downloading dataset from ${trainingUrl}`);
  const response = await fetch(trainingUrl);
  if (!response.ok) {
    throw new Error(`Dataset download failed with HTTP ${response.status}`);
  }

  const rows = (await response.json()) as DatasetRow[];
  const examples = rows
    .filter((row) => row.primary_type && (row.description || row.location_description))
    .map((row) => ({ label: labelRow(row), text: buildText(row) }))
    .filter((example) => example.text.length > 0);

  const shuffled = shuffle(examples, 7);
  const splitIndex = Math.floor(shuffled.length * 0.8);
  const trainExamples = shuffled.slice(0, splitIndex);
  const testExamples = shuffled.slice(splitIndex);

  const modelCore = trainNaiveBayes(trainExamples);
  const metrics = evaluate(modelCore, testExamples);

  const artifact = {
    version: 1,
    trainedAt: new Date().toISOString(),
    sampleSize: examples.length,
    labels,
    vocabulary: modelCore.vocabulary,
    classDocCounts: modelCore.classDocCounts,
    totalDocs: modelCore.totalDocs,
    classTokenTotals: modelCore.classTokenTotals,
    tokenCountsByClass: modelCore.tokenCountsByClass,
    priors: modelCore.priors,
    metrics,
  };

  saveCrimeRiskModel(artifact);

  const samplePrediction = predictFromModel(modelCore, 'armed robbery report near apartment with suspect fleeing by vehicle');

  console.log(`Trained on ${examples.length} records`);
  console.log(`Train split: ${trainExamples.length}, Test split: ${testExamples.length}`);
  console.log(`Accuracy: ${(metrics.accuracy * 100).toFixed(2)}%`);
  console.log(`Macro F1: ${metrics.macroF1.toFixed(3)}`);
  console.log('Model saved to: data/models/crime-risk-model.json');
  console.log(`Sample prediction: ${samplePrediction.label} (${(samplePrediction.confidence * 100).toFixed(1)}%)`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
