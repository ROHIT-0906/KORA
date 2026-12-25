import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const requireFromRoot = createRequire(path.join(ROOT, 'package.json'));
const { chromium } = requireFromRoot('playwright-core');

const { BRAND, PHILOSOPHY_DATA } = await import(pathToFileURL(path.join(ROOT, 'src/data/brand.js')).href);
const { RESIDENCES } = await import(pathToFileURL(path.join(ROOT, 'src/data/residences.js')).href);
const { LOCATION_DATA } = await import(pathToFileURL(path.join(ROOT, 'src/data/locations.js')).href);

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const DOCS_DIR = path.join(ROOT, 'public', 'documents');
const PREVIEW_DIR = 'C:\\Users\\rohit\\.gemini\\antigravity\\brain\\d12a3eb4-f629-492c-8e0c-32249a890698\\scratch\\pdf-previews';

fs.mkdirSync(DOCS_DIR, { recursive: true });
fs.mkdirSync(PREVIEW_DIR, { recursive: true });

function toBase64PdfJpeg(residenceId) {
  const scratchJpeg = path.join(PREVIEW_DIR, `${residenceId}-embed.jpg`);
  const buf = fs.readFileSync(scratchJpeg);
  return `data:image/jpeg;base64,${buf.toString('base64')}`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function buildDossierHtml(villa) {
  const imgDataUri = toBase64PdfJpeg(villa.id);
  const estateSpecsRows = PHILOSOPHY_DATA.specs
    .map(
      (s) => `
      <div class="stat-cell">
        <div class="stat-value">${escapeHtml(s.value)}</div>
        <div class="mono-label muted">${escapeHtml(s.label)}</div>
      </div>
    `,
    )
    .join('');

  const highlightItems = villa.highlights
    .map(
      (h, idx) => `
      <li class="highlight-row">
        <span class="mono-label bronze">0${idx + 1}</span>
        <span class="highlight-text">${escapeHtml(h)}</span>
      </li>
    `,
    )
    .join('');

  const connectivityRows = LOCATION_DATA.distances
    .map(
      (d) => `
      <div class="conn-row">
        <div class="conn-time">${escapeHtml(d.time)}</div>
        <div class="conn-dest">
          <div class="conn-name">${escapeHtml(d.destination)}</div>
          ${d.detail ? `<div class="conn-detail">${escapeHtml(d.detail)}</div>` : ''}
        </div>
      </div>
    `,
    )
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(BRAND.projectName)} — ${escapeHtml(villa.name)} Illustrative Specifications</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link
    href="https://fonts.googleapis.com/css?family=Cormorant+Garamond:300,400|Plus+Jakarta+Sans:400,500|JetBrains+Mono:400&display=swap"
    rel="stylesheet"
  />
  <style>
    @page {
      size: A4 portrait;
      margin: 0;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #F4F1EA;
      color: #1A1B1A;
      font-family: "Plus Jakarta Sans", sans-serif;
      font-size: 10.5pt;
      line-height: 1.6;
    }
    .page {
      width: 210mm;
      height: 297mm;
      background: #F4F1EA;
      padding: 14mm 16mm 12mm 16mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
      page-break-after: always;
    }
    .page:last-child {
      page-break-after: auto;
    }
    .mono-label {
      font-family: "JetBrains Mono", monospace;
      font-size: 7.5pt;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      font-weight: 400;
    }
    .muted { color: #6B665E; }
    .bronze { color: #9A7B56; }
    .serif-display {
      font-family: "Cormorant Garamond", Georgia, serif;
      font-weight: 300;
      letter-spacing: -0.02em;
      line-height: 1.05;
      margin: 0;
    }
    .top-bar {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      border-bottom: 1px solid #D8D2C7;
      padding-bottom: 4mm;
    }
    .brand-wordmark {
      font-family: "Cormorant Garamond", serif;
      font-weight: 400;
      font-size: 14pt;
      letter-spacing: 0.22em;
    }
    .notice-banner {
      background: #141514;
      color: #F4F1EA;
      padding: 4.2mm 5mm;
      border-left: 2.5px solid #9A7B56;
      margin-top: 5mm;
    }
    .notice-banner .notice-title {
      font-family: "JetBrains Mono", monospace;
      font-size: 7.2pt;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: #9A7B56;
      margin-bottom: 1.5mm;
    }
    .notice-banner p {
      margin: 0;
      font-size: 8.4pt;
      line-height: 1.48;
      color: #F4F1EA;
    }
    .hero-header {
      margin-top: 7mm;
      margin-bottom: 5mm;
    }
    .residence-title {
      font-size: 36pt;
      color: #1A1B1A;
      margin-top: 2.5mm;
    }
    .subtitle-row {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-top: 3mm;
      padding-top: 3mm;
      border-top: 1px solid #D8D2C7;
    }
    .photo-frame {
      margin-top: 3mm;
      width: 100%;
      aspect-ratio: 16 / 10;
      overflow: hidden;
      border: 1px solid #D8D2C7;
    }
    .photo-frame img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .photo-caption {
      margin-top: 2mm;
      font-size: 7.2pt;
      color: #6B665E;
    }
    .estate-copy {
      margin-top: 5mm;
      font-size: 9.6pt;
      line-height: 1.65;
      color: #1A1B1A;
      max-width: 155mm;
    }
    .stat-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      border-top: 1px solid #D8D2C7;
      border-bottom: 1px solid #D8D2C7;
      margin-top: 5mm;
    }
    .stat-cell {
      padding: 3.5mm 3mm;
      border-right: 1px solid #D8D2C7;
    }
    .stat-cell:last-child { border-right: none; }
    .stat-value {
      font-family: "Cormorant Garamond", serif;
      font-weight: 300;
      font-size: 16pt;
      line-height: 1.1;
      margin-bottom: 1.2mm;
    }
    .page-footer {
      border-top: 1px solid #D8D2C7;
      padding-top: 3.5mm;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 7.2pt;
      color: #6B665E;
    }
    .section-heading {
      font-size: 21pt;
      color: #1A1B1A;
      margin-top: 1.5mm;
      margin-bottom: 3.5mm;
    }
    .spec-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      border-top: 1px solid #1A1B1A;
      border-bottom: 1px solid #D8D2C7;
    }
    .spec-item {
      padding: 3.4mm 4mm;
      border-bottom: 1px solid #D8D2C7;
    }
    .spec-item:nth-child(odd) {
      border-right: 1px solid #D8D2C7;
    }
    .spec-item:nth-last-child(-n+2) {
      border-bottom: none;
    }
    .spec-value {
      font-family: "Cormorant Garamond", serif;
      font-weight: 400;
      font-size: 16pt;
      margin-top: 1mm;
      color: #1A1B1A;
    }
    .highlights-list {
      list-style: none;
      margin: 0;
      padding: 0;
      border-top: 1px solid #D8D2C7;
    }
    .highlight-row {
      display: flex;
      align-items: baseline;
      gap: 6mm;
      padding: 2.8mm 0;
      border-bottom: 1px solid #D8D2C7;
    }
    .highlight-text {
      font-size: 9.8pt;
      color: #1A1B1A;
    }
    .dark-panel {
      background: #141514;
      color: #F4F1EA;
      padding: 4.8mm 5.5mm;
      margin-top: 4.5mm;
    }
    .conn-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 3.2mm 8mm;
      margin-top: 3.5mm;
      border-top: 1px solid rgba(216, 210, 199, 0.22);
      padding-top: 3.5mm;
    }
    .conn-row {
      display: flex;
      gap: 4mm;
      align-items: baseline;
    }
    .conn-time {
      font-family: "Cormorant Garamond", serif;
      font-weight: 400;
      font-size: 15.5pt;
      color: #9A7B56;
      min-width: 19mm;
    }
    .conn-name {
      font-size: 9pt;
      color: #F4F1EA;
    }
    .conn-detail {
      font-size: 7.8pt;
      color: #B8B2A8;
      margin-top: 0.5mm;
    }
    .legal-box {
      border-top: 1px solid #9A7B56;
      padding-top: 3.5mm;
      margin-top: 4.5mm;
    }
    .legal-box p {
      margin: 1.2mm 0 0 0;
      font-size: 7.8pt;
      line-height: 1.48;
      color: #6B665E;
    }
    .trust-strip {
      display: flex;
      gap: 5mm;
      flex-wrap: wrap;
      margin-top: 2.5mm;
    }
  </style>
