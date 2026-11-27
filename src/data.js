// No demo/default records live here any more.
// All collections start empty and are filled only from the backend (MongoDB).
export const initialEvents = [];
export const initialExhibitors = [];
export const initialSessions = [];
export const initialApplications = [];
export const initialBooths = [];
export const initialNotifications = [];

export function readStored(key, fallback) {
  try {
    const raw = localStorage.getItem(`eventsphere:summer-2027:${key}`);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
