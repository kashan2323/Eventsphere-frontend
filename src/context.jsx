import { useEffect, useState } from "react";
import { readStored } from "./data";
import { Context } from "./AppContext";
import { authApi } from "./authApi";
import {
  adaptApplication,
  adaptBooth,
  adaptEvent,
  adaptExhibitor,
  adaptMessage,
  adaptNotification,
  adaptProfile,
  adaptSession,
  api,
  boothPayload,
  eventPayload,
  isOffline,
  registrationEventId,
  sessionPayload,
} from "./api";

const DEMO_OTP_MINUTES = 10;
const DEMO_RESEND_SECONDS = 60;
const EMPTY_PROFILE = {
  name: "",
  category: "",
  description: "",
  email: "",
  website: "",
  products: "",
};

const normalizeEmail = (value) => String(value || "").trim().toLowerCase();
const normalizeUser = (user) => {
  const role = String(user?.role || "attendee").toLowerCase();
  return {
    ...user,
    id: String(user?.id || user?._id || ""),
    role: role === "admin" ? "organizer" : role,
  };
};
const apiRole = (role) => (role === "exhibitor" ? "Exhibitor" : "Attendee");
const adaptList = (list, adapter) =>
  Array.isArray(list) ? list.map(adapter).filter(Boolean) : [];

const duplicate = (list, value) =>
  list.includes(value) ? list : [...list, value];

