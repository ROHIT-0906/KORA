import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { ResidencesSection } from '../sections/ResidencesSection.jsx';
import App from '../App.jsx';

if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

describe('KORA ALIBAUG Stage 4 — Interactive Three-Residence Showcase', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders Banyan Villa initially and transitions accurately across Monsoon and Grove tabs and back', async () => {
    const onEnquireResidence = vi.fn();
    render(<ResidencesSection onEnquireResidence={onEnquireResidence} />);

    // Chapter heading & illustrative disclosure
    expect(screen.getByText('02 — THE RESIDENCES')).toBeTruthy();
    expect(
      screen.getByText(/Prices, availability, and specifications are illustrative/i),
    ).toBeTruthy();

    // Verify all 3 WAI-ARIA tabs exist
    const tablist = screen.getByRole('tablist', { name: /residence typologies/i });
    const tabs = screen.getAllByRole('tab');
    expect(tablist).toBeTruthy();
    expect(tabs).toHaveLength(3);
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(tabs[1].getAttribute('aria-selected')).toBe('false');
    expect(tabs[2].getAttribute('aria-selected')).toBe('false');

    // Tab 1: Banyan Villa
    expect(screen.getByTestId('residence-name').textContent).toBe('The Banyan Villa');
    expect(screen.getByTestId('residence-configuration').textContent).toBe('4 BHK');
    expect(screen.getByTestId('residence-plot-area').textContent).toBe('8,200 sq. ft.');
    expect(screen.getByTestId('residence-builtup-area').textContent).toBe('4,650 sq. ft.');
    expect(screen.getByTestId('residence-price').textContent).toBe('₹7.4 Cr onwards');
    expect(screen.getByTestId('residence-availability').textContent).toBe('5 Units');
    expect(screen.getByRole('img').getAttribute('src')).toBe('/images/residence-banyan.webp');
    expect(
      screen.getByRole('link', { name: /Download Floor Plan & Specs \(PDF\)/i }).getAttribute('href'),
    ).toBe('/documents/kora-banyan-villa-illustrative-specs.pdf');

    // Switch to Tab 2: Monsoon Pavilion
    fireEvent.click(tabs[1]);
    await waitFor(() => {
      expect(screen.getByTestId('residence-name').textContent).toBe('The Monsoon Pavilion');
    });
    expect(screen.getByTestId('residence-configuration').textContent).toBe('5 BHK');
    expect(screen.getByTestId('residence-plot-area').textContent).toBe('10,800 sq. ft.');
    expect(screen.getByTestId('residence-builtup-area').textContent).toBe('5,900 sq. ft.');
    expect(screen.getByTestId('residence-price').textContent).toBe('₹9.8 Cr onwards');
    expect(screen.getByTestId('residence-availability').textContent).toBe('4 Units');
    expect(screen.getByRole('img').getAttribute('src')).toBe('/images/residence-monsoon.webp');
    expect(
      screen.getByRole('link', { name: /Download Floor Plan & Specs \(PDF\)/i }).getAttribute('href'),
    ).toBe('/documents/kora-monsoon-pavilion-illustrative-specs.pdf');

    // Switch to Tab 3: Grove Residence
    fireEvent.click(tabs[2]);
    await waitFor(() => {
      expect(screen.getByTestId('residence-name').textContent).toBe('The Grove Residence');
    });
    expect(screen.getByTestId('residence-configuration').textContent).toBe('5 BHK Signature');
    expect(screen.getByTestId('residence-plot-area').textContent).toBe('13,500 sq. ft.');
    expect(screen.getByTestId('residence-builtup-area').textContent).toBe('7,200 sq. ft.');
    expect(screen.getByTestId('residence-price').textContent).toBe('₹12.5 Cr onwards');
    expect(screen.getByTestId('residence-availability').textContent).toBe('3 Units');
    expect(screen.getByRole('img').getAttribute('src')).toBe('/images/residence-grove.webp');
    expect(
      screen.getByRole('link', { name: /Download Floor Plan & Specs \(PDF\)/i }).getAttribute('href'),
    ).toBe('/documents/kora-grove-residence-illustrative-specs.pdf');

    // Enquire while Grove is active
    fireEvent.click(screen.getByRole('button', { name: /Enquire About This Residence/i }));
    expect(onEnquireResidence).toHaveBeenCalledWith('grove');

    // Reverse switch back to Banyan
    fireEvent.click(tabs[0]);
    await waitFor(() => {
      expect(screen.getByTestId('residence-name').textContent).toBe('The Banyan Villa');
    });
  });

  it('supports full WAI-ARIA keyboard navigation (ArrowRight, ArrowLeft, Home, End)', async () => {
    render(<ResidencesSection />);
    const tabs = screen.getAllByRole('tab');

    tabs[0].focus();
    fireEvent.keyDown(tabs[0], { key: 'ArrowRight' });
    expect(document.activeElement).toBe(tabs[1]);
    await waitFor(() => {
      expect(screen.getByTestId('residence-name').textContent).toBe('The Monsoon Pavilion');
    });

    fireEvent.keyDown(tabs[1], { key: 'End' });
    expect(document.activeElement).toBe(tabs[2]);
    await waitFor(() => {
      expect(screen.getByTestId('residence-name').textContent).toBe('The Grove Residence');
    });

    fireEvent.keyDown(tabs[2], { key: 'ArrowRight' });
    expect(document.activeElement).toBe(tabs[0]);
    await waitFor(() => {
      expect(screen.getByTestId('residence-name').textContent).toBe('The Banyan Villa');
    });

    fireEvent.keyDown(tabs[0], { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(tabs[2]);
    await waitFor(() => {
      expect(screen.getByTestId('residence-name').textContent).toBe('The Grove Residence');
    });

    fireEvent.keyDown(tabs[2], { key: 'Home' });
    expect(document.activeElement).toBe(tabs[0]);
    await waitFor(() => {
      expect(screen.getByTestId('residence-name').textContent).toBe('The Banyan Villa');
    });
  });

  it('preserves selected residence ID handoff from Section 3 into Section 6 target in App', async () => {
    window.scrollTo = vi.fn();
    Element.prototype.scrollIntoView = vi.fn();
    render(<App />);

    const select = await screen.findByLabelText(/Residence Interest/i, {}, { timeout: 5000 });
    expect(select.value).toBe('4 BHK Banyan');
    expect(screen.getByTestId('viewing-selected-summary').textContent).toBe('The Banyan Villa');

    const monsoonTab = await screen.findByRole('tab', { name: /The Monsoon Pavilion/i }, { timeout: 5000 });
    fireEvent.click(monsoonTab);

    await waitFor(() => {
      expect(screen.getByTestId('residence-name').textContent).toBe('The Monsoon Pavilion');
    });

    const enquireBtn = screen.getByRole('button', { name: /Enquire About This Residence/i });
    fireEvent.click(enquireBtn);

    await waitFor(() => {
      expect(screen.getByLabelText(/Residence Interest/i).value).toBe('5 BHK Monsoon');
    });
    expect(screen.getByTestId('viewing-selected-summary').textContent).toBe('The Monsoon Pavilion');
  });
});
