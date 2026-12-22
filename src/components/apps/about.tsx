import Image from 'next/image';
import { OpenButton } from '@/components/os/open-button';
import { leadStyle, noteStyle, pillStyles, subheadStyle, titleStyle } from '@/components/ui/styles';
import { profile } from '@/content/profile';
import { skillGroups } from '@/content/skills';
import { isReady } from '@/lib/placeholder';

export const rowStyle = 'flex flex-wrap justify-between gap-x-4 gap-y-0.5 border-t border-line pt-[9px]';

export function About() {
  return (
    <article className="grid @min-[560px]:h-full @min-[560px]:grid-cols-[38cqw_minmax(0,1fr)]">
      <div className="flex h-[250px] items-end justify-center overflow-hidden bg-lime @min-[560px]:h-full">
        <Image
          src="/images/portrait.webp"
          alt={`Portrait of ${profile.name}`}
          width={1096}
          height={938}
          sizes="(max-width: 719px) 290px, 570px"
          className="-mx-[50%] h-60 max-h-full w-auto max-w-none @min-[560px]:h-[62cqw]"
        />
      </div>
      <div className="grid content-start gap-3.5 p-7 @min-[560px]:overflow-auto" tabIndex={0} role="region" aria-label="About Nilush">
        <h2 className={titleStyle}>{profile.name}</h2>
        <p className={leadStyle}>{profile.intro}</p>
        {profile.about.map((text) => (
          <p key={text}>{text}</p>
        ))}
        <h3 className={`${subheadStyle} mt-2.5`}>Education</h3>
        <ul className="grid gap-3.5">
          {profile.education.map((item) => (
            <li key={item.title} className={rowStyle}>
              {item.title}, {item.school}
            </li>
          ))}
        </ul>
        <h3 className={`${subheadStyle} mt-2.5`}>What I reach for</h3>
        <dl className="reveal-each grid gap-3.5">
          {skillGroups.map((group) => (
            <div key={group.use} className={rowStyle}>
              <dt className="text-soft">{group.use}</dt>
              <dd className="font-bold">{group.skills.join(', ')}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-2 flex flex-wrap items-center gap-2.5">
          <OpenButton program="experience" className={pillStyles.ink}>
            See my experience
          </OpenButton>
          {isReady(profile.cvFile) ? (
            <a href={profile.cvFile} download className={pillStyles.outline}>
              Download CV
            </a>
          ) : (
            <span className={noteStyle}>{profile.cvFile}</span>
          )}
        </div>
      </div>
    </article>
  );
}
