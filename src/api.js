// Central API client for the EventSphere backend.
// Base URL comes from VITE_API_URL (see .env), with a sensible local default.
const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

const TOKEN_KEY = "eventsphere:summer-2027:token";

export class ApiError extends Error {
  constructor(message, { status = 0, offline = false, data = null } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.offline = offline;
    this.data = data;
  }
}

export const isOffline = (error) => error?.offline === true;

function readToken() {
  try {
    return JSON.parse(localStorage.getItem(TOKEN_KEY) || "null");
  } catch {
    return null;
  }
}

async function request(
  path,
  { method = "GET", body, token, timeout = 15000 } = {},
) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  const headers = {};
  const authToken = token === undefined ? readToken() : token;
  if (authToken) headers.Authorization = `Bearer ${authToken}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });

    const text = await response.text();
    let data = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = { message: text };
      }
    }

    if (!response.ok) {
      throw new ApiError(
        data?.message || data?.error || `Request failed (${response.status})`,
        { status: response.status, data },
      );
    }
    return data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(
      error?.name === "AbortError"
        ? "The EventSphere server took too long to respond."
        : "The EventSphere server could not be reached.",
      { offline: true },
    );
  } finally {
    clearTimeout(timer);
  }
}

// ---------- shared helpers ----------

const pad = (value) => String(value).padStart(2, "0");

function asDate(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function isoDate(value) {
  const date = asDate(value);
  if (!date) return "";
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function time12(value) {
  const date = asDate(value);
  if (!date) return "";
  let hours = date.getHours();
  const suffix = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${pad(hours)}:${pad(date.getMinutes())} ${suffix}`;
}

function timeValue(value) {
  const date = asDate(value);
  if (!date) return "";
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function combineDateTime(dateValue, timeString) {
  const date = dateValue || isoDate(new Date());
  let hours = 9;
  let minutes = 0;
  const match = String(timeString || "")
    .trim()
    .match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)?$/i);
  if (match) {
    hours = Number(match[1]);
    minutes = Number(match[2]);
    const suffix = match[3]?.toUpperCase();
    if (suffix === "PM" && hours < 12) hours += 12;
    if (suffix === "AM" && hours === 12) hours = 0;
  }
  const local = new Date(`${date}T00:00:00`);
  local.setHours(hours, minutes, 0, 0);
  return Number.isNaN(local.getTime()) ? new Date().toISOString() : local.toISOString();
}

const refId = (value) => {
  if (!value) return "";
  if (typeof value === "object") return String(value._id || value.id || "");
  return String(value);
};

const splitProducts = (value) => {
  if (Array.isArray(value)) return value.filter(Boolean);
  return String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

const EVENT_STATUS_TO_UI = {
  Draft: "Planning",
  Published: "Upcoming",
  Ongoing: "Upcoming",
  Completed: "Completed",
  Cancelled: "Cancelled",
};

const EVENT_STATUS_TO_API = {
  Planning: "Draft",
  Upcoming: "Published",
  Ongoing: "Ongoing",
  Completed: "Completed",
  Cancelled: "Cancelled",
};

const BOOTH_STATUS_TO_UI = {
  Available: "Available",
  Reserved: "Reserved",
  Booked: "Occupied",
  Occupied: "Occupied",
};

const BOOTH_STATUS_TO_API = {
  Available: "Available",
  Reserved: "Reserved",
  Occupied: "Booked",
  Booked: "Booked",
};

const TONES = ["coral", "mint", "yellow", "blue"];
const toneFor = (value) => {
  const text = String(value || "");
  let hash = 0;
  for (let index = 0; index < text.length; index += 1) {
    hash = (hash * 31 + text.charCodeAt(index)) % 997;
  }
  return TONES[hash % TONES.length];
};

const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1400&q=85",
  "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1400&q=85",
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=85",
];
const fallbackImage = (seed) =>
  FALLBACK_IMAGES[
    Math.abs(
      String(seed || "")
        .split("")
        .reduce((sum, char) => sum + char.charCodeAt(0), 0),
    ) % FALLBACK_IMAGES.length
  ];

// ---------- adapters: API shape -> UI shape ----------

