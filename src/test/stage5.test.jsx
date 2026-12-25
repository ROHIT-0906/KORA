import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MaterialitySection } from '../sections/MaterialitySection.jsx';
import { ConnectivitySection } from '../sections/ConnectivitySection.jsx';

describe('KORA ALIBAUG Stage 5 — Materiality Gallery & Deep Basalt Connectivity', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders MaterialitySection with asymmetric frames, 4 unique plates, and exact captions', () => {
    const { container } = render(<MaterialitySection />);

    const section = document.querySelector('#materiality');
    expect(section).toBeTruthy();
    expect(section.getAttribute('aria-labelledby')).toBe('materiality-heading');
    expect(screen.getByText('04 — MATERIALITY & SPACES')).toBeTruthy();

    const imgs = screen.getAllByRole('img');
    expect(imgs).toHaveLength(4);
    expect(imgs.map((img) => img.getAttribute('src'))).toEqual([
      '/images/materiality-01-basalt-pool.webp',
      '/images/materiality-02-lime-teak.webp',
      '/images/materiality-03-monsoon-verandah.webp',
      '/images/materiality-04-arrival-court.webp',
    ]);

    // Mix of 4:5 portrait and 16:9 landscape aspect proportions
    const frames = [...container.querySelectorAll('[data-curtain-frame="true"]')];
    expect(frames).toHaveLength(4);
    expect(frames[0].className).toContain('aspect-[4/5]');
    expect(frames[1].className).toContain('aspect-video');
    expect(frames[2].className).toContain('aspect-video');
    expect(frames[3].className).toContain('aspect-[4/5]');

    expect(screen.getByText('01 / 42 ft Hand-Cut Basalt Lap Pool')).toBeTruthy();
    expect(screen.getByText('02 / Breathable Lime Plaster & Reclaimed Burma Teak')).toBeTruthy();
    expect(screen.getByText('03 / Deep Monsoon Verandahs Built for Cross-Ventilation')).toBeTruthy();
    expect(screen.getByText('04 / Private Botanical Arrival Court')).toBeTruthy();
  });

  it('renders ConnectivitySection with Deep Basalt surface, exact headline, twilight plate, and 4 distances', () => {
    render(<ConnectivitySection />);

    const section = document.querySelector('#location');
    expect(section).toBeTruthy();
    expect(section.getAttribute('aria-labelledby')).toBe('location-heading');
    expect(section.className).toContain('bg-[#141514]');

    expect(screen.getByText('03 — LOCATION & ACCESS')).toBeTruthy();
    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading.textContent.replace(/\s+/g, ' ').trim()).toBe(
      'Sixty Minutes From South Mumbai. A World Removed.',
    );

    const img = screen.getByRole('img');
    expect(img.getAttribute('src')).toBe('/images/location-twilight.webp');
    expect(img.getAttribute('loading')).toBe('lazy');

    expect(screen.getByTestId('distance-time-0').textContent).toBe('12 Mins');
    expect(screen.getByText('Awas & Sasawane Beaches')).toBeTruthy();

    expect(screen.getByTestId('distance-time-1').textContent).toBe('18 Mins');
    expect(screen.getByText('Mandwa Ro-Ro Ferry Terminal')).toBeTruthy();
    expect(screen.getByText('Direct car ferry from Ferry Wharf.')).toBeTruthy();

    expect(screen.getByTestId('distance-time-2').textContent).toBe('22 Mins');
    expect(screen.getByText('Alibaug Helipad')).toBeTruthy();

    expect(screen.getByTestId('distance-time-3').textContent).toBe('60 Mins');
    expect(screen.getByText('Colaba / South Mumbai')).toBeTruthy();
    expect(screen.getByText('Speedboat + Chauffeur Transfer.')).toBeTruthy();

    expect(screen.getByText(/Travel times are illustrative estimates/i)).toBeTruthy();
  });
});
