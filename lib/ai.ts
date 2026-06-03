import Anthropic from '@anthropic-ai/sdk';

// DeepSeek API via Anthropic-compatible endpoint
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_AUTH_TOKEN || 'sk-271203496fa849258c93aa0b02a791b0',
  baseURL:
    process.env.ANTHROPIC_BASE_URL || 'https://api.deepseek.com/anthropic',
});

// Model mapping
const FAST_MODEL =
  process.env.ANTHROPIC_DEFAULT_HAIKU_MODEL || 'deepseek-v4-flash';
const PRO_MODEL =
  process.env.ANTHROPIC_DEFAULT_OPUS_MODEL || 'deepseek-v4-pro';

interface AiCallOptions {
  model?: 'fast' | 'pro';
  maxTokens?: number;
  temperature?: number;
}

export async function aiChat(
  systemPrompt: string,
  userMessage: string,
  options: AiCallOptions = {}
): Promise<string> {
  const { model = 'pro', maxTokens = 4096, temperature = 0.3 } = options;

  const response = await anthropic.messages.create({
    model: model === 'fast' ? FAST_MODEL : PRO_MODEL,
    max_tokens: maxTokens,
    temperature,
    system: systemPrompt,
    messages: [{ role: 'user', content: userMessage }],
  });

  const textBlock = response.content.find((block) => block.type === 'text');
  return textBlock?.text || '';
}

export async function aiChatJSON<T>(
  systemPrompt: string,
  userMessage: string,
  options: AiCallOptions = {}
): Promise<T> {
  const jsonPrompt = `${systemPrompt}\n\nCRITICAL: You MUST respond with ONLY valid JSON. No markdown, no code fences, no explanation. Just the JSON object.`;
  const text = await aiChat(jsonPrompt, userMessage, {
    ...options,
    temperature: 0.1,
  });

  // Strip markdown code fences if present
  let cleaned = text.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  }

  return JSON.parse(cleaned) as T;
}
