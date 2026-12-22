import type { MDXComponents } from 'mdx/types';
import { subheadStyle } from '@/components/ui/styles';

const headingStyle = `${subheadStyle} mt-1 -mb-3.5`;

/** In a window the project's name is a second-level heading, so the case study starts one below it. */
const components: MDXComponents = {
  h2: ({ children }) => <h3 className={headingStyle}>{children}</h3>,
  h3: ({ children }) => <h4 className="-mb-3.5 font-bold">{children}</h4>,
  p: ({ children }) => <p className="max-w-[62ch]">{children}</p>,
  ul: ({ children }) => <ul className="grid max-w-[62ch] list-disc gap-1.5 pl-5">{children}</ul>,
  ol: ({ children }) => <ol className="grid max-w-[62ch] list-decimal gap-1.5 pl-5">{children}</ol>,
  a: ({ children, href }) => (
    <a href={href} className="font-semibold underline underline-offset-[3px]">
      {children}
    </a>
  ),
};

/** On a project's own page its name is the main heading, so everything moves up a level. */
export const pageHeadings: MDXComponents = {
  h2: ({ children }) => <h2 className={headingStyle}>{children}</h2>,
  h3: ({ children }) => <h3 className="-mb-3.5 font-bold">{children}</h3>,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
