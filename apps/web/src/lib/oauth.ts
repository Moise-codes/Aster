/**
 * Readable messages for the error codes Better Auth (or the provider itself)
 * puts in the URL when a Google or GitHub sign-in or connection fails.
 */
const messages: [RegExp, string][] = [
  [/access_denied|cancel/i, "Sign-in was cancelled."],
  [/account_not_linked/i, "That email already has an account. Sign in with your password, then connect the provider in Settings."],
  [/already_linked_to_different_user/i, "That account is already connected to a different Umuhanga user."],
  [/email_doesn.?t_match/i, "That account uses a different email address from this one."],
  [/email_not_found/i, "The provider didn't share an email address. Add a verified email to that account and try again."],
  [/state|restart_the_process/i, "The sign-in took too long or was opened in another tab. Please try again."],
  [/signup_disabled/i, "New accounts can't be created right now."],
  [/unable_to_link_account/i, "We couldn't connect that account. Please try again."],
];

export function oauthErrorMessage(code: string | null | undefined): string {
  if (!code) return "";
  return messages.find(([pattern]) => pattern.test(code))?.[1] ?? "We couldn't complete sign-in with that provider. Please try again.";
}
