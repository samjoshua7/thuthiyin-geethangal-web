'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppHeader } from '@/components/shell/AppHeader';
import { Toast } from '@/components/ui/Toast';
import { getCategoryCounts } from '@/lib/catalog/storage';
import { APP_CONSTANTS, STRINGS } from '@/lib/constants/strings';

interface LetterItem {
  id: string;
  label: string;
  queryParam: string;
  cols: number;
  count: number;
}

const CATEGORY_ITEMS: { id: string; label: string; queryParam: string; cols: number }[] = [
  // Row 1
  { id: 'அ', label: 'அ', queryParam: 'அ', cols: 1 },
  { id: 'ஆ', label: 'ஆ', queryParam: 'ஆ', cols: 1 },
  { id: 'இ', label: 'இ', queryParam: 'இ', cols: 1 },
  { id: 'ஈ', label: 'ஈ', queryParam: 'ஈ', cols: 1 },
  // Row 2
  { id: 'உ', label: 'உ', queryParam: 'உ', cols: 1 },
  { id: 'ஊ', label: 'ஊ', queryParam: 'ஊ', cols: 1 },
  { id: 'எ', label: 'எ', queryParam: 'எ', cols: 1 },
  { id: 'ஏ', label: 'ஏ', queryParam: 'ஏ', cols: 1 },
  // Row 3
  { id: 'ஐ', label: 'ஐ', queryParam: 'ஐ', cols: 1 },
  { id: 'ஒ', label: 'ஒ', queryParam: 'ஒ', cols: 1 },
  { id: 'ஓ', label: 'ஓ', queryParam: 'ஓ', cols: 1 },
  { id: 'ஔ', label: 'ஔ', queryParam: 'ஔ', cols: 1 },
  // Row 4
  { id: 'க', label: 'க', queryParam: 'க', cols: 1 },
  { id: 'ங', label: 'ங', queryParam: 'ங', cols: 1 },
  { id: 'ச', label: 'ச', queryParam: 'ச', cols: 1 },
  { id: 'ஞ', label: 'ஞ', queryParam: 'ஞ', cols: 1 },
  // Row 5
  { id: 'ட', label: 'ட', queryParam: 'ட', cols: 1 },
  { id: 'ண', label: 'ண', queryParam: 'ண', cols: 1 },
  { id: 'த', label: 'த', queryParam: 'த', cols: 1 },
  { id: 'ந', label: 'ந', queryParam: 'ந', cols: 1 },
  // Row 6
  { id: 'ப', label: 'ப', queryParam: 'ப', cols: 1 },
  { id: 'ம', label: 'ம', queryParam: 'ம', cols: 1 },
  { id: 'ய', label: 'ய', queryParam: 'ய', cols: 1 },
  { id: 'ர', label: 'ர', queryParam: 'ர', cols: 1 },
  // Row 7
  { id: 'ல', label: 'ல', queryParam: 'ல', cols: 1 },
  { id: 'வ', label: 'வ', queryParam: 'வ', cols: 1 },
  { id: 'ழ', label: 'ழ', queryParam: 'ழ', cols: 1 },
  { id: 'ள', label: 'ள', queryParam: 'ள', cols: 1 },
  // Row 8
  { id: 'ற', label: 'ற', queryParam: 'ற', cols: 1 },
  { id: '....', label: '....', queryParam: '....', cols: 1 },
  { id: 'mal', label: 'மலையாளம்', queryParam: 'mal', cols: 2 },
  // Row 9
  { id: 'ALL', label: 'All Songs', queryParam: 'ALL', cols: 4 },
];

export default function ContentsPage() {
  const router = useRouter();
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    async function loadCounts() {
      try {
        const c = await getCategoryCounts();
        setCounts(c);
      } catch (err) {
        console.error('Failed to load category counts:', err);
      }
    }
    loadCounts();
  }, []);

  const handleItemClick = (item: typeof CATEGORY_ITEMS[number]) => {
    if (item.id === 'ALL') {
      router.push('/songs?all=1');
      return;
    }

    const count = counts[item.id] || 0;
    if (count === 0) {
      setToastMessage(STRINGS.noSongsForLetter);
      return;
    }

    router.push(`/songs?category=${encodeURIComponent(item.queryParam)}`);
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        backgroundColor: 'var(--color-background)',
      }}
    >
      <AppHeader title="அட்டவணை" />

      <main
        style={{
          flex: 1,
          padding: '16px 14px 40px',
          width: '100%',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
            gap: '12px 10px',
            width: '100%',
          }}
        >
          {CATEGORY_ITEMS.map((item) => {
            const count = item.id === 'ALL' ? (counts['ALL'] || 1) : (counts[item.id] || 0);
            const isAvailable = count > 0;

            return (
              <button
                key={item.id}
                onClick={() => handleItemClick(item)}
                aria-label={`${item.label} (${count} songs)`}
                className={isAvailable ? 'ios-pressable' : ''}
                style={{
                  gridColumn: `span ${item.cols}`,
                  height: 48,
                  borderRadius: 24,
                  backgroundColor: isAvailable
                    ? 'var(--color-primary)'
                    : 'rgba(0, 94, 155, 0.38)',
                  color: '#FFFFFF',
                  fontSize: item.id === 'ALL' ? '1rem' : item.id === 'mal' ? '0.95rem' : '1.2rem',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: isAvailable ? '0 2px 5px rgba(0, 0, 0, 0.15)' : 'none',
                  cursor: isAvailable ? 'pointer' : 'default',
                  border: 'none',
                  minWidth: 0,
                  padding: '0 4px',
                }}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </main>

      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
    </div>
  );
}
