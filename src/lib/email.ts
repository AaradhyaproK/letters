function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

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

  const from = process.env.EMAIL_FROM || "LoveLink <hello@lovelink.in>";
  const siteUrl = (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://www.lovelink.in"
  ).replace(/\/+$/, "");
  const logoUrl = `${siteUrl}/images/logo.png`;

  const safeSender = escapeHtml(senderName);
  const safePartner = escapeHtml(partnerName);
  const safeLiveUrl = escapeHtml(liveUrl.replace(/([^:]\/)\/+/g, "$1"));
  const safeEditUrl = escapeHtml(editUrl.replace(/([^:]\/)\/+/g, "$1"));
  const safePassword = password ? escapeHtml(password) : null;
  const safePaymentId = escapeHtml(paymentId);
  const safeOrderId = escapeHtml(orderId);
  const amountLabel =
    amount === 0 ? "₹0 INR (100% Coupon Applied)" : `₹${amount} INR`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light" />
  <meta name="supported-color-schemes" content="light" />
  <title>Your LoveLink is Live</title>
</head>
<body style="margin:0;padding:0;background-color:#FAF6F0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#2A1118;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#FAF6F0;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#FFFFFF;border-radius:24px;overflow:hidden;border:1px solid #E8D9C8;box-shadow:0 12px 32px rgba(78,24,24,0.08);">
          
          <!-- High-Contrast Ivory Brand Header (Safe in Both Light & Dark Mode) -->
          <tr>
            <td align="center" style="background-color:#FFFDF9;padding:30px 26px 26px;border-bottom:2px solid #D4AF37;">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="center" style="padding-bottom:14px;">
                    <a href="${siteUrl}" target="_blank" style="text-decoration:none;display:inline-block;">
                      <img src="${logoUrl}" alt="LoveLink Logo" width="46" height="46" style="display:inline-block;vertical-align:middle;border-radius:12px;" />
                      <span style="display:inline-block;vertical-align:middle;margin-left:10px;font-family:Georgia,'Times New Roman',serif;font-size:26px;font-weight:bold;color:#4E1818;letter-spacing:0.2px;">LoveLink</span>
                    </a>
                  </td>
                </tr>
              </table>

              <span style="display:inline-block;padding:5px 14px;border-radius:999px;background-color:#FDF4DF;border:1px solid #D4AF37;color:#7A1830;font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;">
                Your Keepsake is Live
              </span>

              <h1 style="margin:14px 0 8px;font-family:Georgia,'Times New Roman',serif;font-size:27px;line-height:1.25;font-weight:bold;color:#2A1118;">
                Made with love for ${safePartner}
              </h1>
              <p style="margin:0;font-size:14.5px;line-height:1.55;color:#5C3A45;">
                Hi <strong style="color:#2A1118;">${safeSender}</strong>, your personalised LoveLink page is ready to share.
              </p>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding:26px 24px 12px;background-color:#FFFFFF;">
              
              <!-- Shareable Live Link Card -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#FFF8FA;border:1px solid #F3CBD6;border-radius:18px;margin-bottom:18px;">
                <tr>
                  <td style="padding:20px;">
                    <p style="margin:0 0 6px;font-size:11px;font-weight:700;letter-spacing:1.3px;text-transform:uppercase;color:#9F1239;">
                      1. Share This With ${safePartner}
                    </p>
                    <p style="margin:0 0 14px;font-size:13px;line-height:1.5;color:#5C3A45;">
                      Send this private link on WhatsApp or scan your QR code to reveal the surprise.
                    </p>
                    <a href="${safeLiveUrl}" target="_blank" style="display:inline-block;background-color:#7A1830;color:#FFFFFF;text-decoration:none;font-size:13px;font-weight:700;padding:12px 22px;border-radius:999px;">
                      Open Live LoveLink &rarr;
                    </a>
                    <p style="margin:12px 0 0;font-size:12px;line-height:1.45;word-break:break-all;color:#7A1830;">
                      <a href="${safeLiveUrl}" target="_blank" style="color:#7A1830;text-decoration:underline;">${safeLiveUrl}</a>
                    </p>
                  </td>
                </tr>
              </table>

              ${
                safePassword
                  ? `<!-- Secret Passcode Card -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#FCF8EE;border:1px solid #E5C882;border-radius:16px;margin-bottom:18px;">
                <tr>
                  <td style="padding:16px 20px;">
                    <p style="margin:0 0 4px;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#8A5A2B;">
                      Secret Unlock Passcode
                    </p>
                    <p style="margin:0;font-size:15px;font-weight:700;color:#4E1818;">
                      <code style="background-color:#FFFDF8;border:1px solid #E5C882;padding:4px 10px;border-radius:8px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:15px;letter-spacing:1px;">${safePassword}</code>
                    </p>
                  </td>
                </tr>
              </table>`
                  : ""
              }

              <!-- Private Edit Link Card -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#FAF7FF;border:1px solid #E4D4FA;border-radius:18px;margin-bottom:20px;">
                <tr>
                  <td style="padding:20px;">
                    <p style="margin:0 0 6px;font-size:11px;font-weight:700;letter-spacing:1.3px;text-transform:uppercase;color:#6B21A8;">
                      2. Your Private Edit &amp; Manage Link
                    </p>
                    <p style="margin:0 0 12px;font-size:12.5px;line-height:1.5;color:#4C3566;">
                      Keep this link safe — only you can use it to update details or delete your page anytime.
                    </p>
                    <a href="${safeEditUrl}" target="_blank" style="display:inline-block;background-color:#581C87;color:#FFFFFF;text-decoration:none;font-size:12.5px;font-weight:700;padding:10px 18px;border-radius:999px;">
                      Edit Your LoveLink
                    </a>
                    <p style="margin:10px 0 0;font-size:11.5px;line-height:1.45;word-break:break-all;color:#6B21A8;">
                      <a href="${safeEditUrl}" target="_blank" style="color:#6B21A8;text-decoration:underline;">${safeEditUrl}</a>
                    </p>
                  </td>
                </tr>
              </table>

              <!-- Receipt Table -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#FAF6F0;border:1px solid #E8DCCE;border-radius:16px;margin-bottom:10px;">
                <tr>
                  <td style="padding:18px 20px;">
                    <p style="margin:0 0 10px;font-size:11px;font-weight:700;letter-spacing:1.3px;text-transform:uppercase;color:#8A5A2B;">
                      Official Order &amp; Payment Receipt
                    </p>
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="font-size:12.5px;color:#3D2229;">
                      <tr>
                        <td style="padding:5px 0;color:#7A5A63;">Amount Paid</td>
                        <td align="right" style="padding:5px 0;font-weight:700;color:#15803D;">${amountLabel}</td>
                      </tr>
                      <tr>
                        <td style="padding:5px 0;border-top:1px solid #ECE1D4;color:#7A5A63;">Payment ID</td>
                        <td align="right" style="padding:5px 0;border-top:1px solid #ECE1D4;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11.5px;">${safePaymentId}</td>
                      </tr>
                      <tr>
                        <td style="padding:5px 0;border-top:1px solid #ECE1D4;color:#7A5A63;">Order ID</td>
                        <td align="right" style="padding:5px 0;border-top:1px solid #ECE1D4;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11.5px;">${safeOrderId}</td>
                      </tr>
                      <tr>
                        <td style="padding:5px 0;border-top:1px solid #ECE1D4;color:#7A5A63;">Status</td>
                        <td align="right" style="padding:5px 0;border-top:1px solid #ECE1D4;font-weight:700;color:#4E1818;">Confirmed ✓</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="padding:20px 26px 28px;border-top:1px solid #F2E8DD;background-color:#FFFDF9;">
              <p style="margin:0 0 6px;font-family:Georgia,'Times New Roman',serif;font-size:14px;font-weight:bold;color:#4E1818;">
                LoveLink — Say It Better Than Words Alone
              </p>
              <p style="margin:0;font-size:11.5px;line-height:1.5;color:#8C6D75;">
                Need help? Reply to this email or visit
                <a href="${siteUrl}" target="_blank" style="color:#7A1830;text-decoration:underline;">lovelink.in</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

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
        subject: `Your LoveLink for ${partnerName} is Live ❤️ (Receipt: ₹${amount})`,
        html,
      }),
    });
    return res.ok;
  } catch (err) {
    console.error("Failed to send order email:", err);
    return false;
  }
}
