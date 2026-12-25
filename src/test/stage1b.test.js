import { describe, it, expect } from 'vitest';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { HERO_DATA, PHILOSOPHY_DATA } from '../data/brand.js';
import { RESIDENCES } from '../data/residences.js';
import { MATERIALITY_DATA } from '../data/materiality.js';
import { LOCATION_DATA } from '../data/locations.js';

const ROOT = path.resolve(process.cwd());
const PUBLIC_DIR = path.join(ROOT, 'public');
const MAX_IMAGE_BYTES = 180 * 1024;

describe('Stage 1B Photography, Optimization & Illustrative PDFs', () => {
  it('stores 11 unique WebP images (< 180 KB each) with explicit dimensions and matching files', () => {
    const mediaEntries = [
      { path: HERO_DATA.image, width: HERO_DATA.width, height: HERO_DATA.height },
      ...PHILOSOPHY_DATA.plates.map((p) => ({ path: p.image, width: p.width, height: p.height })),
      ...RESIDENCES.map((r) => ({ path: r.image, width: r.width, height: r.height })),
      ...MATERIALITY_DATA.plates.map((m) => ({ path: m.image, width: m.width, height: m.height })),
      { path: LOCATION_DATA.image, width: LOCATION_DATA.width, height: LOCATION_DATA.height },
    ];

    expect(mediaEntries).toHaveLength(11);
    const seenPaths = new Set();
    const seenHashes = new Set();

    for (const entry of mediaEntries) {
      expect(entry.path.endsWith('.webp')).toBe(true);
      expect(Number.isInteger(entry.width) && entry.width > 0).toBe(true);
      expect(Number.isInteger(entry.height) && entry.height > 0).toBe(true);

      expect(seenPaths.has(entry.path)).toBe(false);
      seenPaths.add(entry.path);

      const diskPath = path.join(PUBLIC_DIR, entry.path.replace(/^\/+/, ''));
      expect(fs.existsSync(diskPath)).toBe(true);

      const buf = fs.readFileSync(diskPath);
      expect(buf.length).toBeLessThanOrEqual(MAX_IMAGE_BYTES);
      expect(buf.subarray(0, 4).toString('ascii')).toBe('RIFF');
      expect(buf.subarray(8, 12).toString('ascii')).toBe('WEBP');

      const hash = crypto.createHash('sha256').update(buf).digest('hex');
      expect(seenHashes.has(hash)).toBe(false);
      seenHashes.add(hash);
    }

    expect(seenHashes.size).toBe(11);
  });

  it('documents all 11 images in IMAGE_SOURCES.md with provenance and preserves 11 separate originals', () => {
    const sourcesPath = path.join(PUBLIC_DIR, 'images', 'IMAGE_SOURCES.md');
    expect(fs.existsSync(sourcesPath)).toBe(true);
    const markdown = fs.readFileSync(sourcesPath, 'utf8');

    const webpFiles = fs
      .readdirSync(path.join(PUBLIC_DIR, 'images'))
      .filter((f) => f.endsWith('.webp'));
    expect(webpFiles).toHaveLength(11);

    for (const file of webpFiles) {
      expect(markdown).toContain(file);
    }

    const originalsDir = path.join(ROOT, 'assets', 'originals');
    expect(fs.existsSync(originalsDir)).toBe(true);
    const originalFiles = fs.readdirSync(originalsDir).filter((f) => f.endsWith('.jpg'));
    expect(originalFiles).toHaveLength(11);
  });

  it('provides 3 valid illustrative specification PDFs matching residence URLs', () => {
    expect(RESIDENCES).toHaveLength(3);
    for (const villa of RESIDENCES) {
      const pdfDiskPath = path.join(PUBLIC_DIR, villa.specPdfUrl.replace(/^\/+/, ''));
      expect(fs.existsSync(pdfDiskPath)).toBe(true);
      const buf = fs.readFileSync(pdfDiskPath);
      expect(buf.subarray(0, 5).toString('ascii')).toBe('%PDF-');
      expect(buf.length).toBeGreaterThan(20_000);
    }
  });
});
