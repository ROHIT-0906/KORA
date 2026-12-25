# AGENTS.md — KORA ALIBAUG

Authoritative art-direction, motion-architecture, engineering, design-system, content-integrity, and verification rules for the **KORA ALIBAUG** editorial luxury real-estate launch website (`c:\Users\rohit\Downloads\LuxueyEstate`).

---

## 1. Project Identity

- **Project Name:** `KORA ALIBAUG`
- **Header Monogram:** `KORA`
- **Developer Identity:** `By Kora Landcraft`
- **Concept:** `12 Private Tropical-Modernist Courtyard Villas` spread across `4.5 Acres`
- **Location:** `Sasawane, Alibaug`
- **Location Stamps:** `18 Minutes from Mandwa Ro-Ro Jetty` · `60 Minutes from South Mumbai`
- **Trust Micro-Footer:** `MahaRERA Reg: P520000XXXXX (Concept Demo)` · `Possession: Q4 2027` · `By Private Invitation`

---

## 2. Art Direction & Editorial Visual System

**Core Principle:** Restraint beats gimmicks. Kora Alibaug must read and feel like an internationally art-directed boutique architecture studio monograph, bespoke hospitality launch, and private estate dossier—never a conventional real-estate template, property directory, SaaS landing page, or generic AI website.

**Sectional Composition Diversity:** Do **not** stack six structurally uniform blocks. Every section must establish its own distinct visual composition (full-bleed cinema opening, sticky split with open breathing gutter and ScrollTrigger-synced captions, interactive residence dossier, asymmetric gallery spread, dramatic `#141514` atmospheric pause, confidential dossier folio) while preserving one cohesive typographic, tonal, and hairline visual language.

### Exact Color Tokens

| Token | Hex | Semantic Name | Permitted Usage |
| :--- | :--- | :--- | :--- |
| `--color-canvas` | `#F4F1EA` | Warm Travertine | Primary page canvas and light surfaces |
| `--color-surface-contrast` | `#141514` | Deep Basalt | Section 5 (Connectivity & Access) dramatic atmospheric contrast and dark footer |
| `--color-ink-primary` | `#1A1B1A` | Obsidian | Primary headlines and body copy on `#F4F1EA` |
| `--color-ink-muted` | `#6B665E` | Warm Taupe | Secondary captions, eyebrows, metadata on `#F4F1EA` |
| `--color-accent` | `#9A7B56` | Burnished Bronze | Restrained active tab indicators, focus rings, fine rules, and dark-surface accents (never use for tiny text on `#F4F1EA` due to contrast limits) |
| `--color-border` | `#D8D2C7` | Travertine Hairline | `1px` architectural dividers, specification ledger lines, bottom-border-only form inputs |

### Typography & Optical Alignment Contract

- **Display Serif:** `Cormorant Garamond`
  - **Weights allowed:** `300` (Light) and `400` (Regular) **only**.
  - **Strictly forbidden:** Bold (`500`, `600`, `700`+) display serif typography.
  - **Scale:** `clamp(2.8rem, 6.5vw, 6rem)` for primary display headings; `letter-spacing: -0.03em`; tight architectural leading (`1.0`–`1.08`).
- **Body & UI Sans:** `Plus Jakarta Sans` (`400`, `500`)
  - **Body scale:** `15px`–`16px` (`0.9375rem`–`1rem`), `line-height: 1.7`, editorial measure capped around `44ch`–`62ch`.
- **Specification & Technical Labels:** `JetBrains Mono` (`400`)
  - **Scale:** `11px` (`0.6875rem`), `text-transform: uppercase`, `letter-spacing: 0.18em`.
- **Optical & Spatial Rules:** Align display ascenders cleanly against vertical gutters; use wide deliberate whitespace as an active architectural material; never place headlines inside boxed white cards over photography.

### Aesthetic Prohibitions (Zero Tolerance)

- No neon colors or high-saturation gradients.
- No glassmorphism (`backdrop-blur` translucent cards or frosted SaaS headers).
- No glowing or custom trailing cursors (and zero custom cursors on touch devices).
- No excessive rounded cards (`rounded-xl`, `rounded-2xl`, `rounded-full` feature cards) or SaaS pricing boxes. Use sharp `0px` architectural framing.
- No heavy drop shadows (`shadow-lg`, `shadow-xl`, `shadow-2xl`).
- No generic icon-in-circle feature lists or repetitive uniform card grids.
- No bouncing, glowing, or decorative attention-seeking animations.

---

## 3. Dependency Strategy & Technology Stack

