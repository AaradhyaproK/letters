export async function sendOrderLinksEmail({
  to,
  senderName,
  partnerName,
  liveUrl,
  editUrl,
  password,
  amount,
  paymentId,
  orderId,
}: {
  to: string;
  senderName: string;
  partnerName: string;
  liveUrl: string;
  editUrl: string;
  password: string | null;
  amount: number;
  paymentId: string;
  orderId: string;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || apiKey.startsWith("re_xxx")) {
    return false;
  }

  const from = process.env.EMAIL_FROM || "LoveLink <onboarding@resend.dev>";

  const html = `
    <div style="font-family: Georgia, serif; max-width: 560px; margin: 0 auto; padding: 28px; background: #fff7f9; border-radius: 20px; border: 1px solid #fecdd3; color: #1f1218;">
      <h1 style="color: #be123c; margin: 0 0 10px;">Your LoveLink is Live! ❤️</h1>
      <p style="font-size: 15px; line-height: 1.6;">
        Hi <strong>${senderName}</strong>, thank you for your payment! Your personalized surprise website for <strong>${partnerName}</strong> is ready to share.
      </p>

      <div style="background: #ffffff; border: 1px solid #fda4af; border-radius: 14px; padding: 16px; margin: 18px 0;">
        <p style="margin: 0 0 6px; font-size: 12px; text-transform: uppercase; color: #e11d48; font-weight: bold;">Share This With ${partnerName}</p>
        <a href="${liveUrl}" style="color: #be123c; font-size: 15px; font-weight: bold; word-break: break-all;">${liveUrl}</a>
      </div>

      ${
        password
          ? `<p style="font-size: 14px;"><strong>Secret Password:</strong> <code>${password}</code></p>`
          : ""
      }

      <div style="background: #ffffff; border: 1px solid #e9d5ff; border-radius: 14px; padding: 16px; margin: 18px 0;">
        <p style="margin: 0 0 6px; font-size: 12px; text-transform: uppercase; color: #7e22ce; font-weight: bold;">Your Private Edit &amp; Manage Link (Keep Safe)</p>
        <a href="${editUrl}" style="color: #6b21a8; font-size: 13px; word-break: break-all;">${editUrl}</a>
      </div>

      <div style="background: #fff1f2; border-radius: 12px; padding: 14px; margin: 18px 0; font-family: Arial, sans-serif; font-size: 12px; color: #4c0519;">
        <p style="margin: 0 0 6px; font-weight: bold; text-transform: uppercase;">Payment Receipt / Bill</p>
        <p style="margin: 2px 0;"><strong>Amount Paid:</strong> ₹${amount} INR</p>
        <p style="margin: 2px 0;"><strong>Payment ID:</strong> ${paymentId}</p>
        <p style="margin: 2px 0;"><strong>Order ID:</strong> ${orderId}</p>
      </div>

      <p style="font-size: 12px; color: #881337; margin-top: 24px;">Made with love • LoveLink</p>
    </div>
  `;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: `Your LoveLink for ${partnerName} + Payment Receipt (₹${amount})`,
        html,
      }),
    });
    return res.ok;
  } catch (err) {
    console.error("Failed to send order email:", err);
    return false;
  }
}
