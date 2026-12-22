import { subheadStyle } from '@/components/ui/styles';
import { jobs } from '@/content/experience';
import { profile } from '@/content/profile';
import { countMonths, formatMonth, formatRange, formatSpan } from '@/lib/dates';

/** Built with the page, so the running totals refresh when the page does (see revalidate in app/page.tsx). */
export function Experience() {
  const first = jobs.at(-1);
  if (!first) return null;
  const total = countMonths(first.start, null);

  return (
    <article className="p-7 phone:p-5">
      <h2 className="sr-only">Experience at {profile.company}</h2>
      <div className="mb-7 flex flex-wrap items-end gap-x-6 gap-y-2">
        <p className="text-[clamp(48px,11cqw,84px)] leading-[.9] font-extrabold tracking-[-0.05em]">{formatSpan(total)}</p>
        <p className="max-w-[30em] flex-[1_1_240px] font-medium">Uptime at EchonLabs since December 2022, from trainee to senior in under three years.</p>
      </div>
      <ol>
        {jobs.map((job) => {
          const before = countMonths(first.start, job.start) - 1;
          const months = countMonths(job.start, job.end);
          return (
            <li key={job.start} className="reveal grid gap-[9px] border-t-2 border-ink pt-3.5 pb-5">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3.5 gap-y-0.5 @min-[560px]:grid-cols-[auto_minmax(0,1fr)_auto]">
                <h3 className={subheadStyle}>{job.title}</h3>
                <p className="text-[15px] text-soft @max-[560px]:col-span-2 @max-[560px]:row-start-2">
                  {job.end ? formatRange(job.start, job.end) : `Running since ${formatMonth(job.start)}`}
                </p>
                <p className="font-bold whitespace-nowrap tabular-nums">{formatSpan(months)}</p>
              </div>
              <div aria-hidden="true" className="relative h-4 rounded-sm bg-mist">
                <div
                  className={`reveal-bar absolute inset-y-0 rounded-sm ${job.end ? 'bg-ink' : 'bg-coral'}`}
                  style={{ left: `${(before / total) * 100}%`, width: `${Math.max(2, Math.min(100 - (before / total) * 100, (months / total) * 100))}%` }}
                />
              </div>
              <p>{job.summary}</p>
            </li>
          );
        })}
      </ol>
    </article>
  );
}
