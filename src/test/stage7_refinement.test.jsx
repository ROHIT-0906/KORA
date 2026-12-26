import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import fs from 'node:fs';
import path from 'node:path';
import { CustomCursor } from '../components/CustomCursor.jsx';
import FocusLens from '../components/FocusLens.jsx';
import { HeroSection } from '../sections/HeroSection.jsx';
import { ConnectivitySection } from '../sections/ConnectivitySection.jsx';
import App from '../App.jsx';

if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

function mockMediaQueries(matcher) {
  window.matchMedia = vi.fn().mockImplementation((query) => ({
    matches: matcher(query),
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
  }));
}

describe('KORA ALIBAUG — Refinement: No Scrolling Object, High-Contrast Reticle, FocusLens, Hero Video, Coastal Waves', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('removes the scrolling architectural object and tracking column cleanly from App', () => {
    render(<App />);
    expect(document.querySelector('[data-testid="architectural-maquette"]')).toBeNull();
    expect(document.querySelector('[data-maquette-shelf="true"]')).toBeNull();
    expect(screen.queryByText(/Study Model/i)).toBeNull();
  });

  it('renders a high-contrast dual-tone 44px drafting reticle without text labels', () => {
    mockMediaQueries(
      (q) =>
        q === '(hover: hover) and (pointer: fine)' ||
        q === '(prefers-reduced-motion: no-preference)',
    );

    render(<CustomCursor />);
    const reticle = screen.getByTestId('drafting-reticle');
    const outer = screen.getByTestId('drafting-reticle-outer');
    const inner = screen.getByTestId('drafting-reticle-inner');

    expect(reticle.getAttribute('aria-hidden')).toBe('true');
    expect(reticle.textContent.trim()).toBe('');
    expect(outer.className).toContain('h-[44px]');
    expect(outer.className).toContain('w-[44px]');
    expect(inner.className).toContain('h-[18px]');

    // Verify dual-tone light + dark stroke geometry in SVG
    const markup = outer.innerHTML;
    expect(markup).toContain('#141514');
    expect(markup).toContain('#F4F1EA');
    expect(markup).toContain('stroke-width="2"');
  });

  it('enables React Bits FocusLens (without badge) on desktop fine pointer and falls back cleanly on mobile/reduced motion', () => {
    // Desktop interactive mode
    mockMediaQueries((q) =>
      q.includes('(min-width: 1024px)') &&
      q.includes('(hover: hover)') &&
      q.includes('(prefers-reduced-motion: no-preference)'),
    );

    render(
      <FocusLens
        src="/images/estate-courtyard.webp"
        alt="Courtyard view"
        showBadge={false}
        zoom={1.88}
        diameter={180}
        refraction={0.42}
        dispersion={0.2}
        softness={0.15}
      />,
    );

    const lensHost = screen.getByRole('button', { name: /Courtyard view\. Pin magnifier/i });
    expect(lensHost.getAttribute('data-cursor-focus-lens')).toBe('true');
    expect(document.querySelector('[data-focus-lens-disk="true"]')).toBeTruthy();
    expect(lensHost.textContent.trim()).toBe('');

    cleanup();

    // Mobile / reduced motion fallback omits WebGL & interactive magnifier wrapper
    mockMediaQueries((q) => q === '(prefers-reduced-motion: reduce)');
    render(<FocusLens src="/images/estate-courtyard.webp" alt="Courtyard view" />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(document.querySelector('[data-focus-lens-disk="true"]')).toBeNull();
    expect(screen.getByRole('img', { name: 'Courtyard view' })).toBeTruthy();
  });

  it('renders optimized hero video (<10 MB on disk) with immediate poster image and omits video under reduced motion', () => {
    const videoFile = path.join(process.cwd(), 'public', 'videos', 'hero-coastal-villa.mp4');
    expect(fs.existsSync(videoFile)).toBe(true);
    expect(fs.statSync(videoFile).size).toBeLessThan(10 * 1024 * 1024);

    mockMediaQueries((q) => q !== '(prefers-reduced-motion: reduce)');
    render(<HeroSection />);
    const video = screen.getByTestId('hero-video');
    expect(video.muted).toBe(true);
    expect(video.loop).toBe(true);
    expect(video.autoplay).toBe(true);
    expect(video.getAttribute('poster')).toBe('/images/hero-villa-pool.webp');

    cleanup();
    mockMediaQueries((q) => q === '(prefers-reduced-motion: reduce)');
    render(<HeroSection />);
    expect(screen.queryByTestId('hero-video')).toBeNull();
    expect(screen.getByRole('img').getAttribute('src')).toBe('/images/hero-villa-pool.webp');
  });

  it('mounts Coastal Stone & Teak GradientWaves inside ConnectivitySection across desktop, mobile, and reduced-motion without purple colors', () => {
    // Desktop
    mockMediaQueries((q) => !q.includes('max-width: 767px'));
    render(<ConnectivitySection />);
    const waveLayer = screen.getByTestId('connectivity-waves-layer');
    expect(waveLayer.getAttribute('aria-hidden')).toBe('true');
    expect(waveLayer.className).toContain('pointer-events-none');
    const fallback = screen.getByTestId('gradient-waves-fallback');
    expect(fallback.style.background).not.toContain('255, 159, 252');
    expect(fallback.style.background).not.toContain('82, 39, 255');

    cleanup();

    // Mobile & reduced-motion also mount the coastal wave layer cleanly
    mockMediaQueries((q) => q.includes('max-width: 767px') || q === '(prefers-reduced-motion: reduce)');
    render(<ConnectivitySection />);
    const mobileLayer = screen.getByTestId('connectivity-waves-layer');
    expect(mobileLayer.getAttribute('aria-hidden')).toBe('true');
    expect(mobileLayer.className).toContain('pointer-events-none');
    expect(screen.getByTestId('gradient-waves-fallback')).toBeTruthy();
  });
});
