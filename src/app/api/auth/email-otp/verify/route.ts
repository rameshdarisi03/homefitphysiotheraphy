import { NextResponse } from "next/server";
import {
  getStaffEmailOtpRest,
  deleteStaffEmailOtpRest,
  updateStaffEmailOtpAttemptsRest,
  getStaffUserByEmail,
  createFirebaseCustomToken,
} from "@/lib/firebaseRestAdmin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_ADMIN_EMAILS = new Set([
  "souravroyphysio@gmail.com",
  "rameshdarisi01@gmail.com",
]);

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, otp } = body;

    if (!email || typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json(
        { success: false, error: "Valid email is required." },
        { status: 400 }
      );
    }

    const cleanOtp = String(otp || "").replace(/\D/g, "").trim();
    if (cleanOtp.length !== 6) {
      return NextResponse.json(
        { success: false, error: "Enter the 6-digit code." },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const record = await getStaffEmailOtpRest(cleanEmail);

    if (!record || !record.otp) {
      return NextResponse.json(
        { success: false, error: "No active code found. Request a new OTP." },
        { status: 400 }
      );
    }

    if (Date.now() > new Date(record.expiresAt).getTime()) {
      await deleteStaffEmailOtpRest(cleanEmail);
      return NextResponse.json(
        { success: false, error: "Code expired. Please request a new OTP." },
        { status: 401 }
      );
    }

    const attempts = Number(record.attempts || 0);
    if (attempts >= 5) {
      await deleteStaffEmailOtpRest(cleanEmail);
      return NextResponse.json(
        { success: false, error: "Too many attempts. Request a new OTP." },
        { status: 429 }
      );
    }

    if (String(record.otp) !== cleanOtp) {
      await updateStaffEmailOtpAttemptsRest(cleanEmail, attempts + 1);
      return NextResponse.json(
        { success: false, error: "Incorrect code. Please try again." },
        { status: 401 }
      );
    }

    // Consume OTP on success
    await deleteStaffEmailOtpRest(cleanEmail);

    const staffDoc = await getStaffUserByEmail(cleanEmail);
    const isAdminFallback = DEFAULT_ADMIN_EMAILS.has(cleanEmail);

    const uid = staffDoc?.uid || record.uid;
    const role = staffDoc?.role || (isAdminFallback ? "admin" : record.role || "receptionist");
    const name = staffDoc?.name || record.name || "Staff Member";

    if (!uid) {
      return NextResponse.json(
        { success: false, error: "Staff account not found." },
        { status: 404 }
      );
    }

    const customToken = createFirebaseCustomToken(uid, {
      email: cleanEmail,
      role,
    });

    return NextResponse.json({
      success: true,
      customToken,
      user: {
        uid,
        email: cleanEmail,
        role,
        name,
      },
    });
  } catch (err: any) {
    console.error("[API staff email-otp/verify error]:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to verify OTP." },
      { status: 500 }
    );
  }
}
