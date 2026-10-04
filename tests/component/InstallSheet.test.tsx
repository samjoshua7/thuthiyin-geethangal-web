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
    expect(screen.getByText(/முழுமையான ஆஃப்லைன்/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /முடிந்தது/i })).toBeInTheDocument();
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
