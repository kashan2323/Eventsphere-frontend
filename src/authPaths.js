export const destinations = {
  organizer: "/admin/dashboard",
  exhibitor: "/exhibitor/dashboard",
  attendee: "/attendee/dashboard",
};

export const roleLabel = (role) =>
  role === "exhibitor"
    ? "Exhibitor"
    : role === "organizer" || role === "admin"
      ? "Organizer"
      : "Attendee";

export const homeForRole = (role) =>
  destinations[role === "admin" ? "organizer" : role] || "/";