**Dependency Inspection Policy:** Before installing any package, always inspect `package.json`, verify existing packages, identify actual missing dependencies, consult official documentation, and avoid duplicate runtime systems.

### Approved Core Dependencies

- **Frontend:** React + Vite (JavaScript ES Modules)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`) with `@theme` CSS custom properties in `src/index.css`
- **Primary Scroll & Timeline Engine:** `gsap` (`ScrollTrigger`) + `@gsap/react` (`useGSAP`) — **owns complex cinematic timelines and scroll-controlled animations**
- **Smooth Scrolling:** `lenis` — **synchronized exclusively with GSAP ticker (`autoRaf: false`)**
- **Component State Motion Engine:** `motion` (`import { motion, AnimatePresence, MotionConfig } from "motion/react"`) — **owns React component state transitions, tabs, mobile nav drawer, and UI micro-interactions**
- **Icons:** `lucide-react` (thin stroke `1.25`–`1.5`, used sparingly for directional/download affordances)
- **Static Content:** Centralized JavaScript modules under `src/data/` (`brand.js`, `residences.js`, `locations.js`, `materiality.js`)
- **Form & Persistence:** Controlled React inputs with pure validation utilities; **no database or backend**
- **Environment Config:** `import.meta.env.VITE_WHATSAPP_NUMBER` loaded from `.env.local` (Git-ignored); `.env.example` holds placeholder only
- **PDFs:** Static illustrative specification PDFs in `public/documents/`

### Creative Component Library & Specialized Tool Policy

- **React Bits (`reactbits.dev`), Motion Primitives (`motion-primitives.com`), Magic UI (`magicui.design`):**
  - Use strictly as **selective pattern references** (e.g., line-masked split text, `TransitionPanel`-style residence tab transitions, understated directional CTA styling).
  - Rebuild adapted patterns locally inside `src/components/` and `src/motion/` using KORA's exact `#F4F1EA` / `#141514` / `#9A7B56` design tokens and `0px` corners—**never** install bloated third-party component packages or import neon/glow/SaaS dashboard effects.
- **Explicitly Excluded by Default (Do Not Install Without Verified Unmet Requirement):**
  - **Rive (`@rive-app/react-canvas`):** Do not install without an authored lightweight `.riv` asset and static fallback; keep typographic/SVG wordmark clean instead of generic logo animation.
  - **Anime.js (`animejs`):** Do not install — GSAP handles complex timelines and SVG/hairline rules.
  - **React Spring (`@react-spring/web`):** Do not install — Motion handles React state and spring transitions.
  - **Auto Animate (`@formkit/auto-animate`):** Do not install — Motion `AnimatePresence` handles component mount/unmount transitions cleanly.

---

## 4. Motion Architecture & Strict Ownership Separation

### Ownership Contract (Zero Overlap)

- **Never** use GSAP and Motion to animate the same DOM element or CSS property simultaneously.
- **GSAP + ScrollTrigger owns:**
  1. **Cinematic Hero Entrance Timeline:** `1.4s` image scale-down (`1.08 -> 1.0`, `cubic-bezier(0.16, 1, 0.3, 1)`), overflow-hidden line-masked serif headline, `KORA` wordmark fade, subtle nav entrance, and `Private Viewing` CTA appearing last (no long loading screen).
  2. **Editorial Line-by-Line Serif Reveals:** Subtle upward translation and opacity on selected major `Cormorant Garamond` headlines/statements (never animate every ordinary body paragraph).
  3. **Image Curtain Reveals:** `clip-path: inset(12% 0% 0% 0%) -> inset(0%)` paired with subtle inner image scale; avoid heavy clipping on small mobile screens via `gsap.matchMedia()`.
  4. **Sticky Architectural Storytelling:** Natural sticky left section number/title/copy paired with right-side architectural photographs entering on scroll and active image captions synced via `ScrollTrigger` (never hijack or trap whole-page scroll).
  5. **Gallery & Section Transitions:** Asymmetric gallery entrance choreography and gradual atmospheric transition into `#141514` Deep Basalt Section 5 with staggered distance annotations and hairline dividers.
- **Motion (`motion/react`) owns:**
  1. **Interactive Residence Showcase:** `AnimatePresence mode="wait"` photo/heading/spec/price/availability cross-transitions + sliding `#9A7B56` `layoutId` active tab underline.
  2. **Mobile Navigation Drawer:** Clean entrance/exit transitions (`AnimatePresence`).
  3. **Dossier & Form Feedback States:** Subtle confirmation/notice appearance without animating input values or delaying interaction.
  4. **Restrained Micro-Interactions:** Subtle button hover feedback and interactive interface states.

