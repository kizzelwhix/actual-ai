import { parseOllamaThinkEnv } from '../src/utils/parse-ollama-think-env';

describe('parseOllamaThinkEnv', () => {
  let warn: jest.SpyInstance;

  beforeEach(() => {
    warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  });

  afterEach(() => warn.mockRestore());

  it.each([undefined, '', '   '])('treats %p as not set', (raw) => {
    expect(parseOllamaThinkEnv(raw)).toBeUndefined();
    expect(warn).not.toHaveBeenCalled();
  });

  it.each([
    ['true', true],
    ['false', false],
    [' FALSE ', false],
    ['True', true],
  ])('parses %p as %p', (raw, expected) => {
    expect(parseOllamaThinkEnv(raw)).toBe(expected);
  });

  it.each(['low', 'medium', 'high', 'High'])('accepts the level %p', (raw) => {
    expect(parseOllamaThinkEnv(raw)).toBe(raw.toLowerCase());
  });

  it.each(['yes', '0', 'max', 'off'])('warns and ignores %p', (raw) => {
    expect(parseOllamaThinkEnv(raw)).toBeUndefined();
    expect(warn).toHaveBeenCalledTimes(1);
  });
});