export function AppProvider({ children }) {
  // Data collections come only from the API (MongoDB). Nothing is seeded here.
  const [events, setEvents] = useState([]);
  const [exhibitors, setExhibitors] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [applications, setApplications] = useState([]);
  const [booths, setBooths] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [token, setToken] = useState(() => readStored("token", null));
  const [pendingOtp, setPendingOtp] = useState(null);
  const [user, setUser] = useState(() => {
    const storedUser = readStored("user", null);
    return storedUser?.email && readStored("token", null) ? storedUser : null;
  });
  const [theme, setThemeState] = useState(() =>
    readStored("theme", "light") === "dark" ? "dark" : "light",
  );
  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [messages, setMessages] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [staff, setStaff] = useState([]);
  const [apiStatus, setApiStatus] = useState("connecting");

  // Only the auth session is cached locally. Every data collection is loaded
  // from the API so stale/demo records can never reappear in the UI.
  useEffect(() => {
    localStorage.setItem("eventsphere:summer-2027:token", JSON.stringify(token));
    localStorage.setItem("eventsphere:summer-2027:user", JSON.stringify(user));
  }, [token, user]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta)
      meta.setAttribute("content", theme === "dark" ? "#071A1C" : "#0F766E");
  }, [theme]);

  function setTheme(nextTheme) {
    const next = typeof nextTheme === "function" ? nextTheme(theme) : nextTheme;
    const normalized = next === "dark" ? "dark" : "light";
    setThemeState(normalized);
    document.documentElement.dataset.theme = normalized;
    localStorage.setItem(
      "eventsphere:summer-2027:theme",
      JSON.stringify(normalized),
    );
  }

  // Load every public collection from the API. The app keeps cached data in
  // localStorage so the very first paint is instant, then replaces it with the
  // live server response.
  async function refreshPublic() {
    try {
      const [eventData, exhibitorData, sessionData, boothData] =
        await Promise.all([
          api.events.list(),
          api.exhibitors.directory(),
          api.sessions.list(),
          api.booths.list(),
        ]);
      if (Array.isArray(eventData)) setEvents(adaptList(eventData, adaptEvent));
      if (Array.isArray(exhibitorData))
        setExhibitors(adaptList(exhibitorData, adaptExhibitor));
      if (Array.isArray(sessionData))
        setSessions(adaptList(sessionData, adaptSession));
      if (Array.isArray(boothData))
        setBooths(adaptList(boothData, adaptBooth));
      setApiStatus("online");
      return true;
    } catch {
      setApiStatus("offline");
      return false;
    }
  }

  // Personal collections require a bearer token.
  async function loadPrivate(sessionToken) {
    if (!sessionToken) return false;
    try {
      const me = await api.users.me(sessionToken);
      const normalized = normalizeUser(me);
      setUser(normalized);
      setProfile(adaptProfile(me));

      const role = normalized.role;
      const [regs, notes, msgs, staffList, apps] = await Promise.all([
        api.registrations.my(sessionToken).catch(() => []),
        api.notifications.list(sessionToken).catch(() => []),
        api.messages.list(sessionToken).catch(() => []),
        api.users.staff(sessionToken).catch(() => []),
        role === "organizer"
          ? api.applications.list(sessionToken).catch(() => [])
          : role === "exhibitor"
            ? api.applications.my(sessionToken).catch(() => [])
            : Promise.resolve([]),
      ]);

      if (Array.isArray(regs)) {
        setRegistrations(
          adaptList(regs, (reg) =>
            reg?.status === "Cancelled" ? null : registrationEventId(reg),
          ).filter(Boolean),
        );
      }
      if (Array.isArray(notes))
        setNotifications(adaptList(notes, adaptNotification));
      if (Array.isArray(msgs)) {
        const sorted = [...msgs].sort(
          (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
        );
        setMessages(adaptList(sorted, (msg) => adaptMessage(msg, normalized.id)));
      }
      setStaff(Array.isArray(staffList) ? staffList : []);
      if (Array.isArray(apps))
        setApplications(adaptList(apps, adaptApplication));
      setApiStatus("online");
      return true;
    } catch (error) {
      if (error?.status === 401) {
        setToken(null);
        setUser(null);
      }
      setApiStatus("offline");
      return false;
    }
  }

  useEffect(() => {
    refreshPublic();
    if (token) loadPrivate(token);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function requestRegister(payload) {
    const email = normalizeEmail(payload.email);
    const role = payload.role === "exhibitor" ? "exhibitor" : "attendee";
    try {
      await authApi.register({
        name: payload.name,
        email,
        password: payload.password,
        role: apiRole(role),
        phone: payload.phone,
        company: payload.company,
        category: payload.category,
        description: payload.description,
        website: payload.website,
        products: payload.products,
      });
      return {
        ok: true,
        mode: "live",
        email,
        role,
        message: "Registration successful. Please log in to continue.",
      };
    } catch (error) {
      setApiStatus("offline");
      return {
        ok: false,
        message: isOffline(error)
          ? "The server is unavailable. Please try again when it is online."
          : error.message || "Registration failed. Please try again.",
      };
    }
  }

  async function requestLogin({ email: emailValue, password, role }) {
    const email = normalizeEmail(emailValue);
    try {
      const data = await authApi.login({ email, password });
      const now = Date.now();
      setPendingOtp({
        email: normalizeEmail(data.email || email),
        role,
        mode: "live",
        expiresAt: now + DEMO_OTP_MINUTES * 60 * 1000,
        lastSentAt: now,
        attempts: 0,
      });
      return {
        ok: true,
        requiresOtp: true,
        mode: "live",
        message:
          data.message || "A 6-digit code has been sent to your email.",
      };
    } catch (error) {
      setApiStatus("offline");
      return {
        ok: false,
        message: isOffline(error)
          ? "The server is unavailable. Please try again when it is online."
          : error.message || "Login failed. Please try again.",
      };
    }
  }

  // Google's verified email replaces the password + OTP steps. The token is
  // validated again on the backend before we trust any account details.
  async function requestGoogleLogin({ credential, role }) {
    try {
      const data = await authApi.googleLogin({ credential, role });
      const sessionUser = normalizeUser(data.user);
      setToken(data.token || null);
      setUser(sessionUser);
      setPendingOtp(null);
      if (data.token) await loadPrivate(data.token);
      return {
        ok: true,
        user: sessionUser,
        mode: "live",
        isNewUser: Boolean(data.isNewUser),
      };
    } catch (error) {
      if (isOffline(error)) setApiStatus("offline");
      return {
        ok: false,
        message: isOffline(error)
          ? "The server is unavailable. Please try again when it is online."
          : error.message || "Google sign-in failed. Please try again.",
      };
    }
  }

  async function verifyOtp(code) {
    const pending = pendingOtp;
    if (!pending?.email)
      return {
        ok: false,
        message: "Your verification session has expired. Please log in again.",
      };

    try {
      const data = await authApi.verifyOtp({
        email: pending.email,
        otp: String(code),
      });
      const sessionUser = normalizeUser(data.user);
      setToken(data.token || null);
      setUser(sessionUser);
      setPendingOtp(null);
      if (data.token) await loadPrivate(data.token);
      return { ok: true, user: sessionUser, mode: "live" };
    } catch (error) {
      return {
        ok: false,
        message: error.message || "Could not verify the code. Please try again.",
      };
    }
  }

  async function resendOtp() {
    const pending = pendingOtp;
    if (!pending?.email)
      return {
        ok: false,
        message: "Please log in again to request a new code.",
      };

    const wait = Math.ceil(
      (pending.lastSentAt + DEMO_RESEND_SECONDS * 1000 - Date.now()) / 1000,
    );
    if (wait > 0)
      return {
        ok: false,
        message: `Please wait ${wait} second(s) before requesting another code.`,
      };

    try {
      const data = await authApi.resendOtp({ email: pending.email });
      const now = Date.now();
      setPendingOtp({
        ...pending,
        expiresAt: now + DEMO_OTP_MINUTES * 60 * 1000,
        lastSentAt: now,
        attempts: 0,
      });
      return {
        ok: true,
        mode: "live",
        message: data.message || "A new code has been sent to your email.",
      };
    } catch (error) {
      return {
        ok: false,
        message: error.message || "Could not resend the code. Please try again.",
      };
    }
  }

  function cancelOtp() {
    setPendingOtp(null);
  }

  function logout() {
    setUser(null);
    setToken(null);
    setPendingOtp(null);
    setApplications([]);
    setNotifications([]);
    setRegistrations([]);
    setMessages([]);
    setStaff([]);
  }

  // ---------- live mutations (API only) ----------

  async function saveEvent(record, existingId, imageFile) {
    try {
      const payload = {
        ...eventPayload(record),
        ...(existingId ? {} : { createBooths: true }),
      };
      if (imageFile) {
        try {
          const uploaded = await api.uploads.image(
            imageFile,
            token,
            "events",
          );
          if (uploaded?.url) payload.image = uploaded.url;
        } catch (uploadError) {
          if (!isOffline(uploadError)) throw uploadError;
          if (record.image) payload.image = record.image;
        }
      }
      const saved = existingId
        ? await api.events.update(existingId, payload, token)
        : await api.events.create(payload, token);
      const adapted = adaptEvent(saved);
      setEvents((previous) =>
        existingId
          ? previous.map((item) => (item.id === existingId ? adapted : item))
          : [adapted, ...previous],
      );
      if (!existingId) {
        const fresh = await api.booths.list();
        setBooths(adaptList(fresh, adaptBooth));
      }
      setApiStatus("online");
      return { ok: true, event: adapted };
    } catch (error) {
      setApiStatus("offline");
      return {
        ok: false,
        message: isOffline(error)
          ? "The server is unavailable. Connect to save this event."
          : error.message,
      };
    }
  }

  async function removeEvent(id) {
    try {
      await api.events.remove(id, token);
    } catch (error) {
      if (!isOffline(error)) return { ok: false, message: error.message };
    }
    const removedSessions = sessions
      .filter((session) => session.eventId === id)
      .map((session) => session.id);
    setEvents((previous) => previous.filter((event) => event.id !== id));
    setSessions((previous) =>
      previous.filter((session) => session.eventId !== id),
    );
    setBooths((previous) => previous.filter((booth) => booth.eventId !== id));
    setApplications((previous) =>
      previous.filter((application) => application.eventId !== id),
    );
    setRegistrations((previous) => previous.filter((eventId) => eventId !== id));
    setBookmarks((previous) =>
      previous.filter((sessionId) => !removedSessions.includes(sessionId)),
    );
    return { ok: true };
  }

  async function saveSession(record, editingId) {
    try {
      const payload = sessionPayload(record);
      const saved = editingId
        ? await api.sessions.update(editingId, payload, token)
        : await api.sessions.create(payload, token);
      const adapted = adaptSession(saved);
      setSessions((previous) =>
        editingId
          ? previous.map((item) => (item.id === editingId ? adapted : item))
          : [adapted, ...previous],
      );
      return { ok: true, session: adapted };
    } catch (error) {
      setApiStatus("offline");
      return {
        ok: false,
        message: isOffline(error)
          ? "The server is unavailable. Connect to save this session."
          : error.message,
      };
    }
  }

  async function removeSession(id) {
    try {
      await api.sessions.remove(id, token);
    } catch (error) {
      if (!isOffline(error)) return { ok: false, message: error.message };
    }
    setSessions((previous) => previous.filter((item) => item.id !== id));
    return { ok: true };
  }

  async function decideApplication(item, status) {
    try {
      let assignedBooth = item.assignedBooth || "";
      if (status === "Approved" && !assignedBooth) {
        const candidate = booths.find(
          (booth) =>
            booth.eventId === item.eventId && booth.status === "Available",
        );
        assignedBooth = candidate?.id || "";
      }
      const body = { status };
      if (assignedBooth) body.assignedBooth = assignedBooth;
      const updated = await api.applications.decide(item.id, body, token);
      setApplications((previous) =>
        previous.map((application) =>
          application.id === item.id
            ? adaptApplication(updated)
            : application,
        ),
      );
      const [apps, boothList] = await Promise.all([
        api.applications.list(token),
        api.booths.list(),
      ]);
      setApplications(adaptList(apps, adaptApplication));
      setBooths(adaptList(boothList, adaptBooth));
      return { ok: true };
    } catch (error) {
      setApiStatus("offline");
      return {
        ok: false,
        message: isOffline(error)
          ? "The server is unavailable. Try again when it is online."
          : error.message,
      };
    }
  }

  async function updateBooth(id, patch) {
    const exhibitor =
      patch.company !== undefined
        ? exhibitors.find(
            (item) =>
              item.name === patch.company || item.company === patch.company,
          )
        : null;
    const status =
      patch.company !== undefined
        ? patch.company
          ? exhibitor
            ? "Occupied"
            : "Reserved"
          : "Available"
        : patch.status;
    const payload = boothPayload({
      status,
      ...(patch.company !== undefined
        ? { assignedExhibitor: exhibitor?.id || null }
        : {}),
    });

    try {
      await api.booths.update(id, payload, token);
      const fresh = await api.booths.list();
      setBooths(adaptList(fresh, adaptBooth));
      return { ok: true };
    } catch (error) {
      setApiStatus("offline");
      return {
        ok: false,
        message: isOffline(error)
          ? "The server is unavailable. Try again when it is online."
          : error.message,
      };
    }
  }

  async function applyForEvent(eventId) {
    try {
      const created = await api.applications.create(
        {
          event: eventId,
          companyName: profile.name,
          businessDetails: profile.description,
          boothPreference: "",
        },
        token,
      );
      setApplications((previous) => [
        adaptApplication(created),
        ...previous,
      ]);
      return { ok: true, application: adaptApplication(created) };
    } catch (error) {
      setApiStatus("offline");
      return {
        ok: false,
        message: isOffline(error)
          ? "The server is unavailable. Your application was not saved."
          : error.message,
      };
    }
  }

  async function registerEvent(id) {
    try {
      await api.registrations.create({ eventId: id }, token);
      setRegistrations((previous) => duplicate(previous, id));
      return { ok: true };
    } catch (error) {
      if (/already registered/i.test(error?.message || "")) {
        setRegistrations((previous) => duplicate(previous, id));
        return { ok: true };
      }
      setApiStatus("offline");
      return {
        ok: false,
        message: isOffline(error)
          ? "The server is unavailable. Registration was not saved."
          : error.message,
      };
    }
  }

  async function markNotificationRead(id) {
    setNotifications((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, read: true } : item,
      ),
    );
    try {
      await api.notifications.read(id, token);
    } catch {
      /* keep optimistic state */
    }
  }

  async function markAllNotificationsRead() {
    setNotifications((previous) =>
      previous.map((item) => ({ ...item, read: true })),
    );
    try {
      await api.notifications.readAll(token);
    } catch {
      /* keep optimistic state */
    }
  }

  async function deleteNotification(id) {
    setNotifications((previous) =>
      previous.filter((item) => item.id !== id),
    );
    try {
      await api.notifications.remove(id, token);
    } catch {
      /* keep optimistic state */
    }
  }

  async function saveProfile(record, logoFile) {
    try {
      let logo = record.logo || "";
      let logoPublicId = record.companyLogoPublicId || "";
      if (logoFile) {
        const uploaded = await api.uploads.companyLogo(logoFile, token);
        if (uploaded?.user) {
          logo = uploaded.user.companyLogo || logo;
          logoPublicId = uploaded.user.companyLogoPublicId || logoPublicId;
        }
      }
      const updated = await api.users.updateMe(
        {
          company: record.name,
          email: record.email,
          category: record.category,
          description: record.description,
          website: record.website,
          products: record.products,
          ...(logoFile ? { companyLogo: logo, companyLogoPublicId: logoPublicId } : {}),
        },
        token,
      );
      const nextProfile = adaptProfile(updated);
      setProfile(nextProfile);
      setUser(normalizeUser(updated));
      setExhibitors((previous) =>
        previous.map((item) =>
          item.id === normalizeUser(updated).id
            ? adaptExhibitor({
                ...item,
                name: nextProfile.name,
                category: nextProfile.category,
                description: nextProfile.description,
                email: nextProfile.email,
                website: nextProfile.website,
                products: nextProfile.products,
                logo: nextProfile.logo,
              })
            : item,
        ),
      );
      return { ok: true, profile: nextProfile };
    } catch (error) {
      setApiStatus("offline");
      return {
        ok: false,
        message: isOffline(error)
          ? "The server is unavailable. Your profile was not saved."
          : error.message,
      };
    }
  }

  async function sendMessage(text) {
    const content = String(text || "").trim();
    if (!content) return { ok: false, message: "Write a message first." };
    const receiverId =
      messages.find(
        (message) => String(message.senderId) !== String(user?.id || ""),
      )?.senderId ||
      (staff[0] && (staff[0]._id || staff[0].id)) ||
      events[0]?.organizer?.id ||
      events[0]?.createdBy;

    if (!receiverId)
      return {
        ok: false,
        message: "No organizer is available to message yet.",
      };

    try {
      const created = await api.messages.send(
        { receiver: receiverId, content },
        token,
      );
      setMessages((previous) => [
        ...previous,
        adaptMessage(created, user?.id),
      ]);
      return { ok: true };
    } catch (error) {
      setApiStatus("offline");
      return {
        ok: false,
        message: isOffline(error)
          ? "The server is unavailable. Your message was not sent."
          : error.message,
      };
    }
  }

  async function submitFeedback({ eventId, rating, comment }) {
    try {
      await api.feedback.create(
        { event: eventId, rating, comment },
        token,
      );
      return { ok: true };
    } catch (error) {
      setApiStatus("offline");
      return {
        ok: false,
        message: isOffline(error)
          ? "The server is unavailable. Feedback was not saved."
          : error.message,
      };
    }
  }

  async function submitContact({ name, email, subject, message }) {
    try {
      await api.contacts.create(
        { name, email, subject, message },
        token || null,
      );
      return { ok: true };
    } catch (error) {
      return {
        ok: false,
        message: isOffline(error)
          ? "The server could not be reached. Your message was not sent."
          : error.message,
      };
    }
  }

  async function loadContacts() {
    try {
      const list = await api.contacts.list(token);
      setContacts(Array.isArray(list) ? list : []);
      return { ok: true };
    } catch (error) {
      return {
        ok: false,
        message: isOffline(error)
          ? "The server could not be reached."
          : error.message,
      };
    }
  }

  async function markContactRead(id, status = "Read") {
    try {
      const updated = await api.contacts.markRead(id, status, token);
      setContacts((previous) =>
        previous.map((item) => (item.id === id ? { ...item, ...updated } : item)),
      );
      return { ok: true };
    } catch (error) {
      return { ok: false, message: error.message };
    }
  }

  async function replyContact(id, reply) {
    try {
      const updated = await api.contacts.reply(id, reply, token);
      setContacts((previous) =>
        previous.map((item) => (item.id === id ? { ...item, ...updated } : item)),
      );
      return { ok: true, item: updated, emailDelivered: updated.emailDelivered };
    } catch (error) {
      return { ok: false, message: error.message };
    }
  }

  async function removeContact(id) {
    try {
      await api.contacts.remove(id, token);
      setContacts((previous) => previous.filter((item) => item.id !== id));
      return { ok: true };
    } catch (error) {
      return { ok: false, message: error.message };
    }
  }

  const value = {
    events,
    exhibitors,
    sessions,
    applications,
    booths,
    notifications,
    bookmarks,
    registrations,
    user,
    token,
    pendingOtp,
    profile,
    messages,
    contacts,
    staff,
    apiStatus,
    theme,
    setTheme,
    requestRegister,
    requestLogin,
    requestGoogleLogin,
    verifyOtp,
    resendOtp,
    cancelOtp,
    logout,
    refreshPublic,
    setEvents,
    setExhibitors,
    setSessions,
    setApplications,
    setBooths,
    setNotifications,
    setBookmarks,
    setRegistrations,
    setUser,
    setProfile,
    setMessages,
    saveEvent,
    removeEvent,
    saveSession,
    removeSession,
    decideApplication,
    updateBooth,
    applyForEvent,
    registerEvent,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
    saveProfile,
    sendMessage,
    submitFeedback,
    submitContact,
    loadContacts,
    markContactRead,
    replyContact,
    removeContact,
    toggleBookmark: (id) =>
      setBookmarks((previous) =>
        previous.includes(id)
          ? previous.filter((item) => item !== id)
          : [...previous, id],
      ),
    notify: (title, body, type = "info") =>
      setNotifications((previous) => [
        {
          id: `n${Date.now()}`,
          title,
          body,
          date: new Date().toISOString().slice(0, 10),
          read: false,
          type,
        },
        ...previous,
      ]),
  };

  return <Context.Provider value={value}>{children}</Context.Provider>;
}
