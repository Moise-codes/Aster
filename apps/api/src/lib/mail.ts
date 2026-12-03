import nodemailer, { type Transporter } from "nodemailer";

import { env, isProduction } from "../env";
import { log } from "./logger";

let transport: Transporter | null = null;
function transporter() {
  if (!env.SMTP_URL) return null;
  transport ??= nodemailer.createTransport(env.SMTP_URL);
  return transport;
}

type Mail = { to: string; subject: string; text: string; html: string; replyTo?: string };

/** Sends through SMTP when configured. Without SMTP, development logs the message so links stay usable. */
export async function sendMail(mail: Mail) {
  const smtp = transporter();
  if (!smtp) {
    if (isProduction) log.warn("email not sent: SMTP_URL is not configured", { subject: mail.subject });
    else log.info("email (not sent, SMTP_URL is not set)", { to: mail.to, subject: mail.subject, text: mail.text });
    return;
  }
  try {
    await smtp.sendMail({ from: env.MAIL_FROM, ...mail });
  } catch (error) {
    log.error("email failed", { subject: mail.subject, error: String(error) });
    throw error;
  }
}

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** One plain layout for every email: readable in any client, no images or tracking. */
function layout({ heading, body, action }: { heading: string; body: string; action?: { label: string; url: string } }) {
  const button = action
    ? `<p style="margin:28px 0"><a href="${escape(action.url)}" style="background:#e8b931;color:#1a1712;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:600;display:inline-block">${escape(action.label)}</a></p>
       <p style="color:#6b665c;font-size:13px">Or paste this link into your browser:<br><span style="word-break:break-all">${escape(action.url)}</span></p>`
    : "";
  return `<!doctype html><html><body style="margin:0;background:#f6f4ef;font-family:-apple-system,Segoe UI,Inter,Arial,sans-serif;color:#1a1712">
  <div style="max-width:520px;margin:0 auto;padding:40px 24px">
    <p style="font-weight:600;font-size:15px;margin:0 0 28px">Umuhanga</p>
    <h1 style="font-size:22px;font-weight:600;margin:0 0 12px">${escape(heading)}</h1>
    <div style="font-size:15px;line-height:1.6;color:#3d392f">${body}</div>
    ${button}
    <p style="color:#9a9488;font-size:12px;margin-top:40px">You received this because of activity on your Umuhanga account. If it wasn't you, you can ignore this email.</p>
  </div></body></html>`;
}

export const emails = {
  resetPassword: (to: string, name: string, url: string) =>
    sendMail({
      to,
      subject: "Reset your Umuhanga password",
      text: `Hi ${name},\n\nUse this link to choose a new password. It expires in 30 minutes.\n\n${url}\n\nIf you didn't ask for this, ignore this email.`,
      html: layout({
        heading: "Reset your password",
        body: `<p>Hi ${escape(name)}, use the button below to choose a new password. The link expires in 30 minutes.</p>`,
        action: { label: "Choose a new password", url },
      }),
    }),

  verifyEmail: (to: string, name: string, url: string) =>
    sendMail({
      to,
      subject: "Confirm your email for Umuhanga",
      text: `Hi ${name},\n\nConfirm your email address with this link:\n\n${url}`,
      html: layout({
        heading: "Confirm your email",
        body: `<p>Hi ${escape(name)}, confirm this address so we can reach you about your account.</p>`,
        action: { label: "Confirm email", url },
      }),
    }),

  contactNotice: (input: { name: string; email: string; topic: string; message: string }) =>
    env.CONTACT_INBOX
      ? sendMail({
          to: env.CONTACT_INBOX,
          replyTo: input.email,
          subject: `[${input.topic}] Message from ${input.name}`,
          text: `${input.name} <${input.email}> wrote:\n\n${input.message}`,
          html: layout({
            heading: `New ${input.topic} message`,
            body: `<p><strong>${escape(input.name)}</strong> &lt;${escape(input.email)}&gt; wrote:</p><p style="white-space:pre-wrap">${escape(input.message)}</p>`,
          }),
        })
      : Promise.resolve(),
};
