import { createOllamaThinkFetch } from '../src/utils/ollama-think-fetch';

describe('createOllamaThinkFetch', () => {
  function setup(think: Parameters<typeof createOllamaThinkFetch>[0]) {
    const baseFetch = jest.fn<ReturnType<typeof fetch>, Parameters<typeof fetch>>(
      () => Promise.resolve(new Response('{}')),
    );
    const wrapped = createOllamaThinkFetch(think, baseFetch);
    const sentBody = (): unknown => JSON.parse(baseFetch.mock.calls[0][1]?.body as string);
    return { baseFetch, wrapped, sentBody };
  }

  const chatBody = JSON.stringify({ model: 'gemma4', messages: [{ role: 'user', content: 'hi' }] });

  it('returns undefined when think is not set, so the provider keeps its own fetch', () => {
    expect(createOllamaThinkFetch(undefined)).toBeUndefined();
  });

  it.each([false, true, 'high'] as const)('adds think=%p to chat requests', async (think) => {
    const { wrapped, sentBody } = setup(think);
    await wrapped!('http://localhost:11434/api/chat', { method: 'POST', body: chatBody });
    expect(sentBody()).toEqual({ ...JSON.parse(chatBody), think });
  });

  it('adds think to generate requests', async () => {
    const { wrapped, sentBody } = setup(false);
    await wrapped!('http://localhost:11434/api/generate', { method: 'POST', body: '{"model":"m","prompt":"p"}' });
    expect(sentBody()).toEqual({ model: 'm', prompt: 'p', think: false });
  });

  it('accepts URL and Request inputs', async () => {
    const { wrapped, baseFetch } = setup(false);
    await wrapped!(new URL('http://localhost:11434/api/chat'), { method: 'POST', body: chatBody });
    await wrapped!(new Request('http://localhost:11434/api/chat/', { method: 'POST' }), { method: 'POST', body: chatBody });
    baseFetch.mock.calls.forEach((call) => {
      expect(JSON.parse(call[1]?.body as string)).toHaveProperty('think', false);
    });
  });

  it('never overrides a think value that is already in the request', async () => {
    const { wrapped, sentBody } = setup(false);
    await wrapped!('http://localhost:11434/api/chat', {
      method: 'POST', body: JSON.stringify({ model: 'm', think: true }),
    });
    expect(sentBody()).toEqual({ model: 'm', think: true });
  });

  it('leaves other endpoints (e.g. embeddings) untouched', async () => {
    const { wrapped, baseFetch } = setup(false);
    const init = { method: 'POST', body: '{"model":"m","input":"x"}' };
    await wrapped!('http://localhost:11434/api/embed', init);
    expect(baseFetch).toHaveBeenCalledWith('http://localhost:11434/api/embed', init);
  });

  it('passes through bodies it cannot parse', async () => {
    const { wrapped, baseFetch } = setup(false);
    const init = { method: 'POST', body: 'not json' };
    await wrapped!('http://localhost:11434/api/chat', init);
    expect(baseFetch).toHaveBeenCalledWith('http://localhost:11434/api/chat', init);
  });
});