export function adaptEvent(event) {
  if (!event) return null;
  const start = asDate(event.startDate);
  const end = asDate(event.endDate);
  const id = refId(event);
  return {
    id,
    title: event.title || "Untitled event",
    category: event.category || "General",
    date: isoDate(start),
    endDate: isoDate(end) || isoDate(start),
    time: time12(start),
    timeValue: timeValue(start) || "09:00",
    location: event.location || "",
    theme: event.theme || "",
    description: event.description || "",
    status: EVENT_STATUS_TO_UI[event.status] || "Planning",
    apiStatus: event.status || "Draft",
    image: event.image || fallbackImage(event.category || id),
    gallery: Array.isArray(event.gallery) ? event.gallery : [],
    color: toneFor(event.category || id),
    createdBy: refId(event.createdBy),
    organizer:
      event.createdBy && typeof event.createdBy === "object"
        ? {
            id: refId(event.createdBy),
            name: event.createdBy.name || "",
            email: event.createdBy.email || "",
          }
        : null,
    createdAt: event.createdAt || null,
  };
}

export function eventPayload(record) {
  return {
    title: record.title,
    description: record.description || "",
    category: record.category || "",
    location: record.location || "",
    theme: record.theme || "",
    startDate: combineDateTime(record.date, record.time || record.timeValue || "09:00"),
    endDate: combineDateTime(record.endDate || record.date, "23:59"),
    status: EVENT_STATUS_TO_API[record.status] || "Draft",
    image: record.image || "",
  };
}

export function adaptSession(session) {
  if (!session) return null;
  const start = asDate(session.startTime);
  const end = asDate(session.endTime);
  return {
    id: refId(session),
    eventId: refId(session.event),
    title: session.title || "Untitled session",
    speaker: session.speaker || "",
    topic: session.topic || "Session",
    date: isoDate(start),
    time: time12(start),
    timeValue: timeValue(start) || "10:00",
    endTime: time12(end),
    endTimeValue: timeValue(end) || "10:45",
    location: session.room || "",
    description: session.description || "",
  };
}

export function sessionPayload(record) {
  return {
    event: record.eventId,
    title: record.title,
    speaker: record.speaker || "",
    topic: record.topic || "",
    room: record.location || record.room || "",
    description: record.description || "",
    startTime: combineDateTime(record.date, record.time || record.timeValue || "10:00"),
    endTime: combineDateTime(record.date, record.endTime || record.endTimeValue || "10:45"),
  };
}

export function adaptApplication(application) {
  if (!application) return null;
  const event =
    application.event && typeof application.event === "object"
      ? application.event
      : null;
  const exhibitor =
    application.exhibitor && typeof application.exhibitor === "object"
      ? application.exhibitor
      : null;
  const company =
    application.companyName || exhibitor?.company || exhibitor?.name || "Exhibitor";
  return {
    id: refId(application),
    company,
    applicant: exhibitor?.name || application.applicant || "",
    email: exhibitor?.email || application.email || "",
    eventId: refId(application.event),
    eventTitle: event?.title || application.eventTitle || "",
    applied: isoDate(application.createdAt) || isoDate(new Date()),
    status: application.status || "Pending",
    category: event?.category || application.category || "Exhibitor",
    businessDetails: application.businessDetails || "",
    boothPreference: application.boothPreference || "",
    assignedBooth: refId(application.assignedBooth),
    exhibitorId: refId(application.exhibitor),
  };
}

export function adaptBooth(booth) {
  if (!booth) return null;
  const exhibitor =
    booth.assignedExhibitor && typeof booth.assignedExhibitor === "object"
      ? booth.assignedExhibitor
      : null;
  return {
    id: refId(booth),
    number: booth.boothNumber || "",
    status: BOOTH_STATUS_TO_UI[booth.status] || "Available",
    apiStatus: booth.status || "Available",
    company: exhibitor?.company || exhibitor?.name || "",
    assignedExhibitor: refId(booth.assignedExhibitor),
    eventId: refId(booth.event),
    size: booth.size || "",
    price: booth.price ?? 0,
  };
}

export function boothPayload(patch) {
  const payload = {};
  if (patch.status !== undefined) {
    payload.status = BOOTH_STATUS_TO_API[patch.status] || "Available";
  }
  if (patch.assignedExhibitor !== undefined) {
    payload.assignedExhibitor = patch.assignedExhibitor || null;
  }
  if (patch.size !== undefined) payload.size = patch.size;
  if (patch.price !== undefined) payload.price = patch.price;
  return payload;
}

