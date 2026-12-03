/**
 * Frontend-only stand-ins for the API.
 *
 * Every call the UI makes to a server goes through this module, so the whole
 * frontend can be clicked through before the backend exists. Phase 3 replaces
 * these bodies with real requests; the signatures are the contract.
 */

/* eslint-disable @typescript-eslint/no-unused-vars -- stand-ins accept the real inputs */
const delay = (ms = 650) => new Promise((resolve) => setTimeout(resolve, ms));

export type SessionUser = { id: string; name: string; email: string };

export async function signIn(input: { email: string; password: string }): Promise<SessionUser> {
  await delay();
  const name = input.email.split("@")[0].replace(/[._-]+/g, " ");
  return { id: "preview-user", name: name.replace(/\b\w/g, (c) => c.toUpperCase()), email: input.email };
}

export async function signUp(input: { name: string; email: string; password: string }): Promise<SessionUser> {
  await delay();
  return { id: "preview-user", name: input.name, email: input.email };
}

export async function requestPasswordReset(_input: { email: string }): Promise<void> {
  await delay();
}

export async function joinReleaseList(_input: { email: string; platform: string }): Promise<void> {
  await delay();
}

export async function sendContactMessage(_input: {
  name: string;
  email: string;
  topic: string;
  message: string;
}): Promise<void> {
  await delay(900);
}
