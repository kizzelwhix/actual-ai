import LlmModelFactory from '../src/llm-model-factory';

describe('LlmModelFactory', () => {
  function createSut(provider: string): LlmModelFactory {
    return new LlmModelFactory(
      provider,
      'openai-api-key',
      'openai-model',
      'https://api.openai.com',
      'openrouter-api-key',
      'openrouter-model',
      'https://openrouter.ai/api/v1',
      'https://example.com',
      'actual-ai-tests',
      'requesty-api-key',
      'requesty-model',
      'https://router.requesty.ai/v1',
      'https://example.com',
      'actual-ai-tests',
      'uberllm-api-key',
      'uberllm-model',
      'https://api.uberllm.dev/v1',
      'https://example.com',
      'actual-ai-tests',
      'https://api.anthropic.com',
      'anthropic-api-key',
      'anthropic-model',
      'google-model',
      'https://api.google.com',
      'google-api-key',
      'ollama-model',
      'https://api.ollama.com',
      'groq-api-key',
      'groq-model',
      'https://api.groq.com',
    );
  }

  it('should create an OpenAI model', () => {
    const sut = createSut('openai');
    const model = sut.create();
    expect(model.provider).toEqual('openai.chat');
  });

  it('should create an Anthropic model', () => {
    const sut = createSut('anthropic');
    const model = sut.create();
    expect(model.provider).toEqual('anthropic.messages');
  });

  it('should create an OpenRouter model (OpenAI-compatible)', () => {
    const sut = createSut('openrouter');
    const model = sut.create();
    expect(model).toBeDefined();
    expect(model.provider).toEqual('openrouter.chat');
  });

  it('should create a Requesty model (OpenAI-compatible)', () => {
    const sut = createSut('requesty');
    const model = sut.create();
    expect(model).toBeDefined();
    expect(model.provider).toEqual('requesty.chat');
  });

  it('should create an UberLLM model (OpenAI-compatible)', () => {
    const sut = createSut('uberllm');
    const model = sut.create();
    expect(model).toBeDefined();
    expect(model.provider).toEqual('uberllm.chat');
  });

  it('should create a Google Generative AI model', () => {
    const sut = createSut('google-generative-ai');
    const model = sut.create();
    expect(model).toBeDefined();
    expect(model.provider).toEqual('google.generative-ai');
  });

  it('should create an Ollama model', () => {
    const sut = createSut('ollama');
    const model = sut.create();
    expect(model).toBeDefined();
    expect(model.provider).toEqual('ollama.chat');
  });

  it('should send Ollama\'s think field when OLLAMA_THINK is set', async () => {
    const fetchSpy = jest.spyOn(global, 'fetch').mockResolvedValue(new Response(JSON.stringify({
      model: 'ollama-model',
      created_at: '2026-12-07T00:00:00Z',
      done: true,
      done_reason: 'stop',
      message: { role: 'assistant', content: 'ok' },
      prompt_eval_count: 1,
      eval_count: 1,
      eval_duration: 1,
      total_duration: 1,
    }), { headers: { 'Content-Type': 'application/json' } }));
    try {
      const sut = new LlmModelFactory(
        'ollama',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        'ollama-model',
        'http://localhost:11434/api',
        '',
        '',
        '',
        false,
      );
      await sut.create().doGenerate({
        inputFormat: 'messages',
        mode: { type: 'regular' },
        prompt: [{ role: 'user', content: [{ type: 'text', text: 'hi' }] }],
      });
      const [url, init] = fetchSpy.mock.calls[0];
      expect(url).toBe('http://localhost:11434/api/chat');
      expect(JSON.parse(init?.body as string)).toHaveProperty('think', false);
    } finally {
      fetchSpy.mockRestore();
    }
  });

  it('should create a Groq model', () => {
    const sut = createSut('groq');
    const model = sut.create();
    expect(model).toBeDefined();
    expect(model.provider).toEqual('groq.chat');
  });

  it('should throw an error for an unknown provider', () => {
    const sut = createSut('123');
    expect(() => sut.create()).toThrow('Unknown provider: 123');
  });
});
