type SendPasswordResetEmailParams = {
  to: string;
  name: string;
  resetUrl: string;
};

type EmailSendResult =
  | { sent: true; configured: true }
  | { sent: false; configured: false; reason: string }
  | { sent: false; configured: true; reason: string };

export async function sendPasswordResetEmail({
  to,
  name,
  resetUrl,
}: SendPasswordResetEmailParams): Promise<EmailSendResult> {
  const apiKey = process.env.EMAIL_PROVIDER_API_KEY;
  const fromEmail = process.env.EMAIL_FROM || "UpkaranHub <noreply@upkaranhub.local>";

  if (!apiKey) {
    console.warn(
      "[UpkaranHub Email] EMAIL_PROVIDER_API_KEY is not configured. Password reset email was not sent."
    );
    return {
      sent: false,
      configured: false,
      reason: "Email provider is not configured.",
    };
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [to],
        subject: "Reset your UpkaranHub password",
        html: `
          <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #292D28;">
            <h2>Reset Your Password</h2>
            <p>Hi ${name},</p>
            <p>We received a request to reset your UpkaranHub account password.</p>
            <p>
              <a href="${resetUrl}" style="display: inline-block; padding: 12px 20px; background-color: #34483C; color: #ffffff; text-decoration: none; border-radius: 8px;">
                Reset Password
              </a>
            </p>
            <p>This link will expire in 30 minutes. If you did not request this, you can safely ignore this email.</p>
          </div>
        `,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("[UpkaranHub Email] Provider error:", errorText);
      return {
        sent: false,
        configured: true,
        reason: "Failed to deliver email via provider.",
      };
    }

    return {
      sent: true,
      configured: true,
    };
  } catch (error) {
    console.error("[UpkaranHub Email] Network error:", error);
    return {
      sent: false,
      configured: true,
      reason: "Unable to reach email provider.",
    };
  }
}
