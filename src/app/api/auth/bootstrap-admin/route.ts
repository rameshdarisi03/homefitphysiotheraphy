import { NextRequest, NextResponse } from "next/server";
import { getFirebaseAdmin } from "@/lib/firebaseAdmin";

const ADMIN_PROFILES: Record<string, { name: string; role: "admin" }> = {
  "souravroyphysio@gmail.com": { name: "Dr. Sourav", role: "admin" },
  "rameshdarisi01@gmail.com": { name: "Ramesh Darisi", role: "admin" },
};

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";

    if (!token) {
      return NextResponse.json({ error: "Missing authorization token." }, { status: 401 });
    }

    const { auth, db } = getFirebaseAdmin();
    const decoded = await auth.verifyIdToken(token);
    const email = (decoded.email || "").trim().toLowerCase();
    const adminMeta = ADMIN_PROFILES[email];

    if (!adminMeta) {
      return NextResponse.json({ error: "Not authorized for admin bootstrap." }, { status: 403 });
    }

    const userRef = db.collection("users").doc(decoded.uid);
    const existing = await userRef.get();

    if (existing.exists) {
      const data = existing.data() || {};
      return NextResponse.json({
        success: true,
        profile: {
          uid: decoded.uid,
          email: data.email || email,
          role: data.role || adminMeta.role,
          name: data.name || adminMeta.name,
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

    await userRef.set(profile);

    return NextResponse.json({ success: true, profile });
  } catch (err: any) {
    console.error("Admin bootstrap error:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to bootstrap admin profile." },
      { status: 500 }
    );
  }
}
