import StoreLayoutChrome from '@/features/store/components/StoreLayoutChrome';

interface Props {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}

export default async function StoreLayout({ children, params }: Props) {
  const { slug } = await params;

  return <StoreLayoutChrome slug={slug}>{children}</StoreLayoutChrome>;
}
