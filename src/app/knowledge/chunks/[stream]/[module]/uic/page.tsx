import ModuleChunkCategoryClient from '../components/ModuleChunkCategoryClient';

type PageProps = {
  params: Promise<{ stream: string; module: string }>;
};

export default async function Page({ params }: PageProps) {
  const resolvedParams = await params;

  return (
    <ModuleChunkCategoryClient
      resolvedParams={{ ...resolvedParams, category: 'uic' }}
    />
  );
}
