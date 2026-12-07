export type OllamaThink = boolean | 'low' | 'medium' | 'high';

/**
 * Parses OLLAMA_THINK, Ollama's `think` request field:
 *
 *   - `undefined`                → not set → nothing is sent, the model's own default applies
 *   - `true` / `false`           → thinking on / off
 *   - `low` / `medium` / `high`  → a thinking level, for models that have levels
 *
 * Many current models think by default, which makes each request several times slower and
 * can outlast LLM_TIMEOUT_MS; `false` turns that off.
 * Anything else logs a warning and is treated as not set.
 */
export function parseOllamaThinkEnv(raw: string | undefined): OllamaThink | undefined {
  if (raw === undefined) return undefined;
  const value = raw.trim().toLowerCase();
  if (value === '') return undefined;
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (value === 'low' || value === 'medium' || value === 'high') return value;

  console.warn(`Invalid value for OLLAMA_THINK: "${raw}" — leaving thinking at the model's default`);
  return undefined;
}

export default parseOllamaThinkEnv;
