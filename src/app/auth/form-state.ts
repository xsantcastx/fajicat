/**
 * What the login and sign-up actions hand back when they fail: the message,
 * plus what the person typed so the form is not wiped. Never the password.
 */
export type AuthFormState = {
  error: string | null;
  values: { email?: string; full_name?: string; phone?: string };
};

export const EMPTY_AUTH_FORM: AuthFormState = { error: null, values: {} };
