import Image from 'next/image';
import { leadStyle, noteStyle, titleStyle } from '@/components/ui/styles';
import { caseStudies } from '@/content/case-studies';
import { pictureNote } from '@/content/projects';
import type { Project, ProjectSlug } from '@/content/types';
import { formatRange } from '@/lib/dates';
import { pageHeadings } from '@/mdx-components';

const backdrop: Record<ProjectSlug, string> = {
  'broker-management-system': 'bg-ink',
  'janashakthi-avo': 'bg-mist',
  'lolc-customer-portal': 'bg-cobalt',
  'base-neo': 'bg-lime',
};

/** isPage: this project is what the address is for, so its name is the page's main heading. */
export function ProjectDetails({ project, isPage }: { project: Project; isPage: boolean }) {
  const CaseStudy = caseStudies[project.slug];
  const Title = isPage ? 'h1' : 'h2';

  return (
    <article className="pb-8">
      <div className={backdrop[project.slug]}>
        <Image
          src={project.image.src}
          alt={project.image.alt}
          width={project.image.width}
          height={project.image.height}
          priority={isPage}
          sizes="(max-width: 719px) 100vw, 780px"
          className="block h-[clamp(180px,40cqw,380px)] w-full object-contain object-[right_bottom]"
        />
      </div>
      <div className="reveal-each grid gap-5 px-7 pt-7 phone:px-5">
        <Title className={titleStyle}>{project.name}</Title>
        <p className={`${leadStyle} max-w-[36em]`}>{project.summary}</p>
        <dl className="grid grid-cols-2 gap-5">
          <Fact name="When" value={formatRange(project.start, project.end)} />
          <Fact name="Stack" value={project.stack} />
        </dl>
        <CaseStudy components={isPage ? pageHeadings : {}} />
        {pictureNote && <p className={noteStyle}>{pictureNote}</p>}
      </div>
    </article>
  );
}

function Fact({ name, value }: { name: string; value: string }) {
  return (
    <div className="border-t-2 border-ink pt-2">
      <dt className={noteStyle}>{name}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  );
}
