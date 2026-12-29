// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup, within } from '@testing-library/react';
import App from '../App.jsx';

if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

if (typeof globalThis.IntersectionObserver === 'undefined') {
  globalThis.IntersectionObserver = class {
    constructor(cb) {
      this.cb = cb;
    }
    observe(target) {
      this.cb([{ isIntersecting: true, target }]);
    }
    unobserve() {}
    disconnect() {}
  };
}

describe('KORA Concierge — UI Integration, Navigation, Form Preservation & Fallback', () => {
  let originalFetch;

  beforeEach(() => {
    originalFetch = globalThis.fetch;
    Element.prototype.scrollTo = vi.fn();
    Element.prototype.scrollIntoView = vi.fn();
    window.scrollTo = vi.fn();
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    cleanup();
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('opens via Ask Kora, supports Shift+Enter / Clear / Escape focus return, and renders grounded cards & PDF links', async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      status: 200,
      async json() {
        return {
          ok: true,
          reply:
            'The Monsoon Pavilion is an illustrative 5 BHK villa starting at ₹9.8 Cr onwards with a detached guest annexe.',
          residenceIds: ['monsoon'],
          actions: ['VIEW_RESIDENCE', 'DOWNLOAD_SPECS', 'REQUEST_VIEWING'],
          grounded: true,
        };
      },
    }));
    globalThis.fetch = fetchMock;

    render(<App />);

    const launcher = screen.getByTestId('concierge-launcher');
    expect(launcher.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(launcher);

    const dialog = await screen.findByTestId('concierge-window', {}, { timeout: 5000 });
    expect(dialog).toBeTruthy();
    expect(screen.getByText('How may I assist you?')).toBeTruthy();
    expect(screen.queryByText(/Private Estate Assistance/i)).toBeNull();
    expect(screen.queryByText(/AI portfolio assistant for a fictional demonstration/i)).toBeNull();
    expect(within(dialog).queryByText(/Sasawane, Alibaug/i)).toBeNull();
    expect(screen.queryByText(/Welcome to Kora Alibaug/i)).toBeNull();
    expect(screen.queryByText(/Suggested Inquiries/i)).toBeNull();
    expect(screen.queryByText(/Enter to send/i)).toBeNull();

    expect(screen.getByPlaceholderText('Ask Kora anything...')).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Explore Residences$/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Compare Villas$/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Find My Villa$/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Location & Connectivity$/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Request Private Viewing$/i })).toBeTruthy();

    const composer = screen.getByLabelText(/Ask KORA Concierge a question/i);
    const sendButton = screen.getByRole('button', { name: /Send message/i });
    expect(sendButton.disabled).toBe(true);

    // Shift+Enter inserts newline without submitting
    fireEvent.change(composer, { target: { value: 'Show 5 BHK under 10 Cr with guest house' } });
    fireEvent.keyDown(composer, { key: 'Enter', shiftKey: true });
    expect(fetchMock).not.toHaveBeenCalled();

    // Enter submits request cleanly
    fireEvent.keyDown(composer, { key: 'Enter', shiftKey: false });

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(screen.getByTestId('concierge-card-monsoon')).toBeTruthy();
    });

    const card = screen.getByTestId('concierge-card-monsoon');
    expect(card.textContent).toContain('The Monsoon Pavilion');
    expect(card.textContent).toContain('₹9.8 Cr onwards');
    expect(card.textContent).toContain('10,800 sq. ft.');
    expect(card.textContent).toContain('5,900 sq. ft.');
    expect(card.textContent).toContain('4 Units');

    const pdfLink = screen.getByRole('link', {
      name: /Download illustrative specification PDF for The Monsoon Pavilion/i,
    });
    expect(pdfLink.getAttribute('href')).toBe(
      '/documents/kora-monsoon-pavilion-illustrative-specs.pdf',
    );

    // History stays strictly in session React memory, never browser storage
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);

    // Clear resets back to welcome prompt
    fireEvent.click(screen.getByTestId('concierge-clear'));
    await waitFor(() => {
      expect(screen.queryByTestId('concierge-card-monsoon')).toBeNull();
      expect(screen.getByText('How may I assist you?')).toBeTruthy();
    });

    // Escape closes dialog and restores focus to Ask Kora launcher
    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByTestId('concierge-window')).toBeNull();
    });
    expect(document.activeElement).toBe(launcher);
  }, 15_000);

  it('activates matching Residences tab on Explore Residence and navigates cleanly to #location', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        async json() {
          return {
            ok: true,
            reply: 'The Grove Residence is the largest estate courtyard villa with a 55 ft infinity pool.',
            residenceIds: ['grove'],
            actions: ['VIEW_RESIDENCE', 'DOWNLOAD_SPECS', 'REQUEST_VIEWING'],
          };
        },
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        async json() {
          return {
            ok: true,
            reply: 'Kora Alibaug is an illustrative 18 minutes from Mandwa Ro-Ro Ferry Terminal and 60 minutes from South Mumbai.',
            residenceIds: [],
            actions: ['EXPLORE_LOCATION'],
          };
        },
      });
    globalThis.fetch = fetchMock;

    render(<App />);

    // Open concierge and request Grove recommendation
    fireEvent.click(screen.getByTestId('concierge-launcher'));
    await screen.findByTestId('concierge-window', {}, { timeout: 5000 });

    const composer = screen.getByLabelText(/Ask KORA Concierge a question/i);
    fireEvent.change(composer, { target: { value: 'Sabse bada villa with infinity pool' } });
    fireEvent.keyDown(composer, { key: 'Enter', shiftKey: false });

    const groveCard = await screen.findByTestId('concierge-card-grove');
    const exploreBtn = groveCard.querySelector('button');
    fireEvent.click(exploreBtn);

    // Concierge closes and ResidencesSection activates The Grove Residence tab (index 2)
    await waitFor(() => {
      expect(screen.queryByTestId('concierge-window')).toBeNull();
    });

    const groveTab = await screen.findByRole('tab', { name: /THE GROVE RESIDENCE/i }, { timeout: 5000 });
    expect(groveTab.getAttribute('aria-selected')).toBe('true');

    // Reopen concierge (history preserved in session memory) and ask about connectivity via composer
    fireEvent.click(screen.getByTestId('concierge-launcher'));
    await screen.findByTestId('concierge-window', {}, { timeout: 5000 });
    expect(screen.getByTestId('concierge-card-grove')).toBeTruthy();

    const reopenedComposer = screen.getByLabelText(/Ask KORA Concierge a question/i);
    fireEvent.change(reopenedComposer, { target: { value: 'How do I reach Kora?' } });
    fireEvent.keyDown(reopenedComposer, { key: 'Enter', shiftKey: false });
    const locationBtn = await screen.findByRole('button', { name: /Explore Location/i });
    fireEvent.click(locationBtn);

    await waitFor(() => {
      expect(screen.queryByTestId('concierge-window')).toBeNull();
    });
  }, 15_000);

  it('prepopulates Residence Interest on Request Private Viewing while preserving previously entered form values', async () => {
    globalThis.fetch = vi.fn(async () => ({
      ok: true,
      status: 200,
      async json() {
        return {
          ok: true,
          reply: 'The Grove Residence starts at ₹12.5 Cr onwards across 13,500 sq. ft.',
          residenceIds: ['grove'],
          actions: ['VIEW_RESIDENCE', 'REQUEST_VIEWING'],
        };
      },
    }));

    render(<App />);

    // Wait for lazy ViewingFormSection to mount and enter partial form details
    const fullNameInput = await screen.findByLabelText(/Full Name/i, {}, { timeout: 4000 });
    const mobileInput = screen.getByLabelText(/Mobile \/ WhatsApp Number/i);
    const horizonSelect = screen.getByLabelText(/Acquisition Horizon/i);

    fireEvent.change(fullNameInput, { target: { value: 'Arjun Mehta' } });
    fireEvent.change(mobileInput, { target: { value: '+91 98200 12345' } });
    fireEvent.change(horizonSelect, { target: { value: 'Immediate' } });

    // Ask Concierge and activate Request Private Viewing for Grove Residence
    fireEvent.click(screen.getByTestId('concierge-launcher'));
    await screen.findByTestId('concierge-window', {}, { timeout: 5000 });
    fireEvent.click(screen.getByRole('button', { name: /^Explore Residences$/i }));

    const card = await screen.findByTestId('concierge-card-grove');
    const buttons = card.querySelectorAll('button');
    const viewingBtn = Array.from(buttons).find((btn) =>
      /Request Private Viewing/i.test(btn.textContent || ''),
    );
    expect(viewingBtn).toBeTruthy();
    fireEvent.click(viewingBtn);

    await waitFor(() => {
      expect(screen.queryByTestId('concierge-window')).toBeNull();
    });

    // Selected residence prepopulated cleanly while existing user inputs stay completely intact
    expect(screen.getByLabelText(/Residence Interest/i).value).toBe('5 BHK Signature');
    expect(screen.getByLabelText(/Full Name/i).value).toBe('Arjun Mehta');
    expect(screen.getByLabelText(/Mobile \/ WhatsApp Number/i).value).toBe('+91 98200 12345');
    expect(screen.getByLabelText(/Acquisition Horizon/i).value).toBe('Immediate');
  }, 15_000);

  it('displays graceful unavailable fallback and local villa comparison on 503/network failure', async () => {
    globalThis.fetch = vi.fn(async () => ({
      ok: false,
      status: 503,
      async json() {
        return {
          ok: false,
          code: 'CONFIG_MISSING',
          error:
            'AI assistance is temporarily unavailable. You can still explore the residences or request a private viewing.',
        };
      },
    }));

    render(<App />);

    fireEvent.click(screen.getByTestId('concierge-launcher'));
    await screen.findByTestId('concierge-window', {}, { timeout: 5000 });

    fireEvent.click(screen.getByRole('button', { name: /^Compare Villas$/i }));

    const errorPanel = await screen.findByTestId('concierge-error-panel');
    expect(errorPanel.textContent).toContain('AI assistance is temporarily unavailable');

    const compareFallbackBtn = within(errorPanel).getByRole('button', { name: /^Compare Villas$/i });
    expect(within(errorPanel).getByRole('button', { name: /^Explore Residences$/i })).toBeTruthy();
    expect(within(errorPanel).getByRole('button', { name: /^Private Viewing$/i })).toBeTruthy();

    fireEvent.click(compareFallbackBtn);
    await waitFor(() => {
      expect(screen.getByText(/Estate Catalogue Summary · AI Offline/i)).toBeTruthy();
      expect(screen.getByTestId('concierge-card-banyan')).toBeTruthy();
      expect(screen.getByTestId('concierge-card-monsoon')).toBeTruthy();
      expect(screen.getByTestId('concierge-card-grove')).toBeTruthy();
    });
  }, 15_000);
});
