import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React from 'react';
import 'fake-indexeddb/auto';
import { render, screen, fireEvent } from '@testing-library/react';
import { InstallSheet } from '@/components/pwa/InstallSheet';
import { closeDb } from '@/lib/catalog/storage';
import { resetInstallSession } from '@/lib/pwa/install-manager';

describe('InstallSheet Rendered Component Tests', () => {
  beforeEach(async () => {
    await closeDb();
    const req = indexedDB.deleteDatabase('ThuthiyinGeethangalDB');
    await new Promise((resolve) => {
      req.onsuccess = resolve;
      req.onerror = resolve;
    });
    resetInstallSession();
  });

  afterEach(async () => {
    await closeDb();
    resetInstallSession();
    vi.restoreAllMocks();
  });

  it('renders nothing when isOpen is false', () => {
    const { container } = render(
      <InstallSheet isOpen={false} source="manual" onClose={vi.fn()} />
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders accessible dialog with title and instructions when isOpen is true', () => {
    render(<InstallSheet isOpen={true} source="manual" onClose={vi.fn()} />);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute('aria-labelledby', 'install-sheet-title');

    expect(screen.getByText(/செயலியை நிறுவுங்கள்/i)).toBeInTheDocument();
    expect(screen.getByText(/ஆஃப்லைன் வசதி/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /முடிந்தது/i })).toBeInTheDocument();
  });

  it('renders all three iOS Safari steps with badges when running in iOS Safari environment', () => {
    // Mock navigator user agent as iPhone Safari
    const originalNavigator = window.navigator;
    const ua =
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
    Object.defineProperty(window, 'navigator', {
      value: {
        ...originalNavigator,
        userAgent: ua,
        platform: 'iPhone',
        maxTouchPoints: 5,
      },
      configurable: true,
    });

    render(<InstallSheet isOpen={true} source="manual" onClose={vi.fn()} />);

    // Assert Step 1, Step 2, and Step 3 badges and bilingual texts
    expect(screen.getByText(/படி 1 \/ Step 1/i)).toBeInTheDocument();
    expect(screen.getByText(/பகிர் \(Share\) பொத்தானைத் தட்டவும்/i)).toBeInTheDocument();
    expect(screen.getByText(/Tap the Share button in Safari toolbar/i)).toBeInTheDocument();

    expect(screen.getByText(/படி 2 \/ Step 2/i)).toBeInTheDocument();
    expect(screen.getByText(/"Add to Home Screen" தேர்ந்தெடுக்கவும்/i)).toBeInTheDocument();
    expect(screen.getByText(/Scroll down and tap "Add to Home Screen"/i)).toBeInTheDocument();

    expect(screen.getByText(/படி 3 \/ Step 3/i)).toBeInTheDocument();
    expect(screen.getByText(/"Add" \(சேர்\) என்பதைத் தட்டவும்/i)).toBeInTheDocument();
    expect(screen.getByText(/Tap "Add" in the top-right corner to finish/i)).toBeInTheDocument();

    // Assert Safari honesty note is present
    expect(screen.getByText(/Apple Safari-ல் இந்த 3 படிகள் வழியாக மட்டுமே/i)).toBeInTheDocument();

    Object.defineProperty(window, 'navigator', {
      value: originalNavigator,
      configurable: true,
    });
  });

  it('calls onClose when Done button is clicked', () => {
    const handleClose = vi.fn();
    render(<InstallSheet isOpen={true} source="manual" onClose={handleClose} />);

    const doneBtn = screen.getByRole('button', { name: /முடிந்தது/i });
    fireEvent.click(doneBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when Escape key is pressed', () => {
    const handleClose = vi.fn();
    render(<InstallSheet isOpen={true} source="manual" onClose={handleClose} />);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it('displays Remind Later and Never Ask actions on automatic prompt', () => {
    render(<InstallSheet isOpen={true} source="automatic" onClose={vi.fn()} />);

    expect(screen.getByRole('button', { name: /பின்னர் நினைவூட்டு/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /மீண்டும் கேட்காதே/i })).toBeInTheDocument();
  });

  it('does NOT display Remind Later or Never Ask actions on manual prompt', () => {
    render(<InstallSheet isOpen={true} source="manual" onClose={vi.fn()} />);

    expect(screen.queryByRole('button', { name: /பின்னர் நினைவூட்டு/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /மீண்டும் கேட்காதே/i })).not.toBeInTheDocument();
  });
});