</head>
<body>
  <!-- PAGE 1 -->
  <section class="page" data-page="1">
    <div>
      <header class="top-bar">
        <span class="brand-wordmark">${escapeHtml(BRAND.projectName)}</span>
        <span class="mono-label muted">${escapeHtml(BRAND.developer)} · ${escapeHtml(BRAND.location)}</span>
      </header>

      <div class="notice-banner">
        <div class="notice-title">Illustrative Specification Dossier — Concept Demonstration Only</div>
        <p>
          This document presents illustrative residence specifications only. Architectural floor plans
          and construction drawings are not supplied and are pending release. All information is
          fictional, illustrative, and requires independent verification; not an offer for sale.
        </p>
      </div>

      <div class="hero-header">
        <div class="mono-label bronze">Typology ${escapeHtml(villa.tabIndexLabel)} · ${escapeHtml(villa.configuration)}</div>
        <h1 class="serif-display residence-title">${escapeHtml(villa.name)}</h1>
        <div class="subtitle-row">
          <span class="mono-label muted">${escapeHtml(BRAND.concept)}</span>
          <span class="mono-label muted">${escapeHtml(BRAND.estateSize)}</span>
        </div>
      </div>

      <div class="photo-frame">
        <img src="${imgDataUri}" alt="${escapeHtml(villa.imageAlt)}" />
      </div>
      <div class="mono-label photo-caption">
        Conceptual architectural reference photograph — does not depict existing Kora Alibaug construction.
      </div>

      <p class="estate-copy">${escapeHtml(PHILOSOPHY_DATA.body)}</p>

      <div class="stat-grid">
        ${estateSpecsRows}
      </div>
    </div>

    <footer class="page-footer">
      <span class="mono-label">MahaRERA Reg: P520000XXXXX (Concept Demo)</span>
      <span class="mono-label">Page 01 / 02</span>
    </footer>
  </section>

  <!-- PAGE 2 -->
  <section class="page" data-page="2">
    <div>
      <header class="top-bar">
        <span class="brand-wordmark">${escapeHtml(BRAND.projectName)}</span>
        <span class="mono-label muted">${escapeHtml(villa.name)} · Specification Ledger</span>
      </header>

      <div style="margin-top: 7mm;">
        <div class="mono-label bronze">Illustrative Residence Parameters</div>
        <h2 class="serif-display section-heading">${escapeHtml(villa.name)} — ${escapeHtml(villa.configuration)}</h2>

        <div class="spec-grid">
          <div class="spec-item">
            <div class="mono-label muted">Configuration</div>
            <div class="spec-value">${escapeHtml(villa.configuration)}</div>
          </div>
          <div class="spec-item">
            <div class="mono-label muted">Illustrative Availability</div>
            <div class="spec-value">${escapeHtml(villa.availability)}</div>
          </div>
          <div class="spec-item">
            <div class="mono-label muted">Plot Area (Illustrative)</div>
            <div class="spec-value">${escapeHtml(villa.plotArea)}</div>
          </div>
          <div class="spec-item">
            <div class="mono-label muted">Built-Up Area (Illustrative)</div>
            <div class="spec-value">${escapeHtml(villa.builtUpArea)}</div>
          </div>
          <div class="spec-item">
            <div class="mono-label muted">Indicative Price</div>
            <div class="spec-value">${escapeHtml(villa.indicativePrice)}</div>
          </div>
          <div class="spec-item">
            <div class="mono-label muted">Indicative Possession</div>
            <div class="spec-value">Q4 2027 (Illustrative)</div>
          </div>
        </div>
      </div>

      <div style="margin-top: 7mm;">
        <div class="mono-label muted" style="margin-bottom: 2.5mm;">Architectural Highlights</div>
        <ul class="highlights-list">
          ${highlightItems}
        </ul>
      </div>

      <div class="dark-panel">
        <div class="mono-label" style="color: #B8B2A8;">${escapeHtml(LOCATION_DATA.eyebrow)} · ${escapeHtml(LOCATION_DATA.locationStamp)}</div>
        <div class="conn-grid">
          ${connectivityRows}
        </div>
      </div>

      <div class="legal-box">
        <div class="mono-label bronze">Concept Demonstration &amp; Verification Notice</div>
        <p>${escapeHtml(BRAND.conceptDisclosure)}</p>
        <p>
          No architectural floor plans, structural engineering drawings, statutory approvals,
          title records, or genuine MahaRERA registrations are implied or provided in this
          illustrative dossier. Reference ID P520000XXXXX is strictly a concept-demo placeholder.
        </p>
        <div class="trust-strip">
          ${BRAND.trustMicroFooter.map((t) => `<span class="mono-label muted">${escapeHtml(t)}</span>`).join('')}
        </div>
      </div>
    </div>

    <footer class="page-footer">
      <span class="mono-label">${escapeHtml(BRAND.developer)} · By Private Invitation</span>
      <span class="mono-label">Page 02 / 02</span>
    </footer>
  </section>
