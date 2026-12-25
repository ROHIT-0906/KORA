# KORA ALIBAUG — Implementation Plan

> **Status:** Revised with GSAP + ScrollTrigger + Lenis + Motion Dual-Engine Architecture & Creative Component Strategy (Awaiting Approval before Stage 1)  
> **Workspace:** `c:\Users\rohit\Downloads\LuxueyEstate`  
> **Authoritative Source:** Complete KORA ALIBAUG Project Brief + Art Direction + Motion System Specification

---

## 1. Workspace Inspection & Dependency Strategy

A read-only inspection of `c:\Users\rohit\Downloads\LuxueyEstate` and local system runtimes established:

- **Workspace State:** Greenfield directory (currently contains only `AGENTS.md` and `implementation_plan.md`; `package.json`, `src/`, `public/`, and `.git/` do not exist yet).
- **Available System Tools:**
  - `node` `v20.19.6`
  - `npm` `10.8.2`
  - `git` `2.45.2.windows.1`
  - `Python` `3.14.2` with **`Pillow` (`PIL`)** and **`reportlab`** verified installed.
- **Not Installed Globally:** `pnpm`, ImageMagick (`magick`), `ffmpeg`, and `cwebp`.

### Dependency Decisions (Inspect Before Installing)

Every runtime dependency must have a distinct, non-overlapping purpose:

| Package | Purpose & Ownership | Justification |
| :--- | :--- | :--- |
| `react`, `react-dom` | UI Runtime | Core component tree |
| `vite`, `@vitejs/plugin-react` | Bundler & Dev Server | ES modules + `import.meta.env.VITE_*` |
| `tailwindcss`, `@tailwindcss/vite` | CSS-first Styling (v4) | `@theme` tokens (`#F4F1EA`, `#141514`, `#1A1B1A`, `#6B665E`, `#9A7B56`, `#D8D2C7`) |
| `gsap`, `@gsap/react` | **Scroll & Cinematic Timelines** | `gsap` + `ScrollTrigger` + `useGSAP` (`gsap.context()` & `gsap.matchMedia()` cleanup) |
| `lenis` | **Smooth Scrolling** | Single RAF loop driven inside `gsap.ticker` with `autoRaf: false` |
| `motion` | **React State Transitions** | `motion/react` (`AnimatePresence`, `MotionConfig`, `layoutId`) for tabs, drawers, and UI states |
| `lucide-react` | Minimal UI Icons | Thin `1.25`–`1.5` stroke directional/download glyphs only |
| `eslint`, `@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh` (dev) | Static Linting | Supports `npm run lint` after every stage |
| `vitest`, `@testing-library/react`, `jsdom` (dev) | Automated Testing | Validates data integrity, tab ARIA switching, and WhatsApp URL generation |

### Creative Library & Specialized Tool Policy

- **React Bits (`reactbits.dev`), Motion Primitives (`motion-primitives.com`), Magic UI (`magicui.design`):**
  - Used selectively as **architectural pattern references** (line-masked `SplitText` typography reveal patterns, `TransitionPanel`-style tab content transitions, restrained hairline link interactions).
  - Authored locally inside `src/components/` and `src/motion/` rebuilt strictly with KORA's exact `#F4F1EA` / `#141514` / `#9A7B56` palette and `0px` architectural framing—avoiding heavy third-party component dependencies, glowing cards, neon borders, or SaaS widgets.
- **Explicitly Not Installed by Default:**
  - **Rive (`@rive-app/react-canvas`):** Omitted unless an authored `.riv` architectural locator/monogram asset is later created; avoids adding unnecessary runtime weight for a typographic wordmark.
  - **Anime.js (`animejs`), React Spring (`@react-spring/web`), Auto Animate (`@formkit/auto-animate`):** Omitted completely to eliminate overlapping animation runtimes (`GSAP` + `Motion` cleanly cover all requirements).

---

## 2. Project Setup & Root Configuration

