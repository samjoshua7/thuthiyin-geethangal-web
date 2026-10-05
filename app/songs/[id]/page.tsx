import LyricsReaderClient from './LyricsReaderClient';

export function generateStaticParams() {
  return [{ id: '_shell_' }];
}

export const dynamicParams = true;

interface PageProps {
  params: {
    id: string;
  };
}

export default function LyricsReaderPage({ params }: PageProps) {
  return <LyricsReaderClient id={params?.id} />;
}
