export const SUBJECTS = ["freelance", "recruiting", "network", "question", "suggestion"] as const;
export type Subject = (typeof SUBJECTS)[number];

export const FIELDS = ["firstName", "lastName", "email", "subject", "message"] as const;
export type Field = (typeof FIELDS)[number];

/** Translation keys under `Contact.errors`. */
export type FieldError = "required" | "email" | "subject" | "tooShort" | "tooLong";

export type ContactValues = Record<Field, string>;

export type ContactState =
  | { status: "idle" }
  | { status: "success" }
  | { status: "invalid"; errors: Partial<Record<Field, FieldError>>; values: ContactValues }
  | { status: "error"; values: ContactValues };

export const LIMITS = {
  name: 60,
  email: 120,
  messageMin: 10,
  messageMax: 4000,
} as const;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const isSubject = (value: string): value is Subject => (SUBJECTS as readonly string[]).includes(value);

/** Same rules on the client (instant feedback) and in the server action (source of truth). */
export function validateContact(values: ContactValues): Partial<Record<Field, FieldError>> {
  const errors: Partial<Record<Field, FieldError>> = {};

  for (const key of ["firstName", "lastName"] as const) {
    if (!values[key]) errors[key] = "required";
    else if (values[key].length > LIMITS.name) errors[key] = "tooLong";
  }

  if (!values.email) errors.email = "required";
  else if (values.email.length > LIMITS.email || !EMAIL.test(values.email)) errors.email = "email";

  if (!isSubject(values.subject)) errors.subject = "subject";

  if (!values.message) errors.message = "required";
  else if (values.message.length < LIMITS.messageMin) errors.message = "tooShort";
  else if (values.message.length > LIMITS.messageMax) errors.message = "tooLong";

  return errors;
}
