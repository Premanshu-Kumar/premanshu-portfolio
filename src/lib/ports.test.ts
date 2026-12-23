import { describe, expect, it } from 'vitest';
import { locate, splitText } from './chunker';
import chunkFixture from './chunker.original.fixture.json';
import { decide, RULES, type Action } from './policy';
// Both fixtures were produced by running the original Python projects.
import policyFixture from './policy.original.fixture.json';

describe('RecoverAI policy rules', () => {
  it('match the original engine', () => {
    for (const [action, amount, retries, messages, optedOut, disputed, critical, verdict] of policyFixture) {
      const rule = decide({ action: action as Action, amount: +amount, retries: +retries, messages: +messages, optedOut: !!optedOut, disputed: !!disputed, critical: !!critical });
      expect(RULES[rule].verdict).toBe(verdict);
    }
  });
});

describe('Cognexa text splitter', () => {
  for (const [size, overlap, expected] of chunkFixture.cases as [number, number, string[]][]) {
    it(`matches the original at ${size}/${overlap}`, () => {
      const chunks = splitText(chunkFixture.text, size, overlap);
      expect(chunks).toEqual(expected);
      for (const { start } of locate(chunkFixture.text, chunks)) expect(start).toBeGreaterThanOrEqual(0);
    });
  }
});
