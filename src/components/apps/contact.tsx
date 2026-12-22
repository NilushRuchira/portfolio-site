import { titleStyle } from '@/components/ui/styles';
import { profile } from '@/content/profile';
import { isReady } from '@/lib/placeholder';
import { rowStyle } from './about';
import { ContactForm } from './contact-form';

export function Contact() {
  const { email, linkedin, github, location } = profile.contact;
  const rows = [
    { name: 'Email', value: email, href: `mailto:${email}` },
    { name: 'LinkedIn', value: linkedin, href: linkedin },
    { name: 'GitHub', value: github, href: github },
    { name: 'Location', value: location, href: null },
  ];

  return (
    <article className="grid gap-3.5 p-7 phone:p-5">
      <h2 className={`${titleStyle} mb-2.5`}>Let&rsquo;s build the next one.</h2>
      <dl className="grid gap-3.5">
        {rows.map((row) => (
          <div key={row.name} className={rowStyle}>
            <dt className="text-soft">{row.name}</dt>
            <dd className="font-bold wrap-anywhere">
              {row.href && isReady(row.value) ? (
                <a href={row.href} className="underline underline-offset-[3px]" {...(row.name === 'Email' ? {} : { target: '_blank', rel: 'noopener noreferrer' })}>
                  {row.value.replace(/^https?:\/\/(www\.)?/, '')}
                </a>
              ) : (
                row.value
              )}
            </dd>
          </div>
        ))}
      </dl>
      <ContactForm email={isReady(email) ? email : null} />
    </article>
  );
}
