import { profile } from '@/content/profile';
import { projects } from '@/content/projects';
import { ogSize, shareCard } from '@/lib/og';

export const alt = `A project by ${profile.name}`;
export const size = ogSize;
export const contentType = 'image/png';
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  return shareCard({ title: project?.name ?? profile.name, text: `By ${profile.name}, ${profile.role.toLowerCase()}` });
}
