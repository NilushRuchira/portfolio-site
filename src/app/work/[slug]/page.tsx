import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Desktop } from '@/components/os/desktop';
import { projectKey } from '@/components/os/programs';
import { SystemProvider } from '@/components/os/system';
import { projects } from '@/content/projects';

export const dynamicParams = false;
export const revalidate = 86400;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<'/work/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) return {};
  const url = `/work/${slug}`;
  return { title: project.name, description: project.summary, alternates: { canonical: url }, openGraph: { type: 'article', title: project.name, description: project.summary, url } };
}

/** The desktop with one project already open and filling it. */
export default async function ProjectPage({ params }: PageProps<'/work/[slug]'>) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();
  return (
    <SystemProvider opened={projectKey(project.slug)}>
      <Desktop page={project.slug} />
    </SystemProvider>
  );
}
