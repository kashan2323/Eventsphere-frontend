// Combines the event's local date + time ("09:00", "09:00 AM" or "18:30")
// into a Date in the visitor's timezone.
export function eventStartDate(event) {
  if (!event?.date) return null;
  const raw = String(event.timeValue || event.time || "09:00").trim();
  const match = raw.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  let hours = 9;
  let minutes = 0;
  if (match) {
    hours = Number(match[1]);
    minutes = Number(match[2]);
    const meridiem = String(match[3] || "").toUpperCase();
    if (meridiem === "PM" && hours < 12) hours += 12;
    if (meridiem === "AM" && hours === 12) hours = 0;
    if (!meridiem) hours = Math.min(23, Math.max(0, hours));
  }
  const [year, month, day] = String(event.date).split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day, hours, minutes, 0);
}