- **`.gitignore`:** Ignores `node_modules/`, `dist/`, `.env`, `.env.local`, `.env.*.local`, temporary screenshot/test outputs.
- **`.env.example`:** Committed placeholder only:
  ```env
  # Optional E.164 WhatsApp destination digits without "+" or spaces (e.g., 9198XXXXXXXX)
  VITE_WHATSAPP_NUMBER=
  ```
- **`index.html`:** Preconnects Google Fonts (`Cormorant Garamond:wght@300;400`, `Plus Jakarta Sans:wght@400;500`, `JetBrains Mono:wght@400`) with `display=swap`, sets title (`KORA ALIBAUG — Twelve Coastal Sanctuaries`), and warm travertine `#F4F1EA` background pre-paint class.
- **`src/index.css`:** `@import "tailwindcss";`, `@theme` color & font tokens, `Cormorant Garamond` light/regular enforcement (`300`/`400`), `11px` mono label tracking (`0.18em`), `:focus-visible` ring (`2px solid #9A7B56`), and `prefers-reduced-motion` CSS fallbacks.

---

## 3. Component & Motion Architecture

### Directory Layout

```text
c:\Users\rohit\Downloads\LuxueyEstate\
├── AGENTS.md
├── implementation_plan.md
├── .env.example
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── vite.config.js
├── scripts/
│   ├── optimize_images.py          # Converts sourced photos -> WebP (< 180 KB) via Pillow
│   └── generate_spec_pdfs.mjs      # Generates 3 illustrative specification PDFs (Chromium A4 + KORA fonts)
├── public/
│   ├── documents/
│   │   ├── kora-banyan-villa-illustrative-specs.pdf
│   │   ├── kora-monsoon-pavilion-illustrative-specs.pdf
│   │   └── kora-grove-residence-illustrative-specs.pdf
│   └── images/
│       ├── IMAGE_SOURCES.md        # Complete Unsplash/Pexels attribution ledger
│       └── *.webp                  # 11 unique WebP images (< 180 KB each)
└── src/
    ├── main.jsx
    ├── App.jsx                     # Thin composition shell: MotionConfig + useSmoothScroll + inquiry prefill state
    ├── index.css                   # Tailwind v4 @theme tokens & typography rules
    ├── motion/
    │   ├── tokens.js               # Shared architectural easings ([0.16, 1, 0.3, 1] / power3.out) & durations
    │   └── gsapAnimations.js       # Reusable GSAP/ScrollTrigger builders (line masks, image curtains, sticky captions, atmospheric transition)
    ├── data/
    │   ├── brand.js                # Project identity, nav links, hero copy, philosophy copy & metrics, legal disclosures
    │   ├── residences.js           # Banyan, Monsoon Pavilion, Grove specs, PDF URLs, unique image paths
    │   ├── materiality.js          # Asymmetric gallery plates (captions 01–04, aspect ratios, unique images)
    │   └── locations.js            # Sasawane stamps, 4 connectivity rows, twilight plate
    ├── hooks/
    │   ├── useSmoothScroll.js      # Official Lenis (autoRaf: false) + gsap.ticker + ScrollTrigger.update integration
    │   └── usePrefersReducedMotion.js
    ├── utils/
    │   ├── inquiry.js              # Form validation, encodeURIComponent() template builder, VITE_WHATSAPP_NUMBER parser
    │   └── scrollToSection.js      # Lenis-aware smooth navigation preserving native anchors
    ├── components/
    │   ├── Navbar.jsx              # Transparent-over-hero to travertine header + Motion mobile overlay drawer
    │   ├── Footer.jsx              # Deep Basalt trust micro-footer + mandatory legal concept disclosure
    │   ├── SplitHeadline.jsx       # React-Bits-inspired overflow-hidden masked serif lines (driven by GSAP)
    │   ├── CurtainPlate.jsx        # Architectural clip-path curtain reveal + inner image scale frame
    │   ├── SectionEyebrow.jsx      # 11px JetBrains Mono 0.18em uppercase index label
    │   └── ResidencePanel.jsx      # Motion-Primitives-style TransitionPanel + shared residence dossier view
    └── sections/
        ├── HeroSection.jsx         # Composition 1: 100svh cinematic hero timeline (GSAP)
        ├── PhilosophySection.jsx   # Composition 2: Sticky left narrative + ScrollTrigger synced captions + 4-col ledger
        ├── ResidencesSection.jsx   # Composition 3: Interactive property dossier tabs (Motion AnimatePresence)
        ├── MaterialitySection.jsx  # Composition 4: Asymmetric 4:5 + 16:9 gallery choreography (GSAP)
        ├── ConnectivitySection.jsx # Composition 5: #141514 Deep Basalt atmospheric reveal (GSAP)
        └── ViewingFormSection.jsx  # Composition 6: Confidential bottom-border dossier folio (Motion state feedback)
```

