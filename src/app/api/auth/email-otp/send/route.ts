import { NextResponse } from "next/server";
import crypto from "crypto";
import {
  getStaffUserByEmail,
  getFirebaseAuthUserByEmail,
  saveStaffEmailOtpRest,
} from "@/lib/firebaseRestAdmin";
import { sendEmail } from "@/lib/email";
import { staffAuthOtpEmail } from "@/lib/emailTemplates";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_ADMIN_EMAILS = new Set([
  "souravroyphysio@gmail.com",
  "rameshdarisi01@gmail.com",
]);

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, purpose = "login" } = body;

    if (!email || typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json(
        { success: false, error: "Enter a valid staff email address." },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const otpPurpose: "login" | "reset" = purpose === "reset" ? "reset" : "login";

    // Look up staff profile in Firestore (with default-admin fallback)
    let staff = await getStaffUserByEmail(cleanEmail);
    if (!staff && DEFAULT_ADMIN_EMAILS.has(cleanEmail)) {
      const authUser = await getFirebaseAuthUserByEmail(cleanEmail);
      if (authUser) {
        staff = {
          uid: authUser.uid,
          email: cleanEmail,
          name: cleanEmail.startsWith("sourav") ? "Dr. Sourav (PT)" : "Admin",
          role: "admin",
        };
      }
    }

    if (!staff) {
      return NextResponse.json(
        {
          success: false,
          error: "Staff email not found. Check your email or contact admin.",
        },
        { status: 404 }
      );
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    const now = Date.now();
    const expiresAt = now + 5 * 60 * 1000; // 5 minutes

    await saveStaffEmailOtpRest(cleanEmail, {
      email: cleanEmail,
      otp,
      purpose: otpPurpose,
      uid: staff.uid,
      name: staff.name || "Staff Member",
      role: staff.role || "receptionist",
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(expiresAt).toISOString(),
      attempts: 0,
    });

    const emailData = staffAuthOtpEmail({
      staffName: staff.name || "Team Member",
      otp,
      purpose: otpPurpose,
    });

    const emailResult = await sendEmail({
      to: { email: cleanEmail, name: staff.name || "Staff Member" },
      subject: emailData.subject,
      htmlContent: emailData.html,
      tags: ["staff-auth", otpPurpose === "reset" ? "staff-password-reset" : "staff-login-otp"],
    });

    if (!emailResult.success) {
      console.error("[Staff Email OTP] Brevo error:", emailResult.error);
      return NextResponse.json(
        { success: false, error: "Could not send OTP email. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Code sent to ${cleanEmail}`,
    });
  } catch (err: any) {
    console.error("[API staff email-otp/send error]:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to send OTP." },
      { status: 500 }
    );
  }
}
