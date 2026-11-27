// Thin wrapper around the EventSphere backend auth endpoints.
// Set VITE_API_URL in .env to point at a different server.
const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");
const REQUEST_TIMEOUT_MS = 8000;

export class AuthApiError extends Error {
  constructor(message, { status = 0, offline = false } = {}) {
    super(message);
    this.name = "AuthApiError";
    this.status = status;
    this.offline = offline;
  }
}

async function post(path, body) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    throw new AuthApiError("The EventSphere server could not be reached.", {
      offline: true,
    });
  } finally {
    clearTimeout(timer);
  }

  let data = {};
  try {
    data = await response.json();
  } catch {
    /* empty body */
  }

  if (!response.ok) {
    throw new AuthApiError(
      data.message || "Something went wrong. Please try again.",
      { status: response.status },
    );
  }
  return data;
}

export const authApi = {
  register: (payload) => post("/auth/register", payload),
  login: (payload) => post("/auth/login", payload),
  googleLogin: (payload) => post("/auth/google", payload),
  verifyOtp: (payload) => post("/auth/verify-otp", payload),
  resendOtp: (payload) => post("/auth/resend-otp", payload),
  forgotPassword: (payload) => post("/auth/forgot-password", payload),
  resetPassword: (payload) => post("/auth/reset-password", payload),
};
