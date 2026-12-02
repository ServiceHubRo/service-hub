/**
 * The link in the email that confirms a new account carries a session in its address
 * (`#access_token=…&type=signup`). Opening it must only confirm the email — Supabase has done that
 * by the time the link lands — and send the person to sign in (Eduard, 2 Dec 2026: „după confirmare
 * te duce direct în cont; trebuie să te ducă să te loghezi”). Links for a new password, a new email
 * address, Google and Apple carry other types (or none) and are not touched.
 */
export function isSignupConfirmation(hash: string): boolean {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  return params.get('type') === 'signup' && !params.has('error') && !params.has('error_code');
}
