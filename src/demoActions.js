export function createApplicationRecord({
  company,
  applicant,
  email,
  eventId,
  category,
}) {
  return {
    id: `a${Date.now()}`,
    company,
    applicant,
    email,
    eventId,
    applied: new Date().toISOString().slice(0, 10),
    status: "Pending",
    category,
  };
}

export function daysUntil(date) {
  if (!date) return 0;
  const eventDay = new Date(`${date}T12:00:00`).getTime();
  return Math.max(0, Math.ceil((eventDay - Date.now()) / 86_400_000));
}
