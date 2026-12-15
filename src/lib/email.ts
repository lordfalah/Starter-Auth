import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

const DEFAULT_FROM =
  process.env.EMAIL_FROM || "Auth Starter <onboarding@resend.dev>";

interface SendEmailValues {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

export async function sendEmail({ to, subject, text, html }: SendEmailValues) {
  await resend.emails.send({
    from: DEFAULT_FROM,
    to,
    subject,
    text,
    html,
  });
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

interface AuthEmailTemplateOptions {
  badge: string;
  title: string;
  name?: string | null;
  description: string;
  highlightLabel?: string;
  highlightValue?: string;
  buttonText: string;
  url: string;
  footerNote: string;
}

function buildAuthEmailHtml({
  badge,
  title,
  name,
  description,
  highlightLabel,
  highlightValue,
  buttonText,
  url,
  footerNote,
}: AuthEmailTemplateOptions): string {
  const safeName = name ? escapeHtml(name) : "there";
  const safeUrl = escapeHtml(url);

  const highlightBlock =
    highlightLabel && highlightValue
      ? `
        <div style="margin: 20px 0; padding: 12px 16px; background-color: #f4f4f5; border: 1px solid #e4e4e7; border-radius: 8px;">
          <div style="font-size: 12px; font-weight: 600; color: #71717a; text-transform: uppercase; letter-spacing: 0.04em;">
            ${escapeHtml(highlightLabel)}
          </div>
          <div style="margin-top: 4px; font-size: 14px; font-weight: 600; color: #18181b; word-break: break-all;">
            ${escapeHtml(highlightValue)}
          </div>
        </div>
      `
      : "";

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(title)}</title>
  </head>
  <body style="margin: 0; padding: 0; background-color: #f4f4f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #18181b;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding: 40px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 520px; background-color: #ffffff; border: 1px solid #e4e4e7; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);">
            <tr>
              <td style="padding: 24px 32px; background-color: #18181b; color: #ffffff;">
                <div style="font-size: 16px; font-weight: 700; letter-spacing: -0.01em;">
                  Auth Starter
                </div>
                <div style="margin-top: 6px; display: inline-block; padding: 3px 10px; font-size: 11px; font-weight: 600; background-color: rgba(255, 255, 255, 0.14); color: #f4f4f5; border-radius: 9999px;">
                  ${escapeHtml(badge)}
                </div>
              </td>
            </tr>
            <tr>
              <td style="padding: 32px;">
                <h1 style="margin: 0 0 12px; font-size: 20px; font-weight: 700; line-height: 1.3; color: #18181b;">
                  ${escapeHtml(title)}
                </h1>
                <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.6; color: #3f3f46;">
                  Hi ${safeName},
                </p>
                <p style="margin: 0 0 20px; font-size: 15px; line-height: 1.6; color: #3f3f46;">
                  ${escapeHtml(description)}
                </p>
                ${highlightBlock}
                <table role="presentation" cellspacing="0" cellpadding="0" style="margin: 24px 0;">
                  <tr>
                    <td align="center" style="border-radius: 8px; background-color: #18181b;">
                      <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" style="display: inline-block; padding: 12px 24px; font-size: 14px; font-weight: 600; color: #ffffff; text-decoration: none; border-radius: 8px;">
                        ${escapeHtml(buttonText)}
                      </a>
                    </td>
                  </tr>
                </table>
                <p style="margin: 24px 0 8px; font-size: 12px; color: #71717a;">
                  Or copy and paste this link into your browser:
                </p>
                <p style="margin: 0; padding: 10px 12px; background-color: #f4f4f5; border: 1px solid #e4e4e7; border-radius: 6px; font-size: 12px; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; color: #3f3f46; word-break: break-all;">
                  <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" style="color: #18181b; text-decoration: underline;">${safeUrl}</a>
                </p>
                <hr style="margin: 28px 0 20px; border: none; border-top: 1px solid #e4e4e7;" />
                <p style="margin: 0; font-size: 13px; line-height: 1.5; color: #71717a;">
                  ${escapeHtml(footerNote)}
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding: 16px 32px; background-color: #fafafa; border-top: 1px solid #e4e4e7; text-align: center;">
                <p style="margin: 0; font-size: 12px; color: #a1a1aa;">
                  Auth Starter Template &bull; Next.js &amp; Better Auth
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export async function sendResetPasswordEmail({
  to,
  name,
  url,
}: {
  to: string;
  name?: string | null;
  url: string;
}) {
  const subject = "Reset your password";
  const text = `Hi ${name || "there"},\n\nWe received a request to reset your password. Click the link below to choose a new password:\n${url}\n\nIf you didn't request this, you can safely ignore this email.`;
  const html = buildAuthEmailHtml({
    badge: "Password Reset",
    title: "Reset your password",
    name,
    description:
      "We received a request to reset the password for your account. Click the button below to set a new password.",
    buttonText: "Reset Password",
    url,
    footerNote:
      "If you did not request a password reset, no further action is required and you can safely ignore this email.",
  });

  await sendEmail({ to, subject, text, html });
}

export async function sendVerificationEmail({
  to,
  name,
  url,
}: {
  to: string;
  name?: string | null;
  url: string;
}) {
  const subject = "Verify your email address";
  const text = `Hi ${name || "there"},\n\nWelcome to Auth Starter! Please verify your email address by clicking the link below:\n${url}\n\nIf you didn't create an account, you can safely ignore this email.`;
  const html = buildAuthEmailHtml({
    badge: "Email Verification",
    title: "Verify your email address",
    name,
    description:
      "Thanks for signing up! Please confirm your email address by clicking the button below to activate all account features.",
    buttonText: "Verify Email",
    url,
    footerNote:
      "If you did not create an account, you can safely ignore this email.",
  });

  await sendEmail({ to, subject, text, html });
}

export async function sendChangeEmailConfirmation({
  to,
  name,
  newEmail,
  url,
}: {
  to: string;
  name?: string | null;
  newEmail: string;
  url: string;
}) {
  const subject = "Approve email change";
  const text = `Hi ${name || "there"},\n\nWe received a request to change your email address to ${newEmail}. Click the link below to approve this change:\n${url}\n\nIf you didn't request this, please secure your account immediately.`;
  const html = buildAuthEmailHtml({
    badge: "Security Notice",
    title: "Approve email address change",
    name,
    description:
      "We received a request to update the email address associated with your account. Review the new email below and click the button to approve.",
    highlightLabel: "New Email Address",
    highlightValue: newEmail,
    buttonText: "Approve Email Change",
    url,
    footerNote:
      "If you did not request this email change, please ignore this email and update your password immediately.",
  });

  await sendEmail({ to, subject, text, html });
}
