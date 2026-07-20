const ollamaHost = (process.env.OLLAMA_HOST || 'http://ollama:11434').replace(/\/+$/, '');
const model = process.env.OLLAMA_MODEL || 'phi3:mini';

type OllamaModelInfo = {
  name?: string;
};

type OllamaTagsResponse = {
  models?: OllamaModelInfo[];
};

type OllamaChatResponse = {
  message?: {
    content?: string;
  };
  response?: string;
};

const isConfiguredModelAvailable = (models: OllamaModelInfo[] = []) =>
  models.some((item) => {
    if (!item.name) {
      return false;
    }

    return item.name === model || item.name.startsWith(`${model}:`) || model.startsWith(`${item.name}:`);
  });

const waitForModelAvailability = async (timeoutMs = 120000, intervalMs = 5000) => {
  const startedAt = Date.now();

  while (Date.now() - startedAt < timeoutMs) {
    const response = await fetch(`${ollamaHost}/api/tags`);
    if (response.ok) {
      const data = (await response.json()) as OllamaTagsResponse;
      if (isConfiguredModelAvailable(data.models)) {
        return true;
      }
    }

    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }

  return false;
};

export const getAiConnectionStatus = async () => {
  try {
    const response = await fetch(`${ollamaHost}/api/tags`);
    if (!response.ok) {
      return { connected: false, host: ollamaHost, model };
    }

    const data = (await response.json()) as OllamaTagsResponse;
    if (!isConfiguredModelAvailable(data.models)) {
      return { connected: false, host: ollamaHost, model };
    }

    return { connected: true, host: ollamaHost, model };
  } catch (error) {
    return { connected: false, host: ollamaHost, model };
  }
};

export const queryLocalAi = async (prompt: string): Promise<string> => {
  const modelReady = await waitForModelAvailability();
  if (!modelReady) {
    throw new Error(`Local model ${model} is still loading or unavailable in Ollama.`);
  }

  const response = await fetch(`${ollamaHost}/api/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      stream: false,
      messages: [
        {
          role: 'system',
          content: 'You are PRAHARI-X, a concise investigative assistant for Karnataka State Police. Keep answers practical, cautious, and evidence-focused.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(body || `Ollama request failed with HTTP ${response.status}`);
  }

  const data = (await response.json()) as OllamaChatResponse;
  return data.message?.content?.trim() || data.response?.trim() || 'No response returned by the local model.';
};
