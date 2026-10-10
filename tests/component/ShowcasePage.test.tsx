import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import ShowcasePage from '@/app/showcase/page';
import * as detector from '@/lib/os/detector';

const mockPush = vi.fn();
const mockReplace = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: mockReplace,
  }),
}));

vi.mock('@/components/providers/ThemeProvider', () => ({
  useTheme: () => ({
    preferences: { darkMode: false, palette: 'blue' },
  }),
}));

describe('ShowcasePage Component', () => {
  beforeEach(() => {
    mockPush.mockClear();
    mockReplace.mockClear();
    detector.clearWebappBypass();
  });

  afterEach(() => {
    detector.clearWebappBypass();
    vi.restoreAllMocks();
  });

  it('renders storytelling section with history and vision', () => {
    render(<ShowcasePage />);

    expect(
      screen.getByText('தேடுங்கள். பாடுங்கள். ஆராதியுங்கள். Find it. Sing it. Worship freely. തിരയൂ. പാടൂ. ആരാധിക്കൂ.')
    ).toBeInTheDocument();
    expect(screen.getByText(/உருவாக்கப்பட்ட வரலாறு/i)).toBeInTheDocument();
    expect(screen.getByText(/The Story Behind the App/i)).toBeInTheDocument();
    expect(screen.getByText(/பல ஆண்டுகளாக திருச்சபைகள்/i)).toBeInTheDocument();
  });

  it('renders features overview cards', () => {
    render(<ShowcasePage />);

    expect(screen.getByAltText('Actual Thuthiyin Geethangal application home screen')).toHaveAttribute(
      'src',
      expect.stringContaining('real-app-home.png')
    );
    expect(screen.getByText(/விரைவு தேடல் \(Search\)/i)).toBeInTheDocument();
    expect(screen.getByText(/அகரவரிசை அட்டவணை/i)).toBeInTheDocument();
    expect(screen.getByText(/விருப்பமான பாடல்கள்/i)).toBeInTheDocument();
    expect(screen.getByText(/பாடல் தாள்கள் \(Sheets\)/i)).toBeInTheDocument();
  });

  it('renders platform availability section with Android and iOS options', () => {
    render(<ShowcasePage />);

    expect(screen.getByText(/Android பயனர்களுக்கு/i)).toBeInTheDocument();
    expect(screen.getByText(/iPhone & iPad பயனர்களுக்கு/i)).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Download Android APK/i })[0]).toHaveAttribute('href', expect.stringContaining('dropbox.com'));
  });

  it('provides a non-spotlight footer escape hatch to launch webapp', () => {
    render(<ShowcasePage />);

    const bypassBtn = screen.getByRole('button', { name: /Try Out Web App \(iOS Version\)/i });
    expect(bypassBtn).toBeInTheDocument();

    fireEvent.click(bypassBtn);

    expect(mockPush).toHaveBeenCalledWith('/?bypass=1');
  });
});
