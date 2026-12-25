import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup, act, waitFor } from '@testing-library/react';
import { SplitHeadline } from '../components/SplitHeadline.jsx';
import { HeroSection } from '../sections/HeroSection.jsx';
import { Navbar } from '../components/Navbar.jsx';
import { Footer } from '../components/Footer.jsx';

describe('KORA ALIBAUG Stage 2 Components', () => {
  afterEach(() => {
    cleanup();
    Object.defineProperty(window, 'scrollY', { value: 0, writable: true, configurable: true });
  });

  it('renders SplitHeadline with overflow-hidden line masks and full accessible heading text', () => {
    const { container } = render(
      <SplitHeadline
        as="h1"
        id="test-heading"
        lines={['Twelve Coastal Sanctuaries.', 'Carved in Stone & Teak.']}
        lineClassName="hero-line-mask"
      />,
    );

    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading.id).toBe('test-heading');
    expect(heading.textContent.replace(/\s+/g, ' ').trim()).toBe(
      'Twelve Coastal Sanctuaries. Carved in Stone & Teak.',
    );

    const maskedInners = container.querySelectorAll('[data-split-line="true"]');
    expect(maskedInners).toHaveLength(2);
    maskedInners.forEach((el) => {
      expect(el.className).toContain('hero-line-mask');
      expect(el.parentElement.className).toContain('overflow-hidden');
    });
  });

  it('renders HeroSection with prioritized eager photography and functional navigation CTAs', () => {
    const onNavigate = vi.fn();
    render(<HeroSection onNavigate={onNavigate} />);

    const img = screen.getByRole('img');
    expect(img.getAttribute('src')).toBe('/images/hero-villa-pool.webp');
    expect(img.getAttribute('loading')).toBe('eager');
    expect(img.getAttribute('fetchpriority') || img.fetchPriority).toBe('high');
    expect(img.getAttribute('width')).toBe('1920');
    expect(img.getAttribute('height')).toBe('1080');

    const primaryCta = screen.getByRole('link', { name: /Request Private Dossier/i });
    expect(primaryCta.getAttribute('href')).toBe('#private-viewing');
    fireEvent.click(primaryCta);
    expect(onNavigate).toHaveBeenCalledWith('private-viewing');

    const secondaryCta = screen.getByRole('link', { name: /Explore Residences/i });
    expect(secondaryCta.getAttribute('href')).toBe('#residences');
    fireEvent.click(secondaryCta);
    expect(onNavigate).toHaveBeenCalledWith('residences');

    const scrollCue = screen.getByRole('link', { name: /Scroll to estate philosophy/i });
    expect(scrollCue.getAttribute('href')).toBe('#philosophy');
    fireEvent.click(scrollCue);
    expect(onNavigate).toHaveBeenCalledWith('philosophy');
  });

  it('transitions Navbar between transparent light ink and Warm Travertine on scroll', async () => {
    const onNavigate = vi.fn();
    Object.defineProperty(window, 'scrollY', { value: 0, writable: true, configurable: true });
    render(<Navbar onNavigate={onNavigate} overDarkHero={true} />);

    const header = document.querySelector('header');
    expect(header.getAttribute('data-scrolled')).toBe('false');
    expect(header.className).toContain('bg-transparent');
    expect(header.className).toContain('text-[#F4F1EA]');

    act(() => {
      Object.defineProperty(window, 'scrollY', { value: 120, writable: true, configurable: true });
      window.dispatchEvent(new Event('scroll'));
    });

    expect(header.getAttribute('data-scrolled')).toBe('true');
    expect(header.className).toContain('bg-[#F4F1EA]');
    expect(header.className).toContain('text-[#1A1B1A]');
    expect(header.className).toContain('border-[#D8D2C7]');

    fireEvent.click(screen.getByRole('link', { name: 'Private Viewing' }));
    expect(onNavigate).toHaveBeenCalledWith('private-viewing');

    const toggle = screen.getByRole('button', { name: /open navigation menu/i });
    fireEvent.click(toggle);
    expect(screen.getByRole('dialog', { name: /mobile navigation/i })).toBeTruthy();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: /mobile navigation/i })).toBeNull();
    });
  });

  it('renders Footer with KORA ALIBAUG identity, concept-demo trust bar, and full disclosures', () => {
    const onNavigate = vi.fn();
    render(<Footer onNavigate={onNavigate} />);

    expect(screen.getByText('KORA ALIBAUG')).toBeTruthy();
    expect(screen.getByText(/By Kora Landcraft/i)).toBeTruthy();
    expect(screen.getByText('MahaRERA Reg: P520000XXXXX (Concept Demo)')).toBeTruthy();
    expect(screen.getByText('Indicative Possession: Q4 2027')).toBeTruthy();
    expect(screen.getByText('By Private Invitation')).toBeTruthy();
    expect(
      screen.getByText(/fictional luxury real-estate portfolio demonstration/i),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole('link', { name: 'Philosophy' }));
    expect(onNavigate).toHaveBeenCalledWith('philosophy');
    fireEvent.click(screen.getByRole('link', { name: 'Private Viewing' }));
    expect(onNavigate).toHaveBeenCalledWith('private-viewing');
  });
});
