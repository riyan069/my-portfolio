/** Shared contact-form contract: validated identically on client and server. */

export type ContactInput = {
  name: string;
  email: string;
  message: string;
  /** Honeypot — must stay empty. */
  company: string;
  /** ms timestamp when the form was rendered (time-trap). */
  startedAt: number;
};

export type ContactErrors = Partial<Record<"name" | "email" | "message", string>>;

export const LIMITS = { name: 100, email: 200, message: 5000, minMessage: 10 } as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContact(input: Pick<ContactInput, "name" | "email" | "message">): ContactErrors {
  const errors: ContactErrors = {};
  const name = input.name.trim();
  const email = input.email.trim();
  const message = input.message.trim();
  if (!name) errors.name = "Please tell me your name.";
  else if (name.length > LIMITS.name) errors.name = "That name is a little long.";
  if (!email) errors.email = "I need an email to reply to.";
  else if (email.length > LIMITS.email || !EMAIL_RE.test(email)) errors.email = "That email doesn't look right.";
  if (message.length < LIMITS.minMessage)
    errors.message = `A few more words, please (at least ${LIMITS.minMessage} characters).`;
  else if (message.length > LIMITS.message) errors.message = `Please keep it under ${LIMITS.message} characters.`;
  return errors;
}