### Architecture & Dual-Engine Ownership Map

```mermaid
flowchart TD
    Ticker["Single RAF Loop: gsap.ticker + lagSmoothing(0)"] --> Lenis["Lenis (autoRaf: false) -> ScrollTrigger.update()"]
    Lenis --> GSAP["GSAP + ScrollTrigger (useGSAP + matchMedia)"]
    GSAP --> G1["Hero Entrance Timeline (Ken Burns + Wordmark + Nav + Masked H1 + CTA Last)"]
    GSAP --> G2["Section 2 Sticky Storytelling + Active Image Caption Sync"]
    GSAP --> G3["Sections 2/4/5 Clip-Path Image Curtains & Gallery Choreography"]
    GSAP --> G4["Section 5 Atmospheric Transition (#141514) + Staggered Distance Ledger"]
    Motion["Motion for React (MotionConfig + AnimatePresence)"] --> M1["Section 3 Residence Tab Transitions + layoutId Bronze Underline"]
    Motion --> M2["Navbar Mobile Overlay Drawer"]
    Motion --> M3["Section 6 Dossier Confirmation / Notice Feedback + Button Micro-Interactions"]
    Data["src/data/*"] --> GSAP
    Data --> Motion
```

**Strict Non-Overlap Rule:** GSAP exclusively animates scroll-driven and initial hero-timeline DOM nodes (`Hero`, `Philosophy`, `Materiality`, `Connectivity`). Motion (`motion/react`) exclusively animates React-stateful UI transitions (`Residences` tabs/panels, `Navbar` mobile drawer, `ViewingForm` status feedback, and micro-interactive button wrappers). No DOM element is controlled by both engines simultaneously.

---

## 4. Six-Section Page Architecture

> **Chapter Numbering Alignment (Documented Assumption):** Because the brief explicitly numbers Section 2 `01 — THE ESTATE` and Section 5 `03 — LOCATION & ACCESS`, Section 3 uses `02 — THE RESIDENCES`, Section 4 uses the unnumbered architectural eyebrow `MATERIALITY & SPACES` (avoiding collision with gallery plate prefixes `01 /`–`04 /`), and Section 6 uses `PRIVATE VIEWING & DOSSIER`.

### Minimal Header (`Navbar.jsx`)
- Transparent over hero (`#F4F1EA` ink, zero background box) transitioning to solid `#F4F1EA` with `1px solid #D8D2C7` bottom border on scroll (no `backdrop-blur` glassmorphism).
- **Desktop:** Left `KORA` wordmark (`Cormorant Garamond`), center `Philosophy`, `Residences`, `Location` with animated hairline hover underline, right `Private Viewing` understated button.
- **Mobile (`< 768px`):** Minimal `44×44px` menu toggle animating an editorial full-screen `#F4F1EA` drawer via Motion `AnimatePresence`.

