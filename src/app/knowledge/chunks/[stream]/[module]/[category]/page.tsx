import ModuleChunkCategoryClient from './ModuleChunkCategoryClient';

type PageProps = {
  params: Promise<{ stream: string; module: string; category: string }>;
};

export default async function Page({ params }: PageProps) {
  const resolvedParams = await params;

  return <ModuleChunkCategoryClient resolvedParams={resolvedParams} />;
}
