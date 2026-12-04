import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { allFiles } from './helpers';

// Patterns only: the real values must never be written into this public repo.
// Separators required, so hashes and long numbers in bundled JS/CSS don't false-positive.
const PHONE = /(\+46[\s-]?\d{2,3}[\s-]\d{2,3}[\s-]\d{2}[\s-]\d{2})|(\b07\d[\s-]\d{2,3}[\s-]\d{2}[\s-]\d{2}\b)/;
const GMAIL = /[a-z0-9._%+-]+@gmail\.com/i;

describe('privacy', () => {
  const textFiles = allFiles().filter((f) => /\.(html|xml|txt|js|css|json)$/.test(f));

  it('built output has text files', () => {
    expect(textFiles.length).toBeGreaterThan(0);
  });

  it.each(textFiles)('%s has no phone number or Gmail address', (file) => {
    const body = readFileSync(file, 'utf8');
    expect(body).not.toMatch(PHONE);
    expect(body).not.toMatch(GMAIL);
  });
});