### Section 1 — Full-Bleed Cinematic Hero (`HeroSection.jsx`, `100svh`)
- **GSAP Timeline Sequence (`~1.6s` total, zero blocking preloader):**
  1. Hero photograph (`hero-villa-pool.webp`) begins scaling cleanly from `1.08` → `1.0` over `1.4s` (`cubic-bezier(0.16, 1, 0.3, 1)`).
  2. `KORA` wordmark & centered nav links fade subtly into place.
  3. Location stamp (`Sasawane, Alibaug · 18 Minutes from Mandwa Ro-Ro Jetty`) enters above headline.
  4. `Cormorant Garamond` `<h1>` (`clamp(2.8rem, 6.5vw, 6rem)`, `300`, `-0.03em`) reveals line by line through `overflow-hidden` masks:
     - `Twelve Coastal Sanctuaries.`
     - `Carved in Stone & Teak.`
  5. Sub-caption enters softly; `Request Private Dossier (WhatsApp)` & `Explore Residences` CTAs appear last alongside a discreet bottom-right vertical scroll stem.
- Restraint: Restrained directional dark gradient scrim only behind bottom-left text and top nav edge; zero statistic clutter or white cards over photography.

### Section 2 — Editorial Sticky Storytelling (`PhilosophySection.jsx`, `#philosophy`)
- **Sticky Architectural Narrative (`lg:grid-cols-12`):**
  - **Left Column (`lg:col-span-5`, natural `lg:sticky lg:top-28 self-start`):**
    - Eyebrow `01 — THE ESTATE` + `By Kora Landcraft`
    - Architectural lead (`12 Private Tropical-Modernist Courtyard Villas` in `Cormorant Garamond` `300`)
    - Editorial body copy verbatim from brief (`"Most weekend developments stack concrete onto crowded plots..."`)
    - **ScrollTrigger Active Plate Indicator:** Dynamic architectural annotation caption synced via `ScrollTrigger` reflecting whichever right-column plate (`01 / Courtyard & Basalt Pool` vs `02 / Lime-Plaster & Burma Teak Verandahs`) is currently in view—natural sticky flow without locking whole-page scroll.
  - **Right Column (`lg:col-start-7 lg:col-span-6`, 1-col open whitespace gutter):**
    - Plate A (`estate-courtyard.webp`, `aspect-[4/5]`) + Plate B (`estate-verandah.webp`, `aspect-[16/10]`) entering via GSAP `clip-path: inset(12% 0% 0% 0%) -> inset(0%)` curtain + inner scale (`1.06 -> 1.0`).
- **Four-Column Hairline Specification Strip:** `12` (`Exclusive Villas`), `72%` (`Open Green Cover`), `18 Mins` (`From Mandwa Jetty`), `9,500+ sq. ft.` (`Average Plot Area`) framed by `1px solid #D8D2C7` architectural hairlines.

### Section 3 — Interactive Residence Showcase (`ResidencesSection.jsx`, `#residences`)
- **WAI-ARIA `tablist` + Motion `AnimatePresence mode="wait"`:**
  - Tabs: `The Banyan Villa` (`4 BHK`), `The Monsoon Pavilion` (`5 BHK`), `The Grove Residence` (`5 BHK Signature`) with sliding `#9A7B56` `layoutId` bronze underline.
  - Shared `<ResidencePanel />` driven solely by `src/data/residences.js`: large `16:10` residence photograph (`~60%` desktop width), configuration, plot/built-up area, architectural highlights, indicative price, illustrative availability (`5`, `4`, `3` Units), `Download Floor Plan & Specs (PDF)` (illustrative spec dossier), and `Enquire About This Residence` (pre-selecting typology in Section 6).

### Section 4 — Architectural Gallery (`MaterialitySection.jsx`, `#materiality`)
- **Asymmetric Magazine Layout + GSAP Scroll Choreography:**
  - Sticky left chapter summary (`MATERIALITY & SPACES`) + staggered 2-column right gallery alternating tall `4:5` and panoramic `16:9` frames (`01 / 42 ft Hand-Cut Basalt Lap Pool`, `02 / Breathable Lime Plaster & Reclaimed Burma Teak`, `03 / Deep Monsoon Verandahs Built for Cross-Ventilation`, `04 / Private Botanical Arrival Court`).
  - Controlled GSAP clip-path curtain reveals (softened/bypassed on narrow mobile viewports via `gsap.matchMedia()`) + restrained CSS image zoom (`scale(1.035)`) on hover.

