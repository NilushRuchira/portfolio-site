/** Shared by the form and the server, so both ask for the same things. */
export const limits = { name: 100, email: 200, messageMin: 10, message: 4000 } as const;

export const contactFields = ['name', 'email', 'message'] as const;
export type ContactField = (typeof contactFields)[number];
export type ContactErrors = Partial<Record<ContactField, string>>;

export const fieldMessages: Record<ContactField, string> = {
  name: 'Enter your name.',
  email: 'Enter your email address, like name@example.com.',
  message: `Write a message of at least ${limits.messageMin} characters.`,
};

export type ContactReply = { ok: true } | { ok: false; reason: 'fields'; errors: ContactErrors } | { ok: false; reason: 'blocked' | 'unavailable' };
