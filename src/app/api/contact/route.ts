import { checkBotId } from 'botid/server';
import { Resend } from 'resend';
import { z } from 'zod';
import { fieldMessages, limits, type ContactErrors, type ContactField, type ContactReply } from '@/lib/contact';

const oneLine = (max: number) => z.string().trim().min(1).max(max).regex(/^[^\r\n]*$/);

const Message = z.object({
  name: oneLine(limits.name),
  email: oneLine(limits.email).pipe(z.email()),
  message: z.string().trim().min(limits.messageMin).max(limits.message),
  /** Hidden from people. Only a bot fills it in. */
  website: z.string().max(500).optional(),
});

const reply = (body: ContactReply, status: number) => Response.json(body, { status });

export async function POST(request: Request): Promise<Response> {
  const size = Number(request.headers.get('content-length') ?? 0);
  if (size > 20_000) return reply({ ok: false, reason: 'blocked' }, 413);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return reply({ ok: false, reason: 'blocked' }, 400);
  }

  const parsed = Message.safeParse(body);
  if (!parsed.success) {
    const errors: ContactErrors = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (typeof field === 'string' && field in fieldMessages) errors[field as ContactField] = fieldMessages[field as ContactField];
    }
    return reply({ ok: false, reason: 'fields', errors }, 422);
  }

  const { name, email, message, website } = parsed.data;
  // Tell the bot it worked, so it does not try another way.
  if (website) return reply({ ok: true }, 200);

  const { RESEND_API_KEY, CONTACT_TO, CONTACT_FROM } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO || !CONTACT_FROM) {
    console.error('Contact form: set RESEND_API_KEY, CONTACT_TO and CONTACT_FROM.');
    return reply({ ok: false, reason: 'unavailable' }, 503);
  }

  try {
    if (process.env.ON_VERCEL && (await checkBotId()).isBot) return reply({ ok: false, reason: 'blocked' }, 403);

    const { error } = await new Resend(RESEND_API_KEY).emails.send({
      from: CONTACT_FROM,
      to: CONTACT_TO,
      replyTo: email,
      subject: `Portfolio message from ${name}`,
      text: `${message}\n\n${name}\n${email}`,
    });
    if (error) throw new Error(error.message);
    return reply({ ok: true }, 200);
  } catch (error) {
    console.error('Contact form: the message was not sent.', error instanceof Error ? error.message : error);
    return reply({ ok: false, reason: 'unavailable' }, 502);
  }
}
