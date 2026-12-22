import Image from 'next/image';
import { ProjectLink } from '@/components/os/open-button';
import { noteStyle } from '@/components/ui/styles';
import { pictureNote, projects } from '@/content/projects';
import { formatRange } from '@/lib/dates';

export function ProjectList() {
  return (
    <div className="p-6">
      <ul className="grid grid-cols-2 gap-x-3.5 gap-y-5 @min-[560px]:gap-x-5 @min-[560px]:gap-y-6">
        {projects.map((project) => (
          <li key={project.slug} className="reveal">
            <ProjectLink slug={project.slug} className="group grid content-start gap-0.5">
              <Image
                src={project.image.src}
                alt=""
                width={project.image.width}
                height={project.image.height}
                sizes="(max-width: 719px) 45vw, 350px"
                className="mb-2 aspect-[16/10] w-full rounded-card object-cover object-[right_top]"
              />
              <h2 className="text-base leading-tight font-bold tracking-[-0.02em] underline-offset-[3px] group-hover:underline @min-[560px]:text-lg">{project.name}</h2>
              <span className={noteStyle}>{formatRange(project.start, project.end)}</span>
            </ProjectLink>
          </li>
        ))}
      </ul>
      {pictureNote && <p className={`${noteStyle} mt-6`}>{pictureNote}</p>}
    </div>
  );
}
