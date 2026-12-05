import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { MISSIONS, SOP_HANDBOOK } from '../data/curriculum';
import { ASSESSMENT_QUESTIONS } from '../data/assessmentData';
import { CMS_METADATA } from '../utils/scoring';

function readAllSrcFiles(dir: string): { file: string; content: string }[] {
  const results: { file: string; content: string }[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'tests') continue;
      results.push(...readAllSrcFiles(full));
    } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
      results.push({ file: full, content: fs.readFileSync(full, 'utf8') });
    }
  }
  return results;
}

describe('Ruang Murid compliance static checks', () => {
  const srcRoot = path.resolve(process.cwd(), 'src');
  const files = readAllSrcFiles(srcRoot);

  it('covers all 5 required curriculum missions and SOP sections', () => {
    expect(MISSIONS.length).toBe(5);
    expect(SOP_HANDBOOK.length).toBe(5);
    expect(ASSESSMENT_QUESTIONS.length).toBe(5);
    for (const q of ASSESSMENT_QUESTIONS) {
      expect(q.options.filter((o) => o.correct).length).toBe(1);
    }
  });

  it('never mentions grade/class labels (Kelas X / XI / XII) in app content', () => {
    const forbiddenClassRe = /\bkelas\s*(x|xi|xii|10|11|12)\b/i;
    for (const { file, content } of files) {
      // Allow the regex check itself inside scoring.ts
      if (file.endsWith('scoring.ts')) continue;
      expect(forbiddenClassRe.test(content), `Found forbidden class label in ${file}`).toBe(
        false
      );
    }
  });

  it('contains zero native blocking popups (window.alert/confirm/prompt)', () => {
    const popupRe = /\b(window\.)?(alert|confirm|prompt)\s*\(/;
    for (const { file, content } of files) {
      expect(popupRe.test(content), `Found native popup in ${file}`).toBe(false);
    }
  });

  it('contains zero external HTTP/HTTPS asset or CDN URLs in source', () => {
    const urlRe = /https?:\/\/[^\s"'`]+/g;
    for (const { file, content } of files) {
      const matches = content.match(urlRe) ?? [];
      expect(matches, `Found external URL in ${file}: ${matches.join(', ')}`).toEqual([]);
    }
  });

  it('keeps HomePage clean from creator name and institution', () => {
    const homeFile = files.find((f) => f.file.endsWith('HomePage.tsx'));
    expect(homeFile).toBeDefined();
    expect(homeFile?.content).not.toContain(CMS_METADATA.creatorName);
    expect(homeFile?.content).not.toContain(CMS_METADATA.creatorInstitution);
    expect(homeFile?.content).not.toContain('creatorName');
    expect(homeFile?.content).not.toContain('creatorInstitution');
  });

  it('places creator credit cleanly on AboutPage', () => {
    const aboutFile = files.find((f) => f.file.endsWith('AboutPage.tsx'));
    expect(aboutFile).toBeDefined();
    expect(aboutFile?.content).toContain('creatorName');
    expect(aboutFile?.content).toContain('creatorInstitution');
    expect(CMS_METADATA.creatorName).toBe('Davis Nur Iqbal Rifandi, S.Pd');
    expect(CMS_METADATA.creatorInstitution).toBe('SMK Negeri 1 Turen');
  });
});