### Official Lenis + GSAP Integration Rules

- Run **exactly one** animation frame loop: instantiate `new Lenis({ autoRaf: false })`, register `lenis.on('scroll', ScrollTrigger.update)`, drive `lenis.raf(time * 1000)` via `gsap.ticker.add(...)`, and set `gsap.ticker.lagSmoothing(0)`.
- Clean up `gsap.ticker.remove(...)`, `lenis.destroy()`, and `ScrollTrigger` instances on unmount.
- Use shared reusable helpers in `src/motion/` + `@gsap/react` (`useGSAP` + `{ scope }`) and `gsap.matchMedia()`—never write inconsistent ad-hoc timelines across components.
- Preserve native anchor scrolling via `lenis.scrollTo(...)`, preserve `position: sticky`, never interfere with `<input>`/`<select>` interactions, and bypass Lenis wheel smoothing under `prefers-reduced-motion: reduce`.

### Performance & Reduced-Motion Limits

- Animate primarily `transform`, `opacity`, and selective `clip-path`; avoid layout properties (`width`, `height`, `top`, `left`) and excessive `will-change`.
- Wrap root in `<MotionConfig reducedMotion="user">` and provide non-animated fallback states inside `gsap.matchMedia().add('(prefers-reduced-motion: reduce)', ...)`.
- Zero WebGL, zero 3D blobs, zero excessive parallax, zero bouncing animations.
- Zero layout shift (`CLS = 0`): explicit aspect-ratio frames on all media and `font-display: swap`.

---

## 5. Component & Architecture Rules

1. **Modular Directory Structure:**
   ```text
   src/
     motion/       # Reusable GSAP timelines, ScrollTrigger helpers & shared easing tokens
     components/   # Reusable primitives (Navbar, Footer, LineMaskHeading, CurtainImage, SectionEyebrow, ResidencePanel)
     sections/     # Exactly 6 section modules (HeroSection, PhilosophySection, ResidencesSection, MaterialitySection, ConnectivitySection, ViewingFormSection)
     data/         # Authoritative static JS content (brand.js, residences.js, locations.js, materiality.js)
     hooks/        # Custom hooks (useSmoothScroll, usePrefersReducedMotion)
     utils/        # Pure helpers (inquiry.js, scrollToSection.js)
   public/
     images/       # Optimized WebP architectural photographs + IMAGE_SOURCES.md
     documents/    # Illustrative conceptual specification PDFs
   ```
2. **Thin `App.jsx`:** `App.jsx` initializes `<MotionConfig reducedMotion="user">` + `useSmoothScroll()`, renders `Navbar`, `<main>` (6 sections), and `Footer`, and holds shared cross-section inquiry prefill state (`Section 3 -> Section 6`), never duplicating copy or animation logic.
3. **Single Source of Truth:** All copy, metrics, residence tabs, location rows, captions, and legal disclosures live in `src/data/`. Components never inline duplicate specifications.
4. **Shared Residence Showcase Component:** All three typologies (*The Banyan Villa*, *The Monsoon Pavilion*, *The Grove Residence*) render through the **exact same `<ResidencePanel />` component** driven by `src/data/residences.js`.
5. **No Unused Abstractions:** Avoid Redux, Zustand, or heavyweight form libraries when controlled React state + pure validation helpers suffice.

---

## 6. Photography & Asset Handling Rules

1. **Authentic Architectural Sourcing Only:** All photography must come from **Unsplash** or **Pexels** matching the six brief query themes. Never use AI-generated renders, 3D architectural CGI, watermarked stock, or generic office photography.
2. **Unique Photographic Placements (No Reuse):** Source **11 unique photographs** (exceeding the 9-image minimum) covering every distinct visual slot: Hero, 2 Philosophy split plates, 3 Residence tabs, 4 Materiality plates, and 1 Location twilight plate. Never reuse the same image across tabs, gallery plates, or sections.
3. **Tonal Cohesion & Optimization:** Convert all photos to `.webp` in `public/images/`, targeting **under 180 KB per file** while maintaining warm natural daylight/twilight cohesion (travertine tones, timber, tropical greenery; zero heavy filters).
4. **Provenance Log:** Maintain `public/images/IMAGE_SOURCES.md` recording local filename, original Unsplash/Pexels URL, photographer name, platform, license, and download date.
5. **Honest Representation & Loading:** Never represent stock references as built Kora Alibaug buildings; author neutral conceptual `alt` text. Hero uses `loading="eager"` + `fetchPriority="high"`; below-fold photography uses `loading="lazy"` + `decoding="async"` inside fixed aspect-ratio frames.
6. **Illustrative PDFs:** Static PDFs in `public/documents/` must be explicitly labelled as **illustrative specification documents**—never invent architectural floor plan CAD drawings or room measurements.

