import { NextResponse } from "next/server";
import { getWaitlist } from "../../../lib/mongodb";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req) {
  let email;
  try {
    ({ email } = await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  email = String(email || "").trim().toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 254) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  try {
    const col = await getWaitlist();
    try {
      await col.insertOne({ email, createdAt: new Date() });
    } catch (err) {
      if (err.code === 11000) return NextResponse.json({ status: "already" });
      throw err;
    }
    return NextResponse.json({ status: "joined" });
  } catch (err) {
    console.error(err);
    const dev = process.env.NODE_ENV !== "production";
    return NextResponse.json(
      { error: dev ? err.message : "Something went wrong. Try again." },
      { status: 500 }
    );
  }
}
