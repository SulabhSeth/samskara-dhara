"use client";

import { useState, type FormEvent } from "react";

type Status = "idle" | "sending" | "sent" | "error";

const field =
  "w-full rounded-sm border border-gold/40 bg-ivory px-3 py-2.5 text-sm text-earth placeholder:text-earth-soft/60 focus:border-forest focus:outline-none";
const label = "mb-1 block text-xs text-earth-soft";

type Props = {
  seminars: string[];
  /** WhatsApp group invite link; falls back to a chat link when empty. */
  groupLink: string;
  chatLink: string;
  schedules: Record<string, { day: string; time: string }[]>;
};

export default function RegisterForm({ seminars, groupLink, chatLink, schedules }: Props) {
  const [status, setStatus] = useState<Status>("idle");
    const [done, setDone] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, consent: data.consent === "on" }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error ?? "failed");
      }
      form.reset();
            setDone(String(data.seminar));
      setStatus("sent");
    } catch (err) {
      setError(err instanceof Error && err.message !== "failed" ? err.message : "");
      setStatus("error");
    }
  }

    if (status === "sent") {
    const schedule = schedules[done] ?? [];
    return (
      <div className="rounded-md border border-gold/40 bg-ivory p-6 text-center sm:p-8" role="status">
        <h2 className="text-2xl">Hare Kṛṣṇa — you are registered</h2>
        <p className="mt-3 text-sm font-medium uppercase tracking-wider text-forest">
          {done} Seminar
        </p>
                {schedule.length > 0 ? (
          <ul className="mx-auto mt-4 max-w-sm divide-y divide-gold/25 rounded-sm border border-gold/30 text-left text-sm">
            {schedule.map((r) => (
              <li key={r.day} className="flex justify-between gap-4 px-4 py-2.5">
                <span className="font-medium text-forest">{r.day}</span>
                <span className="text-earth-soft">{r.time}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 rounded-sm border border-gold/30 px-4 py-3 text-sm text-forest">
            Dates will be released soon. You will be informed on your WhatsApp number.
          </p>
        )}
        <p className="mt-4 text-earth-soft">
          A confirmation has been sent to your email (please check spam if you
          don&rsquo;t see it). The joining link will be shared before the seminar.
        </p>
        <a
          href={groupLink || chatLink}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex items-center justify-center rounded-sm bg-[#25D366] px-6 py-3 text-sm font-medium tracking-wide text-white transition hover:brightness-95"
        >
          {groupLink ? "Join the WhatsApp group" : "For Details contact WhatsApp +91-9818565310"}
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {seminars.length > 1 ? (
        <div>
          <label htmlFor="seminar" className={label}>Seminar</label>
          <select id="seminar" name="seminar" className={field}>
            {seminars.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
      ) : (
        <input type="hidden" name="seminar" value={seminars[0]} />
      )}

      <div>
        <label htmlFor="name" className={label}>Name</label>
        <input id="name" name="name" required className={field} autoComplete="name" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="email" className={label}>Email</label>
          <input id="email" name="email" type="email" required className={field} autoComplete="email" />
        </div>
        <div>
          <label htmlFor="whatsapp" className={label}>WhatsApp number (with country code)</label>
          <input id="whatsapp" name="whatsapp" type="tel" required placeholder="+91 98XXXXXXXX" className={field} autoComplete="tel" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="city" className={label}>City / Country</label>
          <input id="city" name="city" className={field} autoComplete="address-level2" />
        </div>
        <div>
          <label htmlFor="attendees" className={label}>Attending as</label>
          <select id="attendees" name="attendees" className={field}>
            <option>Myself</option>
            <option>Couple</option>
            <option>Family</option>
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="note" className={label}>What do you hope to learn? (optional)</label>
        <textarea id="note" name="note" rows={3} className={field} />
      </div>

      {/* Spam trap: real people never see or fill this. */}
      {/* Spam trap: hidden from real visitors */}
<div
  style={{
    position: "absolute",
    width: "1px",
    height: "1px",
    padding: 0,
    margin: "-1px",
    overflow: "hidden",
    clip: "rect(0, 0, 0, 0)",
    whiteSpace: "nowrap",
    border: 0,
  }}
  aria-hidden="true"
>
  <label htmlFor="website">
    Website
    <input
      id="website"
      name="website"
      type="text"
      tabIndex={-1}
      autoComplete="off"
    />
  </label>
</div>

      <label className="flex items-start gap-3 text-sm text-earth-soft">
        <input type="checkbox" name="consent" required className="mt-1 h-4 w-4 accent-[#2f4a3a]" />
        <span>
          I agree to be contacted by email or WhatsApp about this seminar. 
        </span>
      </label>

      <button
        type="submit"
        disabled={status === "sending"}
        className="w-full rounded-sm bg-forest py-3 text-sm font-medium text-ivory transition-colors hover:bg-forest-dark disabled:opacity-60"
      >
        {status === "sending" ? "Registering…" : "Register"}
      </button>
      <p role="status" className="text-sm text-red-800">
        {status === "error" &&
          (error || "Something went wrong. Please try again, or message us on WhatsApp.")}
      </p>
    </form>
  );
}
