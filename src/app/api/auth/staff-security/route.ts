import { NextRequest, NextResponse } from "next/server";
import {
  updateUserPassword,
  recordPasswordResetAudit,
  verifyFirebaseIdTokenRest,
  getFirestoreDocRest,
} from "@/lib/firebaseRestAdmin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, email, uid, newPassword } = body;

    // ------------------------------------------------------------------------
    // ADMIN DIRECT PASSWORD RESET (OVERRIDE - ADMIN ONLY)
    // ------------------------------------------------------------------------
    if (action === "ADMIN_DIRECT_RESET_PASSWORD") {
      const authHeader = req.headers.get("authorization") || "";
      const bearerToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";

      let isVerifiedAdmin = false;
      if (bearerToken) {
        try {
          const decoded = await verifyFirebaseIdTokenRest(bearerToken);
          if (decoded?.uid) {
            const callerDoc = await getFirestoreDocRest("users", decoded.uid);
            if (callerDoc?.role === "admin") {
              isVerifiedAdmin = true;
            }
          }
        } catch (authErr) {
          console.warn("[staff-security] Admin token verification rejected:", authErr);
        }
      }

      if (!isVerifiedAdmin) {
        return NextResponse.json(
          { success: false, error: "Access denied. Only administrators can reset staff passwords." },
          { status: 403 }
        );
      }

      const targetUid = uid || body.userId;
      const targetPassword = newPassword || body.password;

      if (!targetUid || typeof targetUid !== "string") {
        return NextResponse.json(
          { success: false, error: "Staff User ID (uid) is required." },
          { status: 400 }
        );
      }

      if (!targetPassword || typeof targetPassword !== "string" || targetPassword.length < 6) {
        return NextResponse.json(
          { success: false, error: "New password must be at least 6 characters long." },
          { status: 400 }
        );
      }

      await updateUserPassword(targetUid, targetPassword);

      const ip = req.headers.get("x-forwarded-for") || "unknown";
      const userAgent = req.headers.get("user-agent") || "unknown";
      const staffEmail = email || body.targetEmail || "staff-account";

      await recordPasswordResetAudit(
        targetUid,
        staffEmail,
        ip,
        userAgent,
        "ADMIN_DIRECT_PASSWORD_RESET"
      );

      return NextResponse.json({
        success: true,
        message: "Staff password updated.",
      });
    }

    return NextResponse.json(
      { success: false, error: `Action ${action} not supported.` },
      { status: 400 }
    );
  } catch (err: any) {
    console.error("[API staff-security error]:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Internal server error." },
      { status: 500 }
    );
  }
}
