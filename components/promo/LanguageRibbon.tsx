'use client';

import React, { useEffect, useMemo, useState } from 'react';
import styles from './LanguageRibbon.module.css';

const DEFAULT_LINES = [
  'தேடுங்கள். பாடுங்கள். ஆராதியுங்கள்.',
  'Find it. Sing it. Worship freely.',
  'തിരയൂ. പാടൂ. ആരാധിക്കൂ.',
];

function splitForTyping(value: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    return Array.from(segmenter.segment(value), ({ segment }) => segment);
  }
  return Array.from(value);
}

export function LanguageRibbon({ lines = DEFAULT_LINES }: { lines?: string[] }) {
  const safeLines = useMemo(() => (lines.length ? lines : DEFAULT_LINES), [lines]);
  const [lineIndex, setLineIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(() => splitForTyping(safeLines[0]).length);
  const [deleting, setDeleting] = useState(true);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncPreference = () => setReduceMotion(media.matches);
    syncPreference();
    media.addEventListener?.('change', syncPreference);
    return () => media.removeEventListener?.('change', syncPreference);
  }, []);

  useEffect(() => {
    if (reduceMotion) return;

    const graphemes = splitForTyping(safeLines[lineIndex]);
    const atStart = visibleCount === 0;
    const atEnd = visibleCount === graphemes.length;
    const delay = deleting ? (atEnd ? 1700 : 38) : (atStart ? 260 : atEnd ? 2200 : 72);

    const timer = window.setTimeout(() => {
      if (deleting) {
        if (atStart) {
          const nextIndex = (lineIndex + 1) % safeLines.length;
          setLineIndex(nextIndex);
          setVisibleCount(0);
          setDeleting(false);
        } else {
          setVisibleCount((count) => Math.max(0, count - 1));
        }
      } else if (atEnd) {
        setDeleting(true);
      } else {
        setVisibleCount((count) => Math.min(graphemes.length, count + 1));
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [deleting, lineIndex, reduceMotion, safeLines, visibleCount]);

  const fullLine = reduceMotion ? safeLines[0] : safeLines[lineIndex];
  const visibleLine = reduceMotion ? fullLine : splitForTyping(fullLine).slice(0, visibleCount).join('');
  const activeLanguage = lineIndex === 0 ? 'ta' : lineIndex === 2 ? 'ml' : 'en';

  return (
    <div className={styles.wrap}>
      <span className={styles.srOnly}>{safeLines.join(' ')}</span>
      <span className={styles.text} lang={activeLanguage} aria-hidden="true">{visibleLine}</span>
      {!reduceMotion && <span className={styles.cursor} aria-hidden="true" />}
    </div>
  );
}
