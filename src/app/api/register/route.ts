import { NextResponse } from "next/server";

const hits = new Map<string, number[]>();
/** Best-effort limit: 5 registrations per IP per 10 minutes. */
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 600_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

const str = (v: unknown, max = 300) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (limited(ip)) {
    return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  // Honeypot: pretend success so bots move on.
  if (str(body.website)) return NextResponse.json({ ok: true });

  const reg = {
    seminar: str(body.seminar),
    name: str(body.name, 100),
    email: str(body.email, 150),
    whatsapp: str(body.whatsapp, 25),
    city: str(body.city, 100),
    attendees: str(body.attendees, 20),
    note: str(body.note, 1000),
    consent: body.consent === true,
  };

  const digits = reg.whatsapp.replace(/[\s()+-]/g, "");
  if (
    !reg.seminar ||
    !reg.name ||
    !/^\S+@\S+\.\S+$/.test(reg.email) ||
    !/^\d{8,15}$/.test(digits) ||
    !reg.consent
  ) {
    return NextResponse.json(
      { error: "Please check your name, email and WhatsApp number (with country code)." },
      { status: 422 },
    );
  }

  const url = process.env.REGISTRATION_WEBHOOK_URL;
  if (!url) {
    // Local development: no sheet connected yet.
    console.log("Seminar registration (no webhook configured):", reg);
    return NextResponse.json({ ok: true });
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ ...reg, secret: process.env.REGISTRATION_SECRET }),
      redirect: "follow",
    });
        const text = await res.text();
    let result: { ok?: boolean } | null = null;
    try { result = JSON.parse(text); } catch {}
    if (!res.ok || !result?.ok) {
            const readable = text
        .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      console.error("Webhook status:", res.status, "message:", readable.slice(0, 300));
      throw new Error("webhook failed");
    }
  } catch (err) {
    console.error("Registration failed:", err);
    return NextResponse.json({ error: "Could not save your registration. Please try again." }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
