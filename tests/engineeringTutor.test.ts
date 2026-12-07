import { afterEach, describe, expect, it, vi } from 'vitest';
import { generateEngineeringAnswer } from '../server/gemini';

afterEach(() => vi.unstubAllEnvs());

describe('Engineering tutor without Gemini configuration', () => {
  it('uses matching built-in concept knowledge', async () => {
    vi.stubEnv('GEMINI_API_KEY', '');
    const answer = await generateEngineeringAnswer('Explain the gradient in vector calculus');
    expect(answer.source).toBe('Built-in engineering knowledge base');
    expect(answer.solution.length).toBeGreaterThan(0);
    expect(answer.concepts.length).toBeGreaterThan(0);
  });

  it('returns transparent structured guidance for unmatched topics', async () => {
    vi.stubEnv('GEMINI_API_KEY', '');
    const answer = await generateEngineeringAnswer('How do I approach an unfamiliar engineering problem?');
    expect(answer.confidence).toBe('low');
    expect(answer.source).toBe('Structured study guidance');
    expect(answer.steps).toHaveLength(4);
  });
});
