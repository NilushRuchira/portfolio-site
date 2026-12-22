import type { CSSProperties } from 'react';

/** Splits text so that each letter can move on its own. Screen readers get the whole text once. */
export function Letters({ text, className }: { text: string; className: string }) {
  let index = 0;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(' ').map((word, w) => (
          <span key={w}>
            {w > 0 && ' '}
            <span className="inline-block whitespace-nowrap">
              {[...word].map((letter, i) => (
                <span key={i} className={className} style={{ '--i': index++ } as CSSProperties}>
                  {letter}
                </span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </>
  );
}
