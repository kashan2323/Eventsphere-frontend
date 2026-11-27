import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useApp } from "./AppContext";
import { homeForRole } from "./authPaths";
import { Notice } from "./components";

const CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID || "").trim();
const SCRIPT_ID = "eventsphere-google-gis";

// Load Google Identity Services once and reuse it on both auth pages.
function loadGoogleIdentity() {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (window.google?.accounts?.id) return Promise.resolve(window.google);

  return new Promise((resolve) => {
    const existing = document.getElementById(SCRIPT_ID);
    if (existing) {
      const done = () =>
        resolve(window.google?.accounts?.id ? window.google : null);
      existing.addEventListener("load", done, { once: true });
      existing.addEventListener("error", () => resolve(null), { once: true });
      if (existing.dataset.loaded === "true") done();
      return;
    }

    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => {
      script.dataset.loaded = "true";
      resolve(window.google?.accounts?.id ? window.google : null);
    };
    script.onerror = () => resolve(null);
    document.head.appendChild(script);
  });
}

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24s.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

// Renders the official Google button when a client ID is configured.
// Otherwise it shows a styled brand button that explains the missing setup.
export default function GoogleAuthButton({ mode = "signin", role = "attendee" }) {
  const containerRef = useRef(null);
  const signInRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { requestGoogleLogin, notify } = useApp();
  const [state, setState] = useState(CLIENT_ID ? "loading" : "unconfigured");
  const [error, setError] = useState("");

  const from = location.state?.from || null;
  const label = mode === "signup" ? "Sign up with Google" : "Continue with Google";

  // Keep the callback fresh without re-rendering the Google button each time
  // the auth context updates.
  useEffect(() => {
    signInRef.current = async (credential) => {
      setError("");
      const result = await requestGoogleLogin({ credential, role });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      notify(
        result.isNewUser ? "Welcome to EventSphere" : "Welcome back",
        `Signed in with Google as ${result.user?.name || result.user?.email || "member"}.`,
        "success",
      );
      navigate(from || homeForRole(result.user?.role), { replace: true });
    };
  });

  useEffect(() => {
    if (!CLIENT_ID || !containerRef.current) return undefined;
    const controller = new AbortController();
    const container = containerRef.current;
    setState("loading");

    loadGoogleIdentity().then((google) => {
      if (controller.signal.aborted) return;
      if (!google) {
        setState("unavailable");
        return;
      }
      try {
        google.accounts.id.initialize({
          client_id: CLIENT_ID,
          callback: ({ credential }) => signInRef.current?.(credential),
          ux_mode: "popup",
          auto_select: false,
          cancel_on_tap_outside: true,
        });
        container.innerHTML = "";
        const width = Math.min(
          Math.max(container.parentElement?.offsetWidth || 320, 260),
          420,
        );
        google.accounts.id.renderButton(container, {
          theme: "outline",
          size: "large",
          shape: "pill",
          text: mode === "signup" ? "signup_with" : "continue_with",
          logo_alignment: "left",
          width,
        });
        setState("ready");
      } catch {
        setState("unavailable");
      }
    });

    return () => {
      controller.abort();
      if (container) container.innerHTML = "";
    };
  }, [mode]);

  function explainSetup() {
    if (!CLIENT_ID) {
      setError(
        "Google sign-in is not configured yet. Add VITE_GOOGLE_CLIENT_ID to the frontend .env and GOOGLE_CLIENT_ID to the backend .env, then restart both servers.",
      );
      return;
    }
    if (state === "unavailable") {
      setError(
        "Google sign-in could not load. Check your internet connection and try again.",
      );
    }
  }

  return (
    <div className="auth-google-section">
      <div className="auth-divider">
        <span>or</span>
      </div>
      <div className="google-auth-wrap" aria-busy={state === "loading"}>
        <div
          ref={containerRef}
          className={`google-auth-google${state === "ready" ? "" : " is-hidden"}`}
        />
        {state !== "ready" && (
          <button
            type="button"
            className="google-fallback"
            onClick={explainSetup}
            disabled={state === "loading"}
          >
            <GoogleMark />
            <span>
              {state === "loading" ? "Loading Google…" : label}
            </span>
          </button>
        )}
      </div>
      <Notice text={error} onClose={() => setError("")} />
    </div>
  );
}
