import { NextRequest, NextResponse } from "next/server";
import {
  getStaffEmailOtpRest,
  deleteStaffEmailOtpRest,
  updateStaffEmailOtpAttemptsRest,
  getStaffUserByEmail,
  getFirebaseAuthUserByEmail,
  updateUserPassword,
  recordPasswordResetAudit,
} from "@/lib/firebaseRestAdmin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_ADMIN_EMAILS = new Set([
  "souravroyphysio@gmail.com",
  "roysourav5654@gmail.com",
  "rameshdarisi01@gmail.com",
]);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, otp, newPassword } = body;

    if (!email || typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json(
        { success: false, error: "Enter a valid staff email address." },
        { status: 400 }
      );
    }

    const cleanOtp = String(otp || "").replace(/\D/g, "").trim();
    if (cleanOtp.length !== 6) {
      return NextResponse.json(
        { success: false, error: "Enter the 6-digit OTP sent to your email." },
        { status: 400 }
      );
    }

    if (!newPassword || typeof newPassword !== "string" || newPassword.length < 6) {
      return NextResponse.json(
        { success: false, error: "New password must be at least 6 characters." },
        { status: 400 }
      );
    }

    const emailClean = email.trim().toLowerCase();

    // 1. Verify email OTP record
    const record = await getStaffEmailOtpRest(emailClean);
    if (!record || !record.otp) {
      return NextResponse.json(
        { success: false, error: "No active OTP found. Please request a new code." },
        { status: 400 }
      );
    }

    if (Date.now() > new Date(record.expiresAt).getTime()) {
      await deleteStaffEmailOtpRest(emailClean);
      return NextResponse.json(
        { success: false, error: "OTP expired. Please request a new code." },
        { status: 401 }
      );
    }

    const attempts = Number(record.attempts || 0);
    if (attempts >= 5) {
      await deleteStaffEmailOtpRest(emailClean);
      return NextResponse.json(
        { success: false, error: "Too many failed attempts. Request a new code." },
        { status: 429 }
      );
    }

    if (String(record.otp) !== cleanOtp) {
      await updateStaffEmailOtpAttemptsRest(emailClean, attempts + 1);
      return NextResponse.json(
        { success: false, error: "Invalid OTP. Please check your email and try again." },
        { status: 401 }
      );
    }

    // 2. Locate staff user UID
    let uid = (await getStaffUserByEmail(emailClean))?.uid || record.uid;
    if (!uid && DEFAULT_ADMIN_EMAILS.has(emailClean)) {
      uid = (await getFirebaseAuthUserByEmail(emailClean))?.uid || "";
    }

    if (!uid) {
      return NextResponse.json(
        { success: false, error: "Staff account not found." },
        { status: 404 }
      );
    }

    // 3. Update password in Firebase Auth & delete consumed OTP
    await updateUserPassword(uid, newPassword);
    await deleteStaffEmailOtpRest(emailClean);

    // 4. Record audit trail
    const ip = req.headers.get("x-forwarded-for") || "unknown";
    const userAgent = req.headers.get("user-agent") || "unknown";
    await recordPasswordResetAudit(
      uid,
      emailClean,
      ip,
      userAgent,
      "STAFF_PASSWORD_RESET_EMAIL_OTP"
    );

    return NextResponse.json({
      success: true,
      message: "Password updated. You can now sign in.",
    });
  } catch (err: any) {
    console.error("[API forgot-password error]:", err);
    return NextResponse.json(
      {
        success: false,
        error: err.message || "Failed to reset password. Please try again.",
      },
      { status: 500 }
    );
  }
}
