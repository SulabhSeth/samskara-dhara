/**
 * Samskara Dhara — seminar registrations.
 * Saves each registration to the "Registrations" tab of this Google Sheet and
 * emails a confirmation to the participant and a notification to you.
 */
const SECRET = "PUT-A-LONG-RANDOM-STRING-HERE"; // same value as REGISTRATION_SECRET in .env.local
const OWNER_EMAIL = "sukavakadas@gmail.com";
const GROUP_LINK = ""; // WhatsApp group invite link (optional)

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  if (d.secret !== SECRET) return out({ ok: false });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
        const ss = SpreadsheetApp.openById("1ZduW27k6z799KkLue9BVf03cqC6ZSjKCmVDc7G5nQVg");
    let sh = ss.getSheetByName("Registrations");
    if (!sh) {
      sh = ss.insertSheet("Registrations");
      sh.appendRow(["Time", "Seminar", "Name", "Email", "WhatsApp", "City", "Attending as", "Note", "Consent"]);
      sh.setFrozenRows(1);
    }
    sh.appendRow([new Date(), d.seminar, d.name, d.email, "'" + d.whatsapp, d.city, d.attendees, d.note, "Yes"]);
  } finally {
    lock.releaseLock();
  }

  // Email problems must not lose the registration, which is already saved.
  try {
    const group = GROUP_LINK
      ? `<p>Join the WhatsApp group for updates: <a href="${GROUP_LINK}">${GROUP_LINK}</a></p>` : "";
    MailApp.sendEmail({
      to: d.email,
      name: "Samskara Dhara",
      replyTo: OWNER_EMAIL,
      subject: "Registration confirmed — " + d.seminar,
      htmlBody:
        `<p>Hare Kṛṣṇa ${esc(d.name)},</p>` +
        `<p>Your registration for <b>${esc(d.seminar)}</b> is confirmed.</p>` +
        `<p>The seminar is online and offered on a voluntary donation basis. We will email and WhatsApp you the date, time and joining link before it begins.</p>` +
        group +
        `<p>Your servant,<br>Samskara Dhara</p>`,
    });
    MailApp.sendEmail(
      OWNER_EMAIL,
      "New registration: " + d.name,
      `${d.name}\n${d.email}\n${d.whatsapp}\n${d.city}\n${d.attendees}\n${d.seminar}\n${d.note}`
    );
  } catch (err) {}

  return out({ ok: true });
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}