</body>
</html>`;
}

const browser = await chromium.launch({
  executablePath: CHROME_PATH,
  headless: true,
  args: ['--no-sandbox', '--disable-gpu'],
});

const summary = [];
try {
  const context = await browser.newContext({ viewport: { width: 794, height: 1123 } });
  const page = await context.newPage();

  for (const villa of RESIDENCES) {
    const html = buildDossierHtml(villa);
    await page.setContent(html, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);

    const check = await page.evaluate(() => {
      const pages = Array.from(document.querySelectorAll('.page'));
      const loadedFonts = Array.from(document.fonts)
        .filter((f) => f.status === 'loaded')
        .map((f) => `${f.family}:${f.weight}`);
      const overflowReport = pages.map((el, i) => ({
        page: i + 1,
        clientHeight: el.clientHeight,
        scrollHeight: el.scrollHeight,
        clipped: el.scrollHeight > el.clientHeight + 1,
      }));
      return { loadedFonts: Array.from(new Set(loadedFonts)), overflowReport };
    });

    if (!check.loadedFonts.some((f) => f.includes('Cormorant Garamond'))) {
      throw new Error(`Required KORA fonts not loaded (got: ${check.loadedFonts.join(', ')})`);
    }
    if (check.overflowReport.some((p) => p.clipped)) {
      throw new Error(`Text overflow detected on ${villa.name}: ${JSON.stringify(check.overflowReport)}`);
    }

    const filename = path.basename(villa.specPdfUrl);
    const outPdf = path.join(DOCS_DIR, filename);

    await page.pdf({
      path: outPdf,
      format: 'A4',
      printBackground: true,
      margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
      preferCSSPageSize: true,
    });

    // Render preview screenshots of both A4 pages for visual inspection
    for (const pNum of [1, 2]) {
      const pageLoc = page.locator(`.page[data-page="${pNum}"]`);
      await pageLoc.screenshot({
        path: path.join(PREVIEW_DIR, `${villa.id}-page-${pNum}.png`),
      });
    }

    const pdfBytes = fs.readFileSync(outPdf);
    const pdfText = pdfBytes.toString('latin1');
    const pageCountMatches = pdfText.match(/\/Type\s*\/Page\b/g) || [];
    const baseFonts = Array.from(new Set(pdfText.match(/\/BaseFont\s*\/[^\s/\]>]+/g) || []));

    summary.push({
      residence: villa.name,
      pdfFile: filename,
      sizeKB: Number((pdfBytes.length / 1024).toFixed(1)),
      pdfPageCount: pageCountMatches.length,
      embeddedBaseFonts: baseFonts,
      loadedWebFonts: check.loadedFonts,
      overflowReport: check.overflowReport,
    });
  }

  console.log(JSON.stringify(summary, null, 2));
} finally {
  await browser.close();
}
