import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { ViewingFormSection } from '../sections/ViewingFormSection.jsx';
import App from '../App.jsx';

if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

describe('KORA ALIBAUG Stage 6 — Confidential Dossier & Private Viewing', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('validates all five required fields and prevents invalid WhatsApp launches when unconfigured or placeholder', async () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);

    render(
      <ViewingFormSection
        selectedResidenceId="banyan"
        onSelectResidenceId={vi.fn()}
        whatsappNumber="91XXXXXXXXXX"
      />,
    );

    expect(screen.getByText('05 — PRIVATE VIEWING')).toBeTruthy();
    expect(
      screen.getByText(/Begin a private conversation about your preferred residence at Kora Alibaug/i),
    ).toBeTruthy();
    expect(screen.queryByTestId('whatsapp-config-notice')).toBeNull();
    expect(screen.queryByText(/Live WhatsApp transmission is inactive/i)).toBeNull();
    expect(
      screen.getByText(/fictional luxury real-estate portfolio demonstration/i),
    ).toBeTruthy();

    // Submit empty form -> should trigger validation errors for Full Name, Horizon, Next Step, Mobile
    fireEvent.click(screen.getByRole('button', { name: /Validate Dossier Inquiry/i }));
    await waitFor(() => {
      expect(screen.getAllByRole('alert')).toHaveLength(4);
    });
    expect(openSpy).not.toHaveBeenCalled();

    // Fill valid fields with international mobile format
    fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: 'Rohan Kulkarni' } });
    fireEvent.change(screen.getByLabelText(/Acquisition Horizon/i), { target: { value: 'Immediate' } });
    fireEvent.change(screen.getByLabelText(/Preferred Next Step/i), {
      target: { value: 'Online Architect Walkthrough' },
    });
    fireEvent.change(screen.getByLabelText(/Mobile \/ WhatsApp Number/i), {
      target: { value: '+44 7700 900123' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Validate Dossier Inquiry/i }));
    await waitFor(() => {
      expect(screen.getByTestId('viewing-status-feedback').textContent).toContain(
        'Dossier inquiry validated cleanly',
      );
    });
    expect(openSpy).not.toHaveBeenCalled();
  });

  it('opens exact encodeURIComponent() WhatsApp URL in new tab without logging secrets when configured', async () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
    const consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    render(
      <ViewingFormSection
        selectedResidenceId="grove"
        onSelectResidenceId={vi.fn()}
        whatsappNumber="+91 99999 00001"
      />,
    );

    expect(screen.queryByTestId('whatsapp-config-notice')).toBeNull();
    expect(screen.getByLabelText(/Residence Interest/i).value).toBe('5 BHK Signature');

    fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: 'Mira Kapoor' } });
    fireEvent.change(screen.getByLabelText(/Acquisition Horizon/i), {
      target: { value: 'Within 3–6 Months' },
    });
    fireEvent.change(screen.getByLabelText(/Preferred Next Step/i), {
      target: { value: 'Private Alibaug Site Visit' },
    });
    fireEvent.change(screen.getByLabelText(/Mobile \/ WhatsApp Number/i), {
      target: { value: '+91 98200 54321' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Request Private Dossier/i }));

    const expectedMessage =
      'Confidential Dossier Request — Kora Alibaug | Residence: 5 BHK Signature | Timeline: Within 3–6 Months | Mode: Private Alibaug Site Visit | Name: Mira Kapoor | Mobile: +91 98200 54321';

    await waitFor(() => {
      expect(openSpy).toHaveBeenCalledWith(
        `https://wa.me/919999900001?text=${encodeURIComponent(expectedMessage)}`,
        '_blank',
        'noopener,noreferrer',
      );
    });
    expect(consoleLogSpy).not.toHaveBeenCalled();
  });

  it('preselects Banyan, Monsoon, and Grove end-to-end when clicking Enquire in App', async () => {
    window.scrollTo = vi.fn();
    Element.prototype.scrollIntoView = vi.fn();
    render(<App />);

    const testCases = [
      { tabRegex: /The Banyan Villa/i, expectedForm: '4 BHK Banyan', expectedSummary: 'The Banyan Villa' },
      { tabRegex: /The Monsoon Pavilion/i, expectedForm: '5 BHK Monsoon', expectedSummary: 'The Monsoon Pavilion' },
      { tabRegex: /The Grove Residence/i, expectedForm: '5 BHK Signature', expectedSummary: 'The Grove Residence' },
    ];

    for (const tc of testCases) {
      const tab = await screen.findByRole('tab', { name: tc.tabRegex }, { timeout: 5000 });
      fireEvent.click(tab);
      await waitFor(() => {
        expect(screen.getByTestId('residence-name').textContent).toBe(tc.expectedSummary);
      });
      fireEvent.click(screen.getByRole('button', { name: /Enquire About This Residence/i }));
      await waitFor(() => {
        expect(screen.getByLabelText(/Residence Interest/i).value).toBe(tc.expectedForm);
      });
      expect(screen.getByTestId('viewing-selected-summary').textContent).toBe(tc.expectedSummary);
    }
  });
});