---

## 7. Accessibility Requirements

- **Landmarks & Headings:** Semantic `<header>`, `<nav>`, `<main>`, `<section aria-labelledby="...">`, `<footer>`; single `<h1>` in Hero; sequential `<h2>` / `<h3>` structure.
- **Keyboard & ARIA Tabs:** Section 3 implements full WAI-ARIA Tabs (`role="tablist"`, `role="tab"`, `aria-selected`, `aria-controls`, `role="tabpanel"`, `ArrowLeft`, `ArrowRight`, `Home`, `End`).
- **Contrast Verification:** Enforce WCAG AA contrast (`>= 4.5:1` body/labels, `>= 3:1` large display/UI). Keep `#9A7B56` restricted to hairlines, active tab rules, focus rings, and dark-surface accents; render small text in `#1A1B1A` or `#6B665E` on `#F4F1EA`, and `#F4F1EA` / `#B8B2A8` on `#141514`.
- **Forms & Focus:** Visible `<label htmlFor>` on all 5 dossier fields, clear inline validation (`aria-invalid`, `aria-describedby`), obvious `:focus-visible` indicator (`outline: 2px solid #9A7B56; outline-offset: 3px`), and zero animation delays on form typing or residence switching.
- **Mobile & Touch Ergonomics:** Minimum `44×44px` hit targets; intentional mobile editorial proportions; zero horizontal overflow across `360px`, `390px`, `768px`, `1024px`, `1280px`, and `1440px`.

---

## 8. Legal & Demonstration Content Restrictions

This project is strictly a **fictional luxury real-estate portfolio demonstration**.

- **Illustrative-Only Data:** `4.5 Acres`, `12 Villas`, `72%` green cover, plot/built-up areas, indicative prices (`₹7.4 Cr`, `₹9.8 Cr`, `₹12.5 Cr onwards`), unit availability (`5`, `4`, `3`), possession (`Q4 2027`), travel times (`12`, `18`, `22`, `60 Mins`), and `MahaRERA Reg: P520000XXXXX (Concept Demo)`.
- **Mandatory Visible Disclosure:**
  > *"Kora Alibaug is a fictional luxury real-estate portfolio demonstration. Property details, prices, availability, travel times and registration references are illustrative and not an offer for sale."*
- **Strict Prohibitions:** Never present `P520000XXXXX` as a genuine MahaRERA registration; never fabricate property ownership, approvals, real floor plans, possession guarantees, live inventory claims, or customer testimonials; never hardcode personal or corporate phone numbers.
- **WhatsApp Inquiry Behavior:**
  - Read `import.meta.env.VITE_WHATSAPP_NUMBER`.
  - Include visitor-entered mobile number inside the `encodeURIComponent()` message string.
  - Missing/empty/placeholder env value keeps client validation functional and renders a clear non-blocking configuration notice without opening an invalid `wa.me` link.
  - Valid configuration opens `https://wa.me/<digits>?text=<encoded>` in a new tab (`noopener,noreferrer`) without auto-sending.

---

## 9. Staged Browser Inspection & Testing Requirements

**Staged Execution Mandate:** Implement strictly in the 6 approved stages—never build all sections or effects at once. **After every implementation stage:**

1. Run local dev server and inspect the actual rendered output in a headless browser.
2. Capture **desktop (`1440px`)** and **mobile (`390px`)** screenshots and verify animations, scroll behavior, typography, framing, and layout visually.
3. Verify zero GSAP ScrollTrigger leaks, single RAF loop synchronization, and clean `prefers-reduced-motion` fallbacks.
4. Correct any visual or functional issues before advancing.
5. Run `npm run lint` and `npm run build` cleanly.
6. Never deploy or commit automatically.

**Final Release Acceptance Gates:**
- Automated Vitest checks pass (data completeness `5+4+3 = 12` units, unique image paths, inquiry validation, exact WhatsApp encoding, unconfigured env notice, residence tab interaction).
- Zero console errors, zero 404 assets, all WebP images `< 180 KB`, all 3 PDFs returning `HTTP 200`.
- Zero horizontal overflow across `1440px`, `1280px`, `1024px`, `768px`, `390px`, and `360px`, plus verified `prefers-reduced-motion` behavior.
