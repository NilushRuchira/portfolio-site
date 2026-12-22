import { profile } from '@/content/profile';
import { ogSize, shareCard } from '@/lib/og';

export const alt = `${profile.name}, ${profile.role.toLowerCase()}`;
export const size = ogSize;
export const contentType = 'image/png';

export default function Image() {
  return shareCard({ title: profile.name, text: `${profile.role}. ${profile.tagline}` });
}
