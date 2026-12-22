'use client';

import Image from 'next/image';
import { useState, type FormEvent } from 'react';
import { OpenButton, ProjectLink } from '@/components/os/open-button';
import { useSystem } from '@/components/os/system';
import { LineIcon } from '@/components/ui/icons';
import { leadStyle, pillStyles } from '@/components/ui/styles';
import { bookmarks } from '@/content/bookmarks';
import { projects } from '@/content/projects';

const startPage = 'nilush://start';
const roundButton = 'grid size-11 flex-none place-items-center rounded-full hover:bg-mist disabled:pointer-events-none disabled:opacity-30 [&_svg]:w-5';

/** Turns what was typed into an address: a site, or a web search. */
export function toAddress(typed: string): string | null {
  const text = typed.trim();
  if (!text) return null;
  if (text.startsWith('nilush://')) return text;
  const looksLikeSite = /^https?:\/\//i.test(text) || /^[^\s/]+\.[^\s]{2,}$/.test(text);
  try {
    const url = new URL(looksLikeSite ? (/^https?:/i.test(text) ? text : `https://${text}`) : `https://duckduckgo.com/?q=${encodeURIComponent(text)}`);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null;
  }
}

export function Browser() {
  const { windows } = useSystem();
  const window = windows.find((w) => w.key === 'browser');
  const request = `${window?.asked}:${window?.target ?? ''}`;
  const asked = window?.target ? toAddress(window.target) : null;
  const [visited, setVisited] = useState({ pages: asked ? [startPage, asked] : [startPage], at: asked ? 1 : 0 });
  const [handled, setHandled] = useState(request);
  const [draft, setDraft] = useState<string | null>(null);
  const address = visited.pages[visited.at] ?? startPage;

  const go = (typed: string) => {
    const next = toAddress(typed);
    if (!next) return;
    setDraft(null);
    setVisited(({ pages, at }) => ({ pages: [...pages.slice(0, at + 1), next], at: at + 1 }));
  };
  const step = (by: number) => {
    setDraft(null);
    setVisited(({ pages, at }) => ({ pages, at: at + by }));
  };
  // The terminal asked for a page while this window was already open.
  if (request !== handled) {
    setHandled(request);
    if (window?.target) go(window.target);
  }

  const submit = (event: FormEvent) => {
    event.preventDefault();
    go(draft ?? address);
  };

  return (
    <div className="flex h-full flex-col">
      <form onSubmit={submit} className="flex flex-none gap-1.5 border-b border-line p-2">
        <button type="button" className={roundButton} aria-label="Back" title="Back" disabled={visited.at === 0} onClick={() => step(-1)}>
          <LineIcon name="back" />
        </button>
        <button type="button" className={`${roundButton} phone:hidden`} aria-label="Forward" title="Forward" disabled={visited.at === visited.pages.length - 1} onClick={() => step(1)}>
          <LineIcon name="forward" />
        </button>
        <button type="button" className={roundButton} aria-label="Start page" title="Start page" onClick={() => go(startPage)}>
          <LineIcon name="home" />
        </button>
        <input
          data-autofocus
          aria-label="Address"
          value={draft ?? address}
          onChange={(event) => setDraft(event.target.value)}
          onFocus={(event) => event.target.select()}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          enterKeyHint="go"
          className="h-11 flex-1 rounded-[22px] bg-mist px-[18px]"
        />
        <button type="submit" className={`${pillStyles.ink} phone:hidden`}>
          Go
        </button>
      </form>
      {address.startsWith('nilush://') ? <InnerPage address={address} go={go} /> : <Site key={address} address={address} />}
    </div>
  );
}

function InnerPage({ address, go }: { address: string; go: (address: string) => void }) {
  const project = projects.find((p) => address === `nilush://${p.command}`);

  if (project)
    return (
      <div className="min-h-0 flex-1 overflow-auto" tabIndex={0} role="region" aria-label={project.name}>
        <Image src={project.image.src} alt={project.image.alt} width={project.image.width} height={project.image.height} sizes="900px" className="h-[44cqw] w-full bg-mist object-contain" />
        <div className="grid justify-items-start gap-5 p-8 phone:p-5">
          <h2 className="text-[44px] font-extrabold phone:text-[32px]">{project.name}</h2>
          <p className={leadStyle}>{project.summary}</p>
          <ProjectLink slug={project.slug} className={pillStyles.ink}>
            Open the project
          </ProjectLink>
        </div>
      </div>
    );

  return (
    <div className="grid min-h-0 flex-1 content-start gap-5 overflow-auto p-8 phone:p-5" tabIndex={0} role="region" aria-label="Start page">
      <h2 className="text-[44px] font-extrabold">Where to?</h2>
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-x-5 gap-y-6">
        {projects.map((p) => (
          <li key={p.slug}>
            <button type="button" className="group w-full text-left" onClick={() => go(`nilush://${p.command}`)}>
              <Image src={p.image.src} alt="" width={p.image.width} height={p.image.height} sizes="220px" className="mb-2 aspect-[16/10] w-full rounded-card object-cover object-[right_top]" />
              <span className="block text-[15px] leading-tight font-bold underline-offset-[3px] group-hover:underline">{p.name}</span>
            </button>
          </li>
        ))}
      </ul>
      <h3 className="text-xl font-bold tracking-[-0.02em]">Out on the web</h3>
      <div className="flex flex-wrap gap-2">
        {bookmarks.map((bookmark) => (
          <button key={bookmark.url} type="button" className={pillStyles.outline} onClick={() => go(bookmark.url)}>
            {bookmark.name}
          </button>
        ))}
        <OpenButton program="contact" className={pillStyles.ink}>
          Contact me
        </OpenButton>
      </div>
    </div>
  );
}

/** Another website, boxed in. Sites decide for themselves whether they may be shown like this, and the page is not told. */
function Site({ address }: { address: string }) {
  const url = new URL(address);
  const isThisSite = url.host === location.host;
  return (
    <>
      <div className="flex flex-none items-center gap-3.5 bg-mist px-3 py-2 text-sm">
        <p className="flex-1">Blank page? {url.host} may not allow being shown inside another site.</p>
        <a href={address} target="_blank" rel="noopener noreferrer" className={pillStyles.ink}>
          Open in a new tab
        </a>
      </div>
      <iframe
        src={address}
        title={url.host}
        // A page from this site must not get its own origin, or it could reach out of the box.
        sandbox={`allow-scripts allow-forms allow-popups${isThisSite ? '' : ' allow-same-origin'}`}
        referrerPolicy="no-referrer"
        className="min-h-0 w-full flex-1 bg-white"
      />
    </>
  );
}