### Section 5 — Atmospheric Location Transition (`ConnectivitySection.jsx`, `#location`)
- **Gradual Atmospheric Transition into `#141514` Deep Basalt:**
  - ScrollTrigger-driven background blend/entrance transitioning seamlessly into `#141514`, pairing `03 — LOCATION & ACCESS`, oversized masked `Cormorant Garamond` headline (`"Sixty Minutes From South Mumbai. A World Removed."`), twilight architecture plate (`location-twilight.webp`), and 4 staggered hairline connectivity rows (`12 Mins`, `18 Mins`, `22 Mins`, `60 Mins`).

### Section 6 — Confidential Dossier Form (`ViewingFormSection.jsx`, `#private-viewing`)
- Warm Travertine `#F4F1EA` return, thin bottom-border-only inputs (`Full Name`, `Residence Interest`, `Acquisition Horizon`, `Preferred Next Step`, `Mobile / WhatsApp Number`), immediate responsive residence selection without typing/input animation delays, refined Motion confirmation/configuration notice state, exact `encodeURIComponent()` WhatsApp template, and strict `import.meta.env.VITE_WHATSAPP_NUMBER` guard.

### Understated Footer (`Footer.jsx`)
- Deep Basalt `#141514` close displaying `KORA ALIBAUG`, `By Kora Landcraft`, `Sasawane, Alibaug`, Trust Micro-Footer (`MahaRERA Reg: P520000XXXXX (Concept Demo)` · `Possession: Q4 2027` · `By Private Invitation`), and verbatim legal demonstration disclosure.

---

## 5. Official Lenis + GSAP Integration Pattern

```js
// src/hooks/useSmoothScroll.js (verified official single-RAF pattern)
import { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function useSmoothScroll({ enabled = true, onReady } = {}) {
  useEffect(() => {
    if (!enabled) return undefined;

    const lenis = new Lenis({
      autoRaf: false,
      lerp: 0.085,
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    onReady?.(lenis);

    return () => {
      onReady?.(null);
      gsap.ticker.remove(tick);
      lenis.off('scroll', ScrollTrigger.update);
      lenis.destroy();
    };
  }, [enabled, onReady]);
}
```

- Single `requestAnimationFrame` clock driven by GSAP's ticker (`autoRaf: false`).
- Cleanly disabled when `prefers-reduced-motion: reduce` is active (`enabled = !prefersReducedMotion`).
- Anchor buttons call `lenis.scrollTo(element, { offset: -72, duration: 1.1 })` or native `element.scrollIntoView()` when Lenis is inactive.

---

## 6. Data Structure, Photography & PDF Strategy

- **Data Modules (`src/data/`):** Exact brief copy, pricing, availability (`5 + 4 + 3 = 12`), travel times, and captions in `brand.js`, `residences.js`, `materiality.js`, and `locations.js`—zero inline duplication.
- **Photography (`public/images/*.webp`):** Source **11 unique authentic photographs** from Unsplash & Pexels across the 6 brief search themes (`hero-villa-pool.webp`, `estate-courtyard.webp`, `estate-verandah.webp`, `residence-banyan.webp`, `residence-monsoon.webp`, `residence-grove.webp`, `materiality-01-basalt-pool.webp`, `materiality-02-lime-teak.webp`, `materiality-03-monsoon-verandah.webp`, `materiality-04-arrival-court.webp`, `location-twilight.webp`). Optimize via `scripts/optimize_images.py` (`Pillow`) under **180 KB** each; visually inspect all 11; log every attribution in `public/images/IMAGE_SOURCES.md`.
- **Illustrative Specification PDFs (`public/documents/*.pdf`):** Generate 3 Warm Travertine editorial specification dossiers via `scripts/generate_spec_pdfs.py` (`reportlab`), prominently stamped *"ILLUSTRATIVE SPECIFICATION DOCUMENT ONLY — NO ARCHITECTURAL CONSTRUCTION DRAWINGS SUPPLIED. MahaRERA Reg: P520000XXXXX (Concept Demo)."*

