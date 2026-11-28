import fs from "fs";
import path from "path";
import nodemailer from "nodemailer";
import { NextResponse } from "next/server";
import { getAdminAuth } from "@/services/firebase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getLoginLogoBuffer() {
  try {
    const svgPath = path.join(
      process.cwd(),
      "public",
      "assets",
      "images",
      "dark-logo.svg"
    );
    const svgContent = fs.readFileSync(svgPath, "utf8");
    const match = svgContent.match(/href="data:image\/png;base64,([^"]+)"/);
    if (match?.[1]) {
      return Buffer.from(match[1], "base64");
    }
  } catch (err) {
    console.error("Failed to read login logo:", err);
  }
  return null;
}

export const POST = async (request) => {
  try {
    const { email, origin } = await request.json();

    if (!email || !origin) {
      return NextResponse.json(
        { error: "Email and origin are required." },
        { status: 400 }
      );
    }

    const { adminAuth, error: adminError } = getAdminAuth();
    if (!adminAuth) {
      return NextResponse.json(
        { fallback: true, error: adminError },
        { status: 503 }
      );
    }

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      return NextResponse.json(
        { fallback: true, error: "SMTP email credentials are not configured." },
        { status: 503 }
      );
    }

    let firebaseLink;
    try {
      firebaseLink = await adminAuth.generatePasswordResetLink(email.trim());
    } catch (err) {
      const code = err?.code || "";
      if (code === "auth/user-not-found") {
        return NextResponse.json(
          { error: "No account found with this email address." },
          { status: 404 }
        );
      }
      if (code === "auth/invalid-email") {
        return NextResponse.json(
          { error: "Please enter a valid email address." },
          { status: 400 }
        );
      }
      console.error("generatePasswordResetLink error:", err);
      return NextResponse.json(
        { error: err?.message || "Could not generate password reset link." },
        { status: 500 }
      );
    }

    const parsedUrl = new URL(firebaseLink);
    const oobCode = parsedUrl.searchParams.get("oobCode");

    if (!oobCode) {
      return NextResponse.json(
        { error: "Failed to extract reset code." },
        { status: 500 }
      );
    }

    const cleanOrigin = origin.replace(/\/+$/, "");
    const resetUrl = `${cleanOrigin}/admin-panel-auth?mode=resetPassword&oobCode=${encodeURIComponent(
      oobCode
    )}`;

    const logoBuffer = getLoginLogoBuffer();

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: `"ItemzFinder Admin" <${process.env.EMAIL_USER}>`,
      to: email.trim(),
      subject: "Reset your ItemzFinder password",
      text: `Reset your ItemzFinder password by opening this link: ${resetUrl}`,
      attachments: logoBuffer
        ? [
            {
              filename: "itemzfinder-logo.png",
              content: logoBuffer,
              cid: "itemzfinder-logo",
            },
          ]
        : [],
      html: `
        <!DOCTYPE html>
        <html lang="en">
          <body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f1f5f9; padding: 40px 16px;">
              <tr>
                <td align="center">
                  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 540px; background-color: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden;">
                    <tr>
                      <td align="center" style="padding: 32px 28px 22px; border-bottom: 1px solid #f1f5f9; background-color: #ffffff;">
                        ${
                          logoBuffer
                            ? `<img src="cid:itemzfinder-logo" alt="ItemzFinder" width="185" style="display: block; width: 185px; max-width: 100%; height: auto; border: 0;" />`
                            : `<span style="font-size: 24px; font-weight: 800; color: #0f172a; letter-spacing: -0.5px;">itemzfinder</span>`
                        }
                      </td>
                    </tr>
                    <tr>
                      <td style="padding: 32px 32px 28px; color: #1e293b;">
                        <h1 style="margin: 0 0 10px; font-size: 21px; font-weight: 700; color: #0f172a;">
                          Reset Your Password
                        </h1>
                        <p style="margin: 0 0 22px; font-size: 14.5px; line-height: 1.65; color: #475569;">
                          We received a request to reset the password for your ItemzFinder admin account (<strong style="color: #0f172a;">${email.trim()}</strong>). Click the button below to choose a new password:
                        </p>
                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                          <tr>
                            <td align="center" style="padding: 6px 0 26px;">
                              <a
                                href="${resetUrl}"
                                style="display: inline-block; background-color: #f3971b; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 15px; padding: 13px 32px; border-radius: 10px;"
                              >
                                Reset Password
                              </a>
                            </td>
                          </tr>
                        </table>
                        <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px 16px; margin-bottom: 18px;">
                          <p style="margin: 0 0 6px; font-size: 12.5px; font-weight: 600; color: #475569;">
                            Or copy and paste this link into your browser:
                          </p>
                          <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #0284c7; word-break: break-all;">
                            <a href="${resetUrl}" style="color: #0284c7; text-decoration: underline;">${resetUrl}</a>
                          </p>
                        </div>
                        <p style="margin: 0; font-size: 13px; line-height: 1.5; color: #94a3b8;">
                          If you didn&apos;t request a password reset, you can safely ignore this email. Your password will remain unchanged.
                        </p>
                      </td>
                    </tr>
                    <tr>
                      <td align="center" style="padding: 16px 24px; background-color: #0f172a; font-size: 12px; color: #94a3b8;">
                        © ${new Date().getFullYear()} ItemzFinder. All rights reserved.
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>
          </body>
        </html>
      `,
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Forgot password API error:", error);
    return NextResponse.json(
      { error: "Failed to send password reset email." },
      { status: 500 }
    );
  }
};