export function adaptExhibitor(exhibitor) {
  if (!exhibitor) return null;
  const name = exhibitor.name || exhibitor.company || "Exhibitor";
  return {
    id: refId(exhibitor),
    name,
    company: exhibitor.company || name,
    category: exhibitor.category || "Exhibitor",
    booth: exhibitor.booth || "Pending",
    eventId: refId(exhibitor.eventId),
    eventTitle: exhibitor.eventTitle || "",
    location: exhibitor.location || "",
    description: exhibitor.description || "",
    products: splitProducts(exhibitor.products),
    email: exhibitor.email || "",
    phone: exhibitor.phone || "",
    website: exhibitor.website || "",
    logo: exhibitor.logo || "",
    initials: String(name)
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase(),
    tone: toneFor(exhibitor.category || name),
  };
}

const NOTIFICATION_TITLES = [
  [/approved/i, "Application approved", "success"],
  [/rejected/i, "Application update", "info"],
  [/registered/i, "Registration confirmed", "success"],
  [/cancel/i, "Registration cancelled", "reminder"],
  [/message/i, "New message", "info"],
  [/event/i, "Event update", "info"],
];

export function adaptNotification(notification) {
  if (!notification) return null;
  const message = notification.message || notification.body || "";
  const match =
    NOTIFICATION_TITLES.find(([pattern]) => pattern.test(message)) || null;
  return {
    id: refId(notification),
    title: notification.title || match?.[1] || "EventSphere update",
    body: message,
    date: isoDate(notification.createdAt) || isoDate(new Date()),
    read: Boolean(notification.isRead ?? notification.read),
    type: notification.type || match?.[2] || "info",
  };
}

export function adaptMessage(message, currentUserId) {
  if (!message) return null;
  const sender =
    message.sender && typeof message.sender === "object"
      ? message.sender
      : null;
  const receiver =
    message.receiver && typeof message.receiver === "object"
      ? message.receiver
      : null;
  const senderId = refId(message.sender);
  const mine = senderId && String(senderId) === String(currentUserId || "");
  const created = asDate(message.createdAt);
  return {
    id: refId(message),
    by: mine ? "You" : sender?.name || "Organizer",
    text: message.content || "",
    time: created
      ? created.toLocaleString("en-US", {
          month: "short",
          day: "numeric",
          hour: "numeric",
          minute: "2-digit",
        })
      : "Just now",
    senderId,
    receiverId: refId(message.receiver),
    receiverName: receiver?.name || "",
  };
}

export function adaptProfile(user) {
  if (!user) return null;
  return {
    name: user.company || user.name || "Your company",
    applicant: user.name || "",
    email: user.email || "",
    phone: user.phone || "",
    category: user.category || "Exhibitor",
    description: user.description || "",
    website: user.website || "",
    products: user.products || "",
    logo: user.companyLogo || user.avatar || "",
    companyLogo: user.companyLogo || "",
  };
}

export function registrationEventId(registration) {
  if (!registration) return "";
  return refId(registration.event || registration.eventId);
}

// ---------- endpoint groups ----------

// ---------- uploads ----------

async function uploadFile(path, file, { token, folder, method = "POST" } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 45000);
  const form = new FormData();
  form.append("image", file, file.name || "upload");
  if (folder) form.append("folder", folder);

  const authToken = token === undefined ? readToken() : token;
  const headers = {};
  if (authToken) headers.Authorization = `Bearer ${authToken}`;

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: form,
      signal: controller.signal,
    });
    const text = await response.text();
    let data = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = { message: text };
      }
    }
    if (!response.ok) {
      throw new ApiError(data?.message || `Upload failed (${response.status})`, {
        status: response.status,
        data,
      });
    }
    return data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError("The image could not be uploaded right now.", {
      offline: true,
    });
  } finally {
    clearTimeout(timer);
  }
}

