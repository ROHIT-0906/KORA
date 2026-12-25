import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/react';
import { BRAND, HERO_DATA, PHILOSOPHY_DATA } from '../data/brand.js';
import { RESIDENCES, RESIDENCE_FORM_OPTIONS } from '../data/residences.js';
import { MATERIALITY_DATA } from '../data/materiality.js';
import { LOCATION_DATA } from '../data/locations.js';
import {
  buildWhatsAppDispatch,
  formatWhatsAppMessage,
  parseWhatsAppRecipient,
  validateInquiryForm,
} from '../utils/inquiry.js';
import { useSmoothScroll } from '../hooks/useSmoothScroll.js';
import { Navbar } from '../components/Navbar.jsx';

const { lenisInstances, mockScrollTriggerUpdate, mockTickerAdd, mockTickerRemove, mockLagSmoothing } =
  vi.hoisted(() => ({
    lenisInstances: [],
    mockScrollTriggerUpdate: vi.fn(),
    mockTickerAdd: vi.fn(),
    mockTickerRemove: vi.fn(),
    mockLagSmoothing: vi.fn(),
  }));

vi.mock('lenis', () => {
  return {
    default: class MockLenis {
      constructor(options = {}) {
        this.options = options;
        this.on = vi.fn();
        this.off = vi.fn();
        this.raf = vi.fn();
        this.destroy = vi.fn();
        this.scrollTo = vi.fn();
        lenisInstances.push(this);
      }
    },
  };
});

vi.mock('gsap', () => ({
  default: {
    registerPlugin: vi.fn(),
    ticker: {
      add: mockTickerAdd,
      remove: mockTickerRemove,
      lagSmoothing: mockLagSmoothing,
    },
  },
}));

vi.mock('gsap/ScrollTrigger', () => ({
  ScrollTrigger: {
    update: mockScrollTriggerUpdate,
  },
}));

function SmoothScrollProbe({ enabled }) {
  useSmoothScroll({ enabled });
  return <div data-testid="scroll-probe">{enabled ? 'enabled' : 'disabled'}</div>;
}

describe('KORA ALIBAUG Stage 1A Foundation', () => {
  beforeEach(() => {
    lenisInstances.length = 0;
    mockScrollTriggerUpdate.mockClear();
    mockTickerAdd.mockClear();
    mockTickerRemove.mockClear();
    mockLagSmoothing.mockClear();
  });

  afterEach(() => {
    cleanup();
  });

  it('preserves authoritative brand, residence count (5+4+3=12), and legal disclosure', () => {
    expect(BRAND.projectName).toBe('KORA ALIBAUG');
    expect(BRAND.trustMicroFooter).toContain('MahaRERA Reg: P520000XXXXX (Concept Demo)');
    expect(BRAND.conceptDisclosure).toContain('fictional luxury real-estate portfolio demonstration');

    expect(RESIDENCES).toHaveLength(3);
    const totalUnits = RESIDENCES.reduce((sum, villa) => sum + villa.unitCount, 0);
    expect(totalUnits).toBe(12);
    expect(RESIDENCE_FORM_OPTIONS).toEqual(['4 BHK Banyan', '5 BHK Monsoon', '5 BHK Signature']);
  });

  it('assigns 11 unique image paths across all sections with zero reuse', () => {
    const allImagePaths = [
      HERO_DATA.image,
      ...PHILOSOPHY_DATA.plates.map((plate) => plate.image),
      ...RESIDENCES.map((villa) => villa.image),
      ...MATERIALITY_DATA.plates.map((plate) => plate.image),
      LOCATION_DATA.image,
    ];

    expect(allImagePaths).toHaveLength(11);
    expect(new Set(allImagePaths).size).toBe(11);
  });

  it('validates inquiry form, formats exact WhatsApp message, and guards missing env number', () => {
    const invalid = validateInquiryForm({
      fullName: 'A',
      residence: 'Invalid',
      horizon: '',
      nextStep: '',
      mobile: '123',
    });
    expect(invalid.isValid).toBe(false);
    expect(Object.keys(invalid.errors)).toHaveLength(5);

    const payload = {
      fullName: 'Aarav Mehta',
      residence: '4 BHK Banyan',
      horizon: 'Within 3–6 Months',
      nextStep: 'Private Alibaug Site Visit',
      mobile: '+91 98201 12345',
    };
    expect(validateInquiryForm(payload).isValid).toBe(true);

    const msg = formatWhatsAppMessage(payload);
    expect(msg).toBe(
      'Confidential Dossier Request — Kora Alibaug | Residence: 4 BHK Banyan | Timeline: Within 3–6 Months | Mode: Private Alibaug Site Visit | Name: Aarav Mehta | Mobile: +91 98201 12345',
    );

    expect(parseWhatsAppRecipient('')).toEqual({ isValid: false, digits: '' });
    expect(parseWhatsAppRecipient('91XXXXXXXXXX')).toEqual({ isValid: false, digits: '' });

    const unconfigured = buildWhatsAppDispatch(payload, '');
    expect(unconfigured).toEqual({
      isConfigured: false,
      message: msg,
      url: null,
    });

    const configured = buildWhatsAppDispatch(payload, '+91 98200 11223');
    expect(configured.isConfigured).toBe(true);
    expect(configured.url).toBe(`https://wa.me/919820011223?text=${encodeURIComponent(msg)}`);
  });

  it('initializes Lenis with autoRaf: false, binds single GSAP ticker loop, and cleans up', () => {
    const { unmount } = render(<SmoothScrollProbe enabled={true} />);

    expect(lenisInstances).toHaveLength(1);
    const lenis = lenisInstances[0];
    expect(lenis.options.autoRaf).toBe(false);
    expect(lenis.on).toHaveBeenCalledWith('scroll', mockScrollTriggerUpdate);
    expect(mockTickerAdd).toHaveBeenCalledTimes(1);
    expect(mockLagSmoothing).toHaveBeenCalledWith(0);

    const tickerFn = mockTickerAdd.mock.calls[0][0];
    tickerFn(1.5);
    expect(lenis.raf).toHaveBeenCalledWith(1500);

    expect(window.__KORA_SCROLL__).toMatchObject({
      engine: 'lenis+gsap',
      autoRaf: false,
      active: true,
      tickerSynced: true,
    });

    unmount();
    expect(mockTickerRemove).toHaveBeenCalledWith(tickerFn);
    expect(lenis.off).toHaveBeenCalledWith('scroll', mockScrollTriggerUpdate);
    expect(lenis.destroy).toHaveBeenCalledTimes(1);
  });

  it('bypasses Lenis completely when reduced motion disables smooth scroll', () => {
    render(<SmoothScrollProbe enabled={false} />);

    expect(lenisInstances).toHaveLength(0);
    expect(mockTickerAdd).not.toHaveBeenCalled();
    expect(window.__KORA_SCROLL__).toMatchObject({
      engine: 'native',
      active: false,
    });
  });

  it('toggles mobile navigation drawer via Navbar button', () => {
    const onNavigate = vi.fn();
    render(<Navbar onNavigate={onNavigate} />);

    const toggle = screen.getByRole('button', { name: /open navigation menu/i });
    fireEvent.click(toggle);

    const dialog = screen.getByRole('dialog', { name: /mobile navigation/i });
    expect(document.body.contains(dialog)).toBe(true);

    const residencesMobileLink = screen.getAllByText('Residences').find((el) => dialog.contains(el));
    fireEvent.click(residencesMobileLink);
    expect(onNavigate).toHaveBeenCalledWith('residences');
  });
});
