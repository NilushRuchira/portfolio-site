import { profile } from '@/content/profile';
import { skillGroups } from '@/content/skills';
import { isReady } from '@/lib/placeholder';
import { siteUrl } from '@/lib/site';

/** Tells search engines who the site is about. Anything that is still a placeholder is left out. */
export function PersonData() {
  const { email, linkedin, github, location } = profile.contact;
  const links = [linkedin, github].filter(isReady);
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    url: siteUrl.href,
    image: new URL('/images/portrait.webp', siteUrl).href,
    jobTitle: profile.role,
    description: `${profile.intro} ${profile.tagline}`,
    worksFor: { '@type': 'Organization', name: profile.company },
    alumniOf: profile.education.map(({ school }) => ({ '@type': 'CollegeOrUniversity', name: school })),
    knowsAbout: skillGroups.flatMap((group) => group.skills),
    ...(isReady(email) && { email: `mailto:${email}` }),
    ...(isReady(location) && { homeLocation: { '@type': 'Place', name: location } }),
    ...(links.length > 0 && { sameAs: links }),
  };
  // "<" is escaped so that no text can close the script tag.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replaceAll('<', '\\u003c') }} />;
}
