import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { CurtainPlate } from '../components/CurtainPlate.jsx';
import { PhilosophySection } from '../sections/PhilosophySection.jsx';

describe('KORA ALIBAUG Stage 3 — Philosophy & Sticky Narrative', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders CurtainPlate with explicit dimensions, lazy async attributes, and stone fallback frame', () => {
    const { container } = render(
      <CurtainPlate
        src="/images/estate-courtyard.webp"
        alt="Conceptual pavilion study"
        width={1200}
        height={1500}
        aspectClass="aspect-[4/5]"
      />,
    );

    const frame = container.querySelector('[data-curtain-frame="true"]');
    expect(frame).toBeTruthy();
    expect(frame.className).toContain('aspect-[4/5]');
    expect(frame.className).toContain('bg-[#EAE4D8]');

    const img = screen.getByRole('img', { name: 'Conceptual pavilion study' });
    expect(img.getAttribute('src')).toBe('/images/estate-courtyard.webp');
    expect(img.getAttribute('loading')).toBe('lazy');
    expect(img.getAttribute('decoding')).toBe('async');
    expect(img.getAttribute('width')).toBe('1200');
    expect(img.getAttribute('height')).toBe('1500');

    expect(() => fireEvent.load(img)).not.toThrow();
  });

  it('renders PhilosophySection with verbatim brief copy, both unique architectural plates, and 4-column spec ledger', () => {
    render(<PhilosophySection />);

    const section = document.querySelector('#philosophy');
    expect(section).toBeTruthy();
    expect(section.getAttribute('aria-labelledby')).toBe('philosophy-heading');

    expect(screen.getByText('01 — THE ESTATE')).toBeTruthy();

    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading.id).toBe('philosophy-heading');
    expect(heading.textContent.replace(/\s+/g, ' ').trim()).toBe(
      '12 Private Tropical-Modernist Courtyard Villas',
    );

    expect(
      screen.getByText(
        'Most weekend developments stack concrete onto crowded plots. Kora leaves 72% of the estate untouched—orienting every residence around a private basalt lap pool, cross-ventilated lime-plaster pavilions, and monsoon-ready Burma teak verandas.',
      ),
    ).toBeTruthy();

    // Unique plates
    const images = screen.getAllByRole('img');
    expect(images).toHaveLength(2);
    expect(images[0].getAttribute('src')).toBe('/images/estate-courtyard.webp');
    expect(images[1].getAttribute('src')).toBe('/images/estate-verandah.webp');

    // Synchronized readout initializes on Study 01 / 02
    expect(screen.getByTestId('active-plate-index').textContent).toContain('01 / 02');
    expect(screen.getByTestId('active-plate-caption').textContent).toBe(
      '01 / Cross-Ventilated Lime-Plaster & Burma Teak Living Pavilion',
    );

    // Exact four-column specification ledger values
    expect(screen.getByText('12')).toBeTruthy();
    expect(screen.getByText('Exclusive Villas')).toBeTruthy();
    expect(screen.getByText('72%')).toBeTruthy();
    expect(screen.getByText('Open Green Cover')).toBeTruthy();
    expect(screen.getByText('18 Mins')).toBeTruthy();
    expect(screen.getByText('From Mandwa Jetty')).toBeTruthy();
    expect(screen.getByText('9,500+ sq. ft.')).toBeTruthy();
    expect(screen.getByText('Average Plot Area')).toBeTruthy();

    // Illustrative disclosure
    expect(screen.getByText(/Illustrative concept estate figures/i)).toBeTruthy();
  });
});