---

## 7. Responsive, Accessibility & Performance Guardrails

- **Six Target Breakpoints:** `1440px`, `1280px`, `1024px`, `768px`, `390px`, `360px` — verified with `gsap.matchMedia()` so sticky columns and heavy clip-path reveals adapt gracefully to mobile (`< 768px`) without trapping scroll or clipping text.
- **Performance:** Only Hero uses `loading="eager"` + `fetchPriority="high"`; all 10 below-fold images use `loading="lazy"` + `decoding="async"` inside fixed aspect-ratio frames (`CLS = 0`); animate GPU-composited `transform`, `opacity`, and selective `clip-path`; avoid excessive `will-change`.
- **Accessibility:** Full WAI-ARIA `tablist`/`tabpanel` keyboard navigation (`ArrowLeft`/`ArrowRight`/`Home`/`End`), WCAG AA contrast (`#1A1B1A` / `#6B665E` for text on `#F4F1EA`; `#9A7B56` for hairlines/focus/active accents), visible `<label htmlFor>` + error bindings, `:focus-visible` indicator, and non-animated fallback states under `prefers-reduced-motion: reduce`.

---

## 8. Stage-by-Stage Implementation Plan (With Mandatory Browser & Screenshot Audits)

Do not implement all effects or sections at once. Each stage completes with local server launch, headless Chromium inspection (`1440px` desktop + `390px` mobile screenshots), visual/functional correction, `npm run lint`, and `npm run build` before moving on:

### STAGE 1A — Project Foundation, Dependencies, Design System, Data Architecture, GSAP & Lenis
- Inspect/verify npm package versions and Node compatibility (`vite@^8.4.6`, `react@^19.3.1`, `@tailwindcss/vite@^4.3.5`, `gsap@^3.15.1`, `@gsap/react@^2.1.2`, `lenis@^1.3.32`, `motion@^15.0.3`, `lucide-react@^1.96.0`, `vitest@^4.1.12`, `jsdom@^26.1.0`, `eslint@^10.17.0`).
- Implement `.gitignore`, `.env.example`, `eslint.config.js`, `vite.config.js`, `index.html` (Google Fonts), `src/index.css` (`@theme` color/type tokens), `src/motion/tokens.js`, `src/motion/gsapAnimations.js`, `src/hooks/useSmoothScroll.js` (single-RAF Lenis `autoRaf: false` + GSAP ticker), `src/hooks/usePrefersReducedMotion.js`, `src/data/*` (`brand.js`, `residences.js`, `materiality.js`, `locations.js`), `src/utils/inquiry.js`, `src/utils/scrollToSection.js`, and foundational Stage 1A verification shell (`Navbar`, `Footer`, architectural foundation anchor scaffold).
- **Stage 1A Gate:** Verify single RAF loop (`autoRaf: false`), Lenis + ScrollTrigger sync, Vitest data/inquiry checks, desktop (`1440px`) & mobile (`390px`) screenshots, `prefers-reduced-motion` behavior, `npm run lint`, and `npm run build`.

### STAGE 1B — Photography Sourcing, WebP Optimization, Attribution & Illustrative PDFs
- Source 11 unique authentic Unsplash/Pexels photographs across the 6 brief search queries, optimize via `scripts/optimize_images.py` (`Pillow`) targeting `< 180 KB` WebP while preserving hero visual quality, inspect visually via `read_file`, and log complete metadata in `public/images/IMAGE_SOURCES.md`.
- Generate 3 static **illustrative residence specification PDFs** via `scripts/generate_spec_pdfs.py` (`reportlab`) in `public/documents/` (never fabricating CAD floor plans).
- **Stage 1B Gate:** Verify image weights/uniqueness, visual quality, provenance completeness, and PDF HTTP 200 delivery.

