import Image from 'next/image';
import type { ReactNode } from 'react';
import { About } from '@/components/apps/about';
import { Contact } from '@/components/apps/contact';
import { Experience } from '@/components/apps/experience';
import { ProjectDetails } from '@/components/apps/project-details';
import { ProjectList } from '@/components/apps/project-list';
import { pillStyles } from '@/components/ui/styles';
import { profile } from '@/content/profile';
import { projects } from '@/content/projects';
import type { ProjectSlug } from '@/content/types';
import { DesktopFrame } from './desktop-frame';
import { Dock } from './dock';
import { OnDemandWindows } from './on-demand-windows';
import { OpenButton, ProjectLink } from './open-button';
import { TopBar } from './top-bar';
import { Window } from './window';

/** page: the project this address is for, if any. Its name is then the page's main heading. */
export function Desktop({ page }: { page?: ProjectSlug }) {
  const details = Object.fromEntries(
    projects.map((project) => [project.slug, <ProjectDetails key={project.slug} project={project} isPage={project.slug === page} />]),
  ) as Record<ProjectSlug, ReactNode>;
  const Name = page ? 'p' : 'h1';

  return (
    <DesktopFrame always={Boolean(page)}>
      <TopBar shutDownTo={page ? '/' : '#top'} />
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <div className="wallpaper absolute inset-0 compact:[--name:32vw] compact:[--photo:min(78.7vw,479px)] compact:bg-[linear-gradient(var(--color-lime)_calc(18px+var(--name)+var(--photo)),#fff_0)] short-phone:[--photo:60vw]">
          <Name className="absolute inset-x-0 top-[2.5vh] text-center text-[13.2vw] leading-[.95] font-extrabold tracking-[-0.055em] whitespace-nowrap compact:top-[18px] compact:left-5 compact:text-left compact:text-[23vw] compact:leading-[.86] compact:whitespace-normal">
            {profile.name}
          </Name>
          <Image
            src="/images/portrait.webp"
            alt={`Portrait of ${profile.name}`}
            width={1096}
            height={938}
            sizes="(max-width: 719px) 92vw, 60vw"
            className="absolute bottom-0 left-1/2 h-[min(74%,max(50vw,480px))] w-auto max-w-none -translate-x-1/2 compact:top-[calc(18px+var(--name))] compact:bottom-auto compact:h-(--photo)"
          />
          <div className="absolute top-[47%] left-[max(4vw,20px)] w-[min(25vw,330px)] compact:inset-x-5 compact:top-[calc(18px+var(--name)+var(--photo)+16px)] compact:w-auto">
            <p className="text-[clamp(18px,1.9vw,28px)] leading-[1.16] font-bold tracking-[-0.025em] compact:text-[21px] short-phone:text-lg">
              {profile.role}. {profile.tagline}
            </p>
            <div className="mt-[22px] flex flex-wrap items-center gap-2.5 compact:mt-3.5">
              <OpenButton program="contact" className={pillStyles.ink}>
                Contact me
              </OpenButton>
              <OpenButton program="about" className={pillStyles.outline}>
                CV
              </OpenButton>
              <span className="hidden compact:contents">
                <OpenButton program="projects" className={pillStyles.outline}>
                  Projects
                </OpenButton>
              </span>
            </div>
          </div>
          <ul className="absolute right-[max(3vw,16px)] bottom-[118px] grid w-[min(25vw,330px)] grid-cols-2 gap-4 compact:hidden">
            {projects.map((project) => (
              <li key={project.slug}>
                <ProjectLink slug={project.slug} className="group block text-sm leading-tight font-semibold">
                  <Image
                    src={project.image.src}
                    alt=""
                    width={project.image.width}
                    height={project.image.height}
                    sizes="165px"
                    className="mb-[7px] aspect-[4/3] w-full rounded-card object-cover object-right shadow-[0_0_0_2px_var(--color-ink)] transition-transform duration-[400ms] ease-out-expo group-hover:-translate-y-[5px]"
                  />
                  <span className="underline-offset-[3px] group-hover:underline">{project.shortName}</span>
                </ProjectLink>
              </li>
            ))}
          </ul>
        </div>

        <Window id="projects" title="Projects">
          <ProjectList />
        </Window>
        <Window id="about" title="About me">
          <About />
        </Window>
        <Window id="experience" title="Experience" isReading>
          <Experience />
        </Window>
        <Window id="contact" title="Contact">
          <Contact />
        </Window>
        <OnDemandWindows details={details} />
      </div>
      <Dock />
    </DesktopFrame>
  );
}
