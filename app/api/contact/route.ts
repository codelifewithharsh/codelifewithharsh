import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { supabaseAdmin } from "@/lib/supabase/server";
import { getSiteSettings } from "@/lib/settings";
import { contactTopics } from "@/content/contact";

const resend = new Resend(process.env.RESEND_API_KEY);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

    // Honeypot: real visitors never see or fill this field.
    if (str(body.website, 200)) {
      return NextResponse.json({ success: true });
    }

    const rawName = str(body.name, 120);
    const rawEmail = str(body.email, 200);
    const rawMessage = str(body.message, 5000);
    const topic = contactTopics.find((t) => t === body.topic) ?? "Something else";

    if (!rawName || !rawEmail || !rawMessage) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }
    if (!EMAIL_REGEX.test(rawEmail)) {
      return NextResponse.json({ error: "Invalid email" }, { status: 400 });
    }

    // Best-effort log to the existing contact_messages table; email is the source of truth.
    try {
      const { error: dbError } = await supabaseAdmin
        .from("contact_messages")
        .insert({ name: rawName, email: rawEmail, message: `[${topic}] ${rawMessage}` });
      if (dbError) console.error("Supabase insert error:", dbError);
    } catch (dbErr) {
      console.error("Supabase insert failed:", dbErr);
    }

    const { email: destination } = await getSiteSettings();
    const name = escapeHtml(rawName);
    const email = escapeHtml(rawEmail);
    const message = escapeHtml(rawMessage).replace(/\n/g, "<br />");
    const topicHtml = escapeHtml(topic);

    const contactEmailHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>New message - Portfolio</title>
</head>
<body style="margin: 0; padding: 0; background-color: #09090B; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #09090B; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" border="0" style="max-width: 560px; width: 100%; background-color: #111113; border-radius: 16px; border: 1px solid #1E1E24; overflow: hidden;">
          <tr>
            <td style="height: 3px; background: linear-gradient(to right, #1D9E75, #7F77DD);"></td>
          </tr>
          <tr>
            <td style="padding: 32px 40px 24px; border-bottom: 1px solid #1E1E24;">
              <p style="margin: 0 0 12px; display: inline-block; font-size: 11px; font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase; color: #1D9E75; background: rgba(29,158,117,0.1); padding: 4px 10px; border-radius: 20px; border: 1px solid rgba(29,158,117,0.2);">New message</p>
              <h1 style="margin: 0; font-size: 22px; font-weight: 600; color: #FFFFFF; line-height: 1.3;">Someone reached out from your portfolio</h1>
            </td>
          </tr>
          <tr>
            <td style="padding: 28px 40px;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 12px; background: #18181B; border: 1px solid #27272A; border-radius: 8px; padding: 14px 16px;">
                <tr>
                  <td width="80" style="font-size: 11px; font-weight: 500; letter-spacing: 0.06em; text-transform: uppercase; color: #52525B; vertical-align: top; padding-top: 1px;">About</td>
                  <td style="font-size: 15px; font-weight: 500; color: #E4E4E7;">${topicHtml}</td>
                </tr>
              </table>
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 12px; background: #18181B; border: 1px solid #27272A; border-radius: 8px; padding: 14px 16px;">
                <tr>
                  <td width="80" style="font-size: 11px; font-weight: 500; letter-spacing: 0.06em; text-transform: uppercase; color: #52525B; vertical-align: top; padding-top: 1px;">Name</td>
                  <td style="font-size: 15px; font-weight: 500; color: #E4E4E7;">${name}</td>
                </tr>
              </table>
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 12px; background: #18181B; border: 1px solid #27272A; border-radius: 8px; padding: 14px 16px;">
                <tr>
                  <td width="80" style="font-size: 11px; font-weight: 500; letter-spacing: 0.06em; text-transform: uppercase; color: #52525B; vertical-align: top; padding-top: 1px;">Email</td>
                  <td><a href="mailto:${email}" style="font-size: 15px; font-weight: 500; color: #7F77DD; text-decoration: none;">${email}</a></td>
                </tr>
              </table>
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 28px; background: #18181B; border: 1px solid #27272A; border-radius: 8px; padding: 14px 16px;">
                <tr>
                  <td width="80" style="font-size: 11px; font-weight: 500; letter-spacing: 0.06em; text-transform: uppercase; color: #52525B; vertical-align: top; padding-top: 2px;">Message</td>
                  <td style="font-size: 14px; color: #A1A1AA; line-height: 1.7;">${message}</td>
                </tr>
              </table>
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center">
                    <a href="mailto:${email}?subject=Re: your message on codelifewithharsh.com" style="display: inline-block; background: #7F77DD; color: #FFFFFF; text-decoration: none; font-size: 14px; font-weight: 500; padding: 12px 32px; border-radius: 8px; letter-spacing: 0.02em;">Reply to ${name} -></a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding: 20px 40px; border-top: 1px solid #1E1E24; background: #0D0D10;">
              <p style="margin: 0; font-size: 12px; color: #3F3F46; line-height: 1.6;">Sent from the contact form at codelifewithharsh.com</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

    const { error: emailError } = await resend.emails.send({
      from: "Portfolio Contact <onboarding@resend.dev>",
      to: destination,
      replyTo: rawEmail,
      subject: `[${topic}] New message from ${rawName}`,
      html: contactEmailHtml,
    });

    if (emailError) {
      console.error("Resend error:", emailError);
      return NextResponse.json({ error: "Failed to send" }, { status: 502 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Contact route error:", err);
    return NextResponse.json({ error: "Unexpected error" }, { status: 500 });
  }
}
