import { NextRequest, NextResponse } from "next/server";
import {
  verifyFirebaseIdTokenRest,
  getFirestoreDocRest,
  patchFirestoreDocRest,
} from "@/lib/firebaseRestAdmin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ADMIN_PROFILES: Record<string, { name: string; role: "admin" }> = {
  "souravroyphysio@gmail.com": { name: "Dr. Sourav", role: "admin" },
  "roysourav5654@gmail.com": { name: "Dr. Sourav Roy", role: "admin" },
  "rameshdarisi01@gmail.com": { name: "Ramesh Darisi", role: "admin" },
};

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";

    if (!token) {
      return NextResponse.json({ error: "Missing authorization token." }, { status: 401 });
    }

    const decoded = await verifyFirebaseIdTokenRest(token);
    if (!decoded) {
      return NextResponse.json({ error: "Invalid or expired authorization token." }, { status: 401 });
    }

    const email = (decoded.email || "").trim().toLowerCase();
    const adminMeta = ADMIN_PROFILES[email];

    if (!adminMeta) {
      return NextResponse.json({ error: "Not authorized for admin bootstrap." }, { status: 403 });
    }

    const existing = await getFirestoreDocRest("users", decoded.uid);
    if (existing) {
      return NextResponse.json({
        success: true,
        profile: {
          uid: decoded.uid,
          email: existing.email || email,
          role: existing.role || adminMeta.role,
          name: existing.name || adminMeta.name,
        },
      });
    }

    const profile = {
      uid: decoded.uid,
      email,
      role: adminMeta.role,
      name: adminMeta.name,
      createdAt: new Date().toISOString(),
    };

    await patchFirestoreDocRest("users", decoded.uid, profile);

    return NextResponse.json({ success: true, profile });
  } catch (err: any) {
    console.error("Admin bootstrap error:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to bootstrap admin profile." },
      { status: 500 }
    );
  }
}
