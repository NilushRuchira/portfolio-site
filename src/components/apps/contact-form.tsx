'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useSystem } from '@/components/os/system';
import { pillStyles } from '@/components/ui/styles';
import { cn } from '@/lib/cn';
import { contactFields, fieldMessages, limits, type ContactErrors, type ContactField, type ContactReply } from '@/lib/contact';

type Status = 'idle' | 'sending' | 'sent' | 'blocked' | 'unavailable';

const labels: Record<ContactField, string> = { name: 'Name', email: 'Email', message: 'Message' };
const box = 'w-full rounded-[22px] border-2 border-soft bg-mist px-[18px] text-ink aria-invalid:border-ink aria-invalid:bg-white';

let protection: Promise<void> | null = null;
/** The bot check is only fetched once someone opens the form. It adds itself to requests to /api/contact. */
const loadProtection = async () => {
  if (!process.env.ON_VERCEL) return;
  protection ??= import('botid/client/core').then(({ initBotId }) => initBotId({ protect: [{ path: '/api/contact', method: 'POST' }] }));
  await protection;
};

const patience = 20_000;

async function post(data: Record<string, string>): Promise<ContactReply> {
  const answer = fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  // The bot check waits inside fetch, where an abort signal does not reach it. A blocked check would otherwise wait forever.
  const tooLate = new Promise<never>((_, reject) => setTimeout(() => reject(new Error('No answer')), patience));
  return (await Promise.race([answer, tooLate])).json() as Promise<ContactReply>;
}

export function ContactForm({ email }: { email: string | null }) {
  const { windows } = useSystem();
  const isOpen = windows.some((w) => w.key === 'contact');
  const form = useRef<HTMLFormElement>(null);
  const result = useRef<HTMLParagraphElement>(null);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>('idle');

  useEffect(() => {
    // Without the check the server still refuses bots, so a failed download must not break the form.
    if (isOpen) loadProtection().catch(() => undefined);
  }, [isOpen]);

  useEffect(() => {
    if (status === 'sent' || status === 'blocked' || status === 'unavailable') result.current?.focus();
  }, [status]);

  const showErrors = (found: ContactErrors) => {
    setErrors(found);
    const first = contactFields.find((name) => found[name]);
    if (first) (form.current?.elements.namedItem(first) as HTMLElement | null)?.focus();
  };

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'sending') return;
    const target = event.currentTarget;
    const data = Object.fromEntries(new FormData(target)) as Record<string, string>;

    const found: ContactErrors = {};
    for (const name of contactFields) {
      const field = target.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement;
      const tooShort = (data[name] ?? '').trim().length < (name === 'message' ? limits.messageMin : 1);
      if (!field.validity.valid || tooShort) found[name] = fieldMessages[name];
    }
    if (Object.keys(found).length) return showErrors(found);

    setErrors({});
    setStatus('sending');
    try {
      const reply = await post(data);
      if (reply.ok) {
        target.reset();
        setStatus('sent');
      } else if (reply.reason === 'fields') {
        setStatus('idle');
        showErrors(reply.errors);
      } else setStatus(reply.reason);
    } catch {
      setStatus('unavailable');
    }
  }

  const otherWay = email ? ` You can also write to ${email}.` : '';
  const message = {
    idle: '',
    sending: '',
    sent: 'Thank you. Your message is on its way.',
    blocked: `Your message was not sent, because it looked automated. Reload the page and try again.${otherWay}`,
    unavailable: `Your message was not sent. What you wrote is still here, so please try again in a moment.${otherWay}`,
  }[status];

  return (
    <form ref={form} onSubmit={send} noValidate aria-label="Send a message" className="mt-2 grid gap-4 border-t-2 border-ink pt-5">
      {contactFields.map((name) => {
        const shared = {
          id: `contact-${name}`,
          name,
          required: true,
          maxLength: limits[name],
          autoComplete: name === 'message' ? 'off' : name,
          'aria-invalid': Boolean(errors[name]),
          'aria-describedby': errors[name] ? `contact-${name}-error` : undefined,
        };
        return (
          <div key={name} className="grid gap-1.5">
            <label htmlFor={shared.id} className="font-semibold">
              {labels[name]}
            </label>
            {name === 'message' ? (
              <textarea {...shared} rows={4} className={cn(box, 'resize-y py-3')} />
            ) : (
              <input {...shared} type={name === 'email' ? 'email' : 'text'} className={cn(box, 'h-11')} />
            )}
            {errors[name] && (
              <p id={`contact-${name}-error`} className="font-semibold">
                {errors[name]}
              </p>
            )}
          </div>
        );
      })}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website">Leave this empty</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <button type="submit" disabled={status === 'sending'} className={cn(pillStyles.ink, 'justify-self-start')}>
        {status === 'sending' ? 'Sending' : 'Send message'}
      </button>
      <p
        ref={result}
        role="status"
        tabIndex={-1}
        className={cn('rounded-chip px-3.5 font-semibold', message && 'py-3', status === 'sent' ? 'bg-lime' : 'bg-coral', !message && 'sr-only')}
      >
        {message}
      </p>
    </form>
  );
}
