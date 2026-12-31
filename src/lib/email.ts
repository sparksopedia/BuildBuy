import { Resend } from "resend";

let resendClient: Resend | null = null;

function getResend(): Resend {
  if (!resendClient) {
    resendClient = new Resend(process.env.RESEND_API_KEY);
  }
  return resendClient;
}

const FROM =
  process.env.RESEND_FROM_EMAIL || "Build or Buy <info@buildorbuy.app>";

export async function sendPasswordResetEmail(
  to: string,
  name: string,
  resetUrl: string
): Promise<boolean> {
  const resend = getResend();
  const { error } = await resend.emails.send({
    from: FROM,
    to,
    subject: "Reset your Build or Buy password",
    html: `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 560px; margin: 0 auto; padding: 32px 16px; color: #1E293B;">
  <div style="text-align: center; margin-bottom: 32px;">
    <span style="font-family: system-ui, sans-serif; font-size: 13px; background: #1E293B; color: #fff; padding: 4px 10px; border-radius: 4px; font-weight: 900;">B<span style="color:#3B82F6">/</span>B</span>
  </div>
  <h1 style="font-size: 22px; font-weight: 600; margin: 0 0 8px;">Reset your password</h1>
  <p style="color: #475569; font-size: 15px; line-height: 1.6; margin: 0 0 24px;">
    Hi ${name}, we received a request to reset your Build or Buy password. Click the button below to choose a new one.
  </p>
  <div style="text-align: center; margin: 32px 0;">
    <a href="${resetUrl}" style="display: inline-block; background: #1E293B; color: #fff; padding: 12px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 15px;">
      Reset Password
    </a>
  </div>
  <p style="color: #64748B; font-size: 13px; line-height: 1.5;">
    This link expires in 1 hour. If you didn't request this, you can safely ignore this email.
  </p>
  <hr style="border: none; border-top: 1px solid #E2E8F0; margin: 32px 0 16px;" />
  <p style="color: #64748B; font-size: 12px;">Build or Buy &mdash; Decision frameworks for product and strategy teams</p>
</body>
</html>`,
  });
  return !error;
}

export async function sendWelcomeEmail(
  to: string,
  name: string
): Promise<boolean> {
  const resend = getResend();
  const { error } = await resend.emails.send({
    from: FROM,
    to,
    subject: "Welcome to Build or Buy",
    html: `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 560px; margin: 0 auto; padding: 32px 16px; color: #1E293B;">
  <div style="text-align: center; margin-bottom: 32px;">
    <span style="font-family: system-ui, sans-serif; font-size: 13px; background: #1E293B; color: #fff; padding: 4px 10px; border-radius: 4px; font-weight: 900;">B<span style="color:#3B82F6">/</span>B</span>
  </div>
  <h1 style="font-size: 22px; font-weight: 600; margin: 0 0 8px;">Welcome, ${name}!</h1>
  <p style="color: #475569; font-size: 15px; line-height: 1.6; margin: 0 0 16px;">
    Your Build or Buy account is ready. You can now create rubrics, manage decision frameworks, and collaborate with your team.
  </p>
  <p style="color: #64748B; font-size: 14px; line-height: 1.5;">
    If you've previously created rubrics, head to your dashboard to claim them under your account.
  </p>
  <hr style="border: none; border-top: 1px solid #E2E8F0; margin: 32px 0 16px;" />
  <p style="color: #64748B; font-size: 12px;">Build or Buy &mdash; Decision frameworks for product and strategy teams</p>
</body>
</html>`,
  });
  return !error;
}
