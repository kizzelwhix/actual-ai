import type { OllamaThink } from './parse-ollama-think-env';

/**
 * ollama-ai-provider has no setting for Ollama's `think` field, so this wraps its fetch and adds
 * `think` to chat/generate request bodies. Other requests (e.g. embeddings) and bodies that already
 * set `think` pass through unchanged. Returns undefined when `think` is not set, so the provider
 * keeps its default fetch.
 */
export function createOllamaThinkFetch(
  think: OllamaThink | undefined,
  baseFetch: typeof fetch = fetch,
): typeof fetch | undefined {
  if (think === undefined) return undefined;

  return (input, init) => {
    let url: string;
    if (typeof input === 'string') url = input;
    else if (input instanceof URL) url = input.href;
    else url = input.url;
    const path = url.split('?')[0].replace(/\/+$/, '');
    if (!(path.endsWith('/chat') || path.endsWith('/generate')) || typeof init?.body !== 'string') {
      return baseFetch(input, init);
    }

    let body: unknown;
    try {
      body = JSON.parse(init.body);
    } catch {
      return baseFetch(input, init);
    }
    if (body === null || typeof body !== 'object' || Array.isArray(body) || 'think' in body) {
      return baseFetch(input, init);
    }

    return baseFetch(input, { ...init, body: JSON.stringify({ ...body, think }) });
  };
}

export default createOllamaThinkFetch;
