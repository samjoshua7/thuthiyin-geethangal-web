import SheetDetailClient from './SheetDetailClient';

export function generateStaticParams() {
  return [{ id: '_shell_' }];
}

export const dynamicParams = true;

interface PageProps {
  params: {
    id: string;
  };
}

export default function SheetDetailPage({ params }: PageProps) {
  return <SheetDetailClient id={params?.id} />;
}