### STAGE 2 — Hero Entrance & Typography Animation
- Build `SplitHeadline.jsx` and `HeroSection.jsx`: GSAP entrance timeline (1.4s Ken Burns `1.08 -> 1.0`, KORA wordmark & subtle nav entrance, overflow-hidden serif headline line masks, sub-caption, discreet scroll stem, `Private Viewing` CTA last).
- **Stage 2 Gate:** Inspect live Hero entrance timing, typography weight/optical alignment, dark scrim contrast, and `1440px` + `390px` screenshots; correct weaknesses; pass `npm run lint` & `npm run build`.

### STAGE 3 — Editorial Scroll Storytelling & Architectural Image Reveals
- Build `CurtainPlate.jsx`, `SectionEyebrow.jsx`, and `PhilosophySection.jsx`: `ScrollTrigger`-pinned sticky left editorial column (`01 — THE ESTATE` + active plate caption sync), 1-column whitespace gutter, right-side scrolling courtyard/verandah plates (`clip-path: inset(12% 0% 0% 0%) -> inset(0%)` + inner scale), and 4-column hairline specification ledger (`12`, `72%`, `18 Mins`, `9,500+ sq. ft.`).
- **Stage 3 Gate:** Test desktop sticky behavior + mobile responsive fallback (`gsap.matchMedia()`), inspect `1440px` & `390px` screenshots; refine; pass `npm run lint` & `npm run build`.

### STAGE 4 — Interactive Three-Residence Showcase
- Build `ResidencePanel.jsx` (Motion-Primitives-inspired `TransitionPanel` architecture) and `ResidencesSection.jsx`: WAI-ARIA tabs (`01`–`03`), sliding `#9A7B56` `layoutId` active underline, Motion `AnimatePresence mode="wait"` photo/heading/spec/price/availability transitions, illustrative spec PDF links, and Section 3→6 enquiry prefill callback.
- **Stage 4 Gate:** Verify keyboard navigation, zero GSAP/Motion DOM conflict, desktop & mobile screenshots across all 3 tabs; refine; pass `npm run lint` & `npm run build`.

### STAGE 5 — Architectural Gallery & Location Transitions
- Build `MaterialitySection.jsx` (asymmetric `4:5` + `16:9` curated photography spread, GSAP clip curtain choreography, hover scale, understated annotations `01 /`–`04 /`) and `ConnectivitySection.jsx` (gradual atmospheric transition into `#141514` Deep Basalt, masked `"Sixty Minutes From South Mumbai. A World Removed."` headline, twilight plate, staggered distance annotations + thin dividers).
- **Stage 5 Gate:** Inspect scroll choreography, dark/light transition contrast, and `1440px` + `390px` screenshots; refine; pass `npm run lint` & `npm run build`.

### STAGE 6 — Private Viewing Interactions & Final Motion Refinement
- Build `ViewingFormSection.jsx` (bottom-border-only dossier inputs, immediate residence sync, subtle focus/hover states, validation, `encodeURIComponent()` WhatsApp link & unconfigured notice) and wire full `App.jsx` composition.
- **Stage 6 Release Gate:** Inspect full scroll experience across all **6 breakpoints** (`1440`, `1280`, `1024`, `768`, `390`, `360`), verify `prefers-reduced-motion: reduce`, zero horizontal overflow, zero console/network errors, `HTTP 200` on all 3 PDFs, complete Vitest test suite, ESLint, and final production `npm run build`.

---

## 9. Risks, Dependencies & Acceptance Criteria

- **`VITE_WHATSAPP_NUMBER` Unconfigured:** Graceful configuration notice rendered alongside validated dossier preview without breaking or opening an invalid `wa.me` link.
- **Unavailable CAD Floor Plans:** Static `reportlab` specification PDFs explicitly identified as illustrative concept documents.
- **Dual-Library Safety:** Strict ownership split (`GSAP` = scroll/hero timelines; `Motion` = React UI state/tabs/drawer; `Lenis` = `autoRaf: false` driven inside `gsap.ticker`) prevents duplicate RAF loops or competing transforms.
- **Acceptance Target:** Every section must pass visual studio-quality inspection across desktop and mobile before advancing to the next stage, culminating in a clean build, zero lint/test errors, and verified responsive + reduced-motion performance.
