import { randomBytes } from "crypto";
import nodemailer from "nodemailer";

const { GMAIL_USER, GMAIL_APP_PASSWORD } = process.env;

/** Sends a password reset link from the site's Gmail account. */
export async function sendResetEmail(to: string, url: string) {
  if (!GMAIL_USER || !GMAIL_APP_PASSWORD) {
    if (process.env.NODE_ENV !== "development") throw new Error("GMAIL_USER and GMAIL_APP_PASSWORD are not set");
    console.log(`No email account is set up, so here is the reset link: ${url}`);
    return;
  }

  const gmail = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    connectionTimeout: 15_000,
    socketTimeout: 15_000,
    // Google shows app passwords with spaces in them.
    auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD.replace(/\s/g, "") },
  });

  // Gmail groups emails with the same subject and folds away repeated text, which would hide the link.
  const request = randomBytes(2).toString("hex").toUpperCase();
  const link = url.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  await gmail.sendMail({
    from: { name: "Rewatched", address: GMAIL_USER },
    to,
    subject: `Reset your Rewatched password (request ${request})`,
    text: `Choose a new password for Rewatched:\n${url}\n\nThe link works once, for one hour. If you didn't ask for it, ignore this email and your password stays the same.`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:440px;margin:0 auto;padding:24px;color:#222;line-height:1.5">
        <h1 style="font-size:22px">Reset your password</h1>
        <p>Use the button below to choose a new password for Rewatched.</p>
        <table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0"><tr>
          <td bgcolor="#b91c22" style="border-radius:6px"><a href="${link}" style="display:inline-block;padding:12px 20px;color:#ffffff;font-weight:bold;text-decoration:none">Choose a new password</a></td>
        </tr></table>
        <p style="font-size:14px">Or open this link:<br><a href="${link}" style="color:#b91c22;word-break:break-all">${link}</a></p>
        <p style="color:#666;font-size:14px">The link works once, for one hour. If you didn't ask for it, ignore this email and your password stays the same.</p>
      </div>`,
  });
}