export const api = {
  uploads: {
    image: (file, token, folder) =>
      uploadFile("/uploads/image", file, { token, folder }),
    companyLogo: (file, token) =>
      uploadFile("/users/me/company-logo", file, { token, method: "PUT" }),
  },
  auth: {
    register: (body) =>
      request("/auth/register", { method: "POST", body, token: null }),
    login: (body) =>
      request("/auth/login", { method: "POST", body, token: null }),
    verifyOtp: (body) =>
      request("/auth/verify-otp", { method: "POST", body, token: null }),
    resendOtp: (body) =>
      request("/auth/resend-otp", { method: "POST", body, token: null }),
    forgotPassword: (body) =>
      request("/auth/forgot-password", { method: "POST", body, token: null }),
    resetPassword: (body) =>
      request("/auth/reset-password", { method: "POST", body, token: null }),
  },
  events: {
    list: (query = "") => request(`/events${query}`),
    get: (id) => request(`/events/${id}`),
    create: (body, token) => request("/events", { method: "POST", body, token }),
    update: (id, body, token) =>
      request(`/events/${id}`, { method: "PUT", body, token }),
    remove: (id, token) =>
      request(`/events/${id}`, { method: "DELETE", token }),
  },
  exhibitors: {
    directory: () => request("/exhibitors/directory"),
    list: () => request("/exhibitors"),
  },
  sessions: {
    list: (query = "") => request(`/sessions${query}`),
    create: (body, token) => request("/sessions", { method: "POST", body, token }),
    update: (id, body, token) =>
      request(`/sessions/${id}`, { method: "PUT", body, token }),
    remove: (id, token) =>
      request(`/sessions/${id}`, { method: "DELETE", token }),
  },
  applications: {
    my: (token) => request("/applications/my", { token }),
    list: (token, query = "") => request(`/applications${query}`, { token }),
    create: (body, token) =>
      request("/applications", { method: "POST", body, token }),
    decide: (id, body, token) =>
      request(`/applications/${id}`, { method: "PUT", body, token }),
    remove: (id, token) =>
      request(`/applications/${id}`, { method: "DELETE", token }),
  },
  booths: {
    list: (query = "") => request(`/booths${query}`),
    create: (body, token) => request("/booths", { method: "POST", body, token }),
    update: (id, body, token) =>
      request(`/booths/${id}`, { method: "PUT", body, token }),
    remove: (id, token) =>
      request(`/booths/${id}`, { method: "DELETE", token }),
  },
  registrations: {
    my: (token) => request("/registrations/my", { token }),
    create: (body, token) =>
      request("/registrations", { method: "POST", body, token }),
    update: (id, body, token) =>
      request(`/registrations/${id}`, { method: "PUT", body, token }),
  },
  notifications: {
    list: (token) => request("/notifications", { token }),
    read: (id, token) =>
      request(`/notifications/${id}/read`, { method: "PUT", token }),
    readAll: (token) =>
      request("/notifications/read-all", { method: "PUT", token }),
    remove: (id, token) =>
      request(`/notifications/${id}`, { method: "DELETE", token }),
  },
  users: {
    me: (token) => request("/users/me", { token }),
    updateMe: (body, token) =>
      request("/users/me", { method: "PUT", body, token }),
    staff: (token) => request("/users/staff", { token }),
  },
  messages: {
    list: (token) => request("/messages", { token }),
    thread: (userId, token) => request(`/messages/${userId}`, { token }),
    send: (body, token) => request("/messages", { method: "POST", body, token }),
  },
  feedback: {
    create: (body, token) =>
      request("/feedback", { method: "POST", body, token }),
    list: (query = "") => request(`/feedback${query}`),
  },
  contacts: {
    create: (body, token) =>
      request("/contacts", { method: "POST", body, token: token || null }),
    list: async (token) => {
      const list = await request("/contacts", { token });
      return (Array.isArray(list) ? list : []).map((item) => ({
        ...item,
        id: item.id || item._id,
      }));
    },
    markRead: async (id, status, token) => {
      const updated = await request(`/contacts/${id}/read`, {
        method: "PATCH",
        body: { status },
        token,
      });
      return { ...updated, id: updated.id || updated._id };
    },
    reply: async (id, reply, token) => {
      const updated = await request(`/contacts/${id}/reply`, {
        method: "POST",
        body: { reply },
        token,
      });
      return { ...updated, id: updated.id || updated._id };
    },
    remove: (id, token) => request(`/contacts/${id}`, { method: "DELETE", token }),
  },
  assistant: {
    ask: (message, history = []) =>
      request("/ai/chat", { method: "POST", body: { message, history }, timeout: 20000 }),
    suggestions: () => request("/ai/suggestions"),
  },
};

export { API_BASE };
