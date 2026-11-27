import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  MailCheck,
  RotateCcw,
} from "lucide-react";
import { useApp } from "../AppContext";
import { homeForRole, roleLabel } from "../authPaths";
import { authApi, AuthApiError } from "../authApi";
import { Notice, ThemeToggle } from "../components";
import GoogleAuthButton from "../GoogleAuthButton";

const roles = [
  ["attendee", "Attendee"],
  ["exhibitor", "Exhibitor"],
];

function AuthShell({ children, title, copy, asideTitle, asideCopy }) {
  return (
    <div className="auth-shell">
      <aside className="auth-aside">
        <div className="auth-illustration">
          <span className="auth-orb" />
          <span className="auth-flower">✳</span>
          <div className="auth-poster">
            <span>
              GOOD
              <br />
              THINGS
              <br />
              <em>
                ARE
                <br />
                GROWING.
              </em>
            </span>
            <small>EVENTSPHERE · SUMMER ’27</small>
          </div>
          <div className="auth-aside-copy">
            <span className="eyebrow eyebrow-light">
              {asideTitle || "There’s room for you here"}
            </span>
            <h2>{asideCopy || "Find your people.\nMake something happen."}</h2>
          </div>
        </div>
        <p className="auth-aside-foot">
          Good people. Fresh ideas. A little more sunshine.
        </p>
      </aside>
      <main className="auth-main">
        <div className="auth-theme-toggle">
          <ThemeToggle />
        </div>
        <div className="auth-card">
          <Link className="back-link" to="/">
            <ArrowLeft size={15} /> <span style={{ color: "#000" }}>Back to EventSphere</span>
          </Link>
          <span className="eyebrow">Welcome to the good stuff</span>
          <h1>{title}</h1>
          <p className="auth-intro">{copy}</p>
          {children}
        </div>
        <div className="auth-footer">
          Secured by EventSphere · A one-time code keeps your account safe
        </div>
      </main>
    </div>
  );
}

function PasswordField({
  label,
  name,
  value,
  onChange,
  placeholder = "At least 8 characters",
  required = true,
  autoComplete,
}) {
  const [shown, setShown] = useState(false);
  return (
    <label>
      {label}
      <span className="password-wrap">
        <input
          name={name}
          required={required}
          type={shown ? "text" : "password"}
          minLength={required ? 8 : undefined}
          value={value}
          onChange={(event) => onChange?.(event.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
        />
        <button
          type="button"
          onClick={() => setShown(!shown)}
          aria-label={shown ? "Hide password" : "Show password"}
        >
          {shown ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </span>
    </label>
  );
}

function RolePicker({ value, onChange }) {
  return (
    <fieldset className="role-picker">
      <legend>Continue as</legend>
      {roles.map(([id, label]) => (
        <button
          key={id}
          type="button"
          className={value === id ? "selected" : ""}
          aria-pressed={value === id}
          onClick={() => onChange(id)}
        >
          {label}
        </button>
      ))}
    </fieldset>
  );
}

export function LoginPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { requestLogin } = useApp();
  const from = location.state?.from || null;
  const [role, setRole] = useState(location.state?.role || "attendee");
  const [email, setEmail] = useState(location.state?.email || "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  const gateMessage = location.state?.gate
    ? "Please log in — or create an account — to keep exploring EventSphere."
    : "";
  const registeredMessage = location.state?.registered
    ? location.state?.mode === "demo"
      ? "Account created in demo mode. Log in with your email and password to continue."
      : "Your account is ready. Log in and we will send a 6-digit verification code to your email."
    : "";

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const result = await requestLogin({ email, password, role });
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    navigate("/verify-otp", { replace: true, state: { from } });
  }

  return (
    <AuthShell
      title="Welcome back."
      copy="Log in and we will send a one-time code to your email."
      asideTitle="Your next good day starts here"
    >
      <form className="auth-form" onSubmit={submit}>
        <Notice
          text={error || (dismissed ? "" : gateMessage || registeredMessage)}
          onClose={() => {
            setError("");
            setDismissed(true);
          }}
        />
        <RolePicker value={role} onChange={setRole} />
        <label>
          Email address
          <input
            required
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
          />
        </label>
        <PasswordField
          label="Password"
          value={password}
          onChange={setPassword}
          placeholder="Your registered password"
          autoComplete="current-password"
        />
        <div className="auth-link-row">
          <span>A 6-digit code arrives after this step.</span>
          <Link to="/forgot-password">Forgot password?</Link>
        </div>
        <button className="btn btn-primary btn-full" disabled={busy}>
          {busy ? (
            "Sending code…"
          ) : (
            <>
              Log in <ArrowRight size={16} />
            </>
          )}
        </button>
        <p className="auth-bottom">
          <span style={{ color: "#000" }}>New to EventSphere?</span>{" "}
          <Link to="/register" state={{ from, gate: location.state?.gate }}>
            Create an account
          </Link>
        </p>
      </form>
      <GoogleAuthButton mode="signin" role={role} />
    </AuthShell>
  );
}

export function RegisterPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { requestRegister, notify } = useApp();
  const from = location.state?.from || null;
  const [role, setRole] = useState(
    location.state?.role === "exhibitor" ? "exhibitor" : "attendee",
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [password, setPassword] = useState("");

  async function register(event) {
    event.preventDefault();
    setError("");
    const form = event.currentTarget;
    const fields = new FormData(form);
    if (password !== fields.get("confirm")) {
      setError("Your passwords don’t match yet.");
      return;
    }
    const name = String(fields.get("name") || "").trim();
    const email = String(fields.get("email") || "")
      .trim()
      .toLowerCase();
    const phone = String(fields.get("phone") || "").trim();
    const company = String(fields.get("company") || "").trim();
    const category = String(fields.get("category") || "");
    const description = String(fields.get("description") || "").trim();

    setBusy(true);
    const result = await requestRegister({
      name,
      email,
      phone,
      password,
      role,
      ...(role === "exhibitor" ? { company, category, description } : {}),
    });
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }

    notify(
      "Registration complete",
      `Your ${roleLabel(role)} account is ready. Log in and verify the one-time code.`,
      "success",
    );
    setPassword("");
    form.reset();
    navigate("/login", {
      replace: true,
      state: { from, email, role, registered: true, mode: result.mode },
    });
  }

  return (
    <AuthShell
      title="Make yourself at home."
      copy="Join as an attendee or exhibitor — your account is ready in a minute."
      asideTitle="There’s room for you here"
    >
      <form className="auth-form" onSubmit={register}>
        <Notice text={error} onClose={() => setError("")} />
        <RolePicker
          value={role}
          onChange={(nextRole) => {
            setRole(nextRole);
            setError("");
          }}
        />
        <label>
          Full name
          <input
            name="name"
            required
            placeholder="Your name"
            autoComplete="name"
          />
        </label>
        <div className="form-row">
          <label>
            {role === "exhibitor" ? "Business email" : "Email address"}
            <input
              name="email"
              required
              type="email"
              defaultValue={location.state?.email || ""}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </label>
          <label>
            Phone number
            <input
              name="phone"
              required
              type="tel"
              placeholder="(555) 000-0000"
              autoComplete="tel"
            />
          </label>
        </div>
        {role === "exhibitor" && (
          <>
            <label>
              Company name
              <input
                name="company"
                required
                placeholder="Your brand or company"
                autoComplete="organization"
              />
            </label>
            <label>
              Company category
              <select name="category" required defaultValue="">
                <option value="" disabled>
                  Select a category
                </option>
                {[
                  "Arts & Crafts",
                  "Food & Beverage",
                  "Home & Living",
                  "Fashion & Accessories",
                  "Health & Wellness",
                  "Technology",
                  "Other",
                ].map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </label>
            <label>
              Company description
              <textarea
                name="description"
                required
                rows="3"
                placeholder="Tell attendees about your company and products"
              />
            </label>
          </>
        )}
        <div className="form-row">
          <PasswordField
            label="Password"
            name="password"
            value={password}
            onChange={setPassword}
            placeholder="Create a password"
            autoComplete="new-password"
          />
          <PasswordField
            label="Confirm password"
            name="confirm"
            placeholder="Type it one more time"
            autoComplete="new-password"
          />
        </div>
        <button className="btn btn-primary btn-full" disabled={busy}>
          {busy ? (
            "Creating your account…"
          ) : (
            <>
              Create my account <ArrowRight size={16} />
            </>
          )}
        </button>
        <p className="auth-bottom">
          Already a member?{" "}
          <Link to="/login" state={{ from }}>
            Log in
          </Link>
        </p>
      </form>
      <GoogleAuthButton mode="signup" role={role} />
    </AuthShell>
  );
}

export function VerifyOtpPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { pendingOtp, verifyOtp, resendOtp, cancelOtp } = useApp();
  const from = location.state?.from || null;
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const inputs = useRef([]);
  const submitting = useRef(false);

  useEffect(() => {
    if (!pendingOtp) return;
    const tick = () =>
      setSeconds(
        Math.max(
          0,
          Math.ceil((pendingOtp.lastSentAt + 60000 - Date.now()) / 1000),
        ),
      );
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [pendingOtp]);

  useEffect(() => {
    if (pendingOtp) inputs.current[0]?.focus();
  }, [pendingOtp]);

  if (!pendingOtp?.email) return <Navigate to="/login" replace />;

  const code = digits.join("");
  const demoCode = pendingOtp.mode === "demo" ? pendingOtp.demoOtp : null;

  async function submit(value = code) {
    if (submitting.current || value.length !== 6) return;
    submitting.current = true;
    setBusy(true);
    setNotice("");
    const result = await verifyOtp(value);
    setBusy(false);
    submitting.current = false;
    if (!result.ok) {
      setNotice(result.message);
      setDigits(["", "", "", "", "", ""]);
      inputs.current[0]?.focus();
      return;
    }
    navigate(from || homeForRole(result.user.role), { replace: true });
  }

  function writeDigits(index, raw) {
    const clean = String(raw || "").replace(/\D/g, "");
    if (!clean) return;
    const next = [...digits];
    if (clean.length > 1) {
      clean
        .slice(0, 6 - index)
        .split("")
        .forEach((char, offset) => {
          next[index + offset] = char;
        });
      setDigits(next);
      const focusIndex = Math.min(index + clean.length, 5);
      inputs.current[focusIndex]?.focus();
      if (next.every(Boolean)) submit(next.join(""));
      return;
    }
    next[index] = clean;
    setDigits(next);
    if (index < 5) inputs.current[index + 1]?.focus();
    if (next.every(Boolean)) submit(next.join(""));
  }

  function onKeyDown(index, event) {
    if (event.key === "Backspace") {
      event.preventDefault();
      const next = [...digits];
      if (next[index]) {
        next[index] = "";
        setDigits(next);
        return;
      }
      if (index > 0) {
        next[index - 1] = "";
        setDigits(next);
        inputs.current[index - 1]?.focus();
      }
    }
    if (event.key === "ArrowLeft" && index > 0)
      inputs.current[index - 1]?.focus();
    if (event.key === "ArrowRight" && index < 5)
      inputs.current[index + 1]?.focus();
  }

  function onPaste(event) {
    event.preventDefault();
    writeDigits(0, event.clipboardData.getData("text"));
  }

  async function resend() {
    setNotice("");
    const result = await resendOtp();
    setNotice(result.message);
    if (result.ok) {
      setDigits(["", "", "", "", "", ""]);
      inputs.current[0]?.focus();
    }
  }

  function backToLogin() {
    cancelOtp();
    navigate("/login", {
      replace: true,
      state: { from, email: pendingOtp.email, role: pendingOtp.role },
    });
  }

  return (
    <AuthShell
      title="Check your inbox."
      copy={`We sent a 6-digit code to ${pendingOtp.email}. Enter it below to finish logging in.`}
      asideTitle="One small step, then you’re in"
    >
      <form
        className="auth-form"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <Notice text={notice} onClose={() => setNotice("")} />
        <div className="auth-code-badge">
          <MailCheck size={16} />{" "}
          <span>
            Code sent to <b className="otp-email">{pendingOtp.email}</b>
          </span>
        </div>
        {demoCode && (
          <div className="otp-demo">
            <span>Demo mode — your code:</span>
            <b>{demoCode}</b>
          </div>
        )}
        <div className="otp-inputs" onPaste={onPaste}>
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(node) => {
                inputs.current[index] = node;
              }}
              value={digit}
              onChange={(event) => writeDigits(index, event.target.value)}
              onKeyDown={(event) => onKeyDown(index, event)}
              inputMode="numeric"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              maxLength={1}
              aria-label={`Digit ${index + 1}`}
              required
            />
          ))}
        </div>
        <div className="otp-note">
          <span>Code expires in 10 minutes · 5 attempts allowed</span>
          <button type="button" onClick={resend} disabled={seconds > 0}>
            {seconds > 0 ? `Resend in ${seconds}s` : "Resend code"}
          </button>
        </div>
        <button
          className="btn btn-primary btn-full"
          disabled={busy || code.length !== 6}
        >
          {busy ? (
            "Verifying…"
          ) : (
            <>
              Verify & continue <ArrowRight size={16} />
            </>
          )}
        </button>
        {code.length === 6 && !busy && (
          <p className="auth-bottom otp-verified">
            <Check size={14} /> Code filled in — verifying automatically.
          </p>
        )}
        <div className="auth-link-row">
          <button type="button" className="link-button" onClick={backToLogin}>
            <RotateCcw size={13} /> Use a different account
          </button>
          <Link to="/login">Back to log in</Link>
        </div>
      </form>
    </AuthShell>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) return;
    setBusy(true);
    try {
      await authApi.forgotPassword({ email: trimmed });
      setSent(true);
    } catch (err) {
      setError(
        err instanceof AuthApiError && err.offline
          ? "The EventSphere server could not be reached. Please try again in a moment."
          : err?.message || "Something went wrong. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <AuthShell
        title="Check your inbox."
        copy="A reset link is on its way to your email."
        asideTitle="A fresh start is easy"
      >
        <div className="auth-form">
          <Notice
            text="If an account with that email exists, a password reset link has been sent. Please check your inbox (and spam folder)."
            onClose={() => setSent(false)}
          />
          <p className="auth-bottom">
            <Link className="btn btn-primary btn-full" to="/login">
              Back to log in <ArrowRight size={16} />
            </Link>
          </p>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Forgot your password?"
      copy="It happens. Enter the email you used and we will send you a reset link."
      asideTitle="A fresh start is easy"
    >
      <form className="auth-form" onSubmit={submit}>
        <Notice text={error} onClose={() => setError("")} />
        <label>
          Email address
          <input
            required
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
          />
        </label>
        <button className="btn btn-primary btn-full" disabled={busy || !email.trim()}>
          {busy ? (
            "Sending…"
          ) : (
            <>
              Send reset instructions <ArrowRight size={16} />
            </>
          )}
        </button>
        <p className="auth-bottom">
          Remembered it? <Link to="/login">Log in</Link>
        </p>
      </form>
    </AuthShell>
  );
}

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = (searchParams.get("token") || "").trim();
  const [one, setOne] = useState("");
  const [two, setTwo] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [linkInvalid, setLinkInvalid] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!done) return undefined;
    const timer = setTimeout(() => navigate("/login", { replace: true }), 2600);
    return () => clearTimeout(timer);
  }, [done, navigate]);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLinkInvalid(false);
    if (one.length < 8) {
      setError("Your password needs at least 8 characters.");
      return;
    }
    if (!/[a-zA-Z]/.test(one) || !/[0-9]/.test(one)) {
      setError("Your password must include at least one letter and one number.");
      return;
    }
    if (one !== two) {
      setError("Those passwords don’t match yet.");
      return;
    }
    setBusy(true);
    try {
      await authApi.resetPassword({ token, newPassword: one });
      setDone(true);
    } catch (err) {
      const message = err?.message || "Something went wrong. Please try again.";
      setError(message);
      if (err && err.status === 400) setLinkInvalid(true);
    } finally {
      setBusy(false);
    }
  }

  if (!token) {
    return (
      <AuthShell
        title="Reset link problem."
        copy="This link is missing its reset token."
        asideTitle="Ready when you are"
      >
        <div className="auth-form">
          <Notice
            text="This reset link is invalid or incomplete. Please request a fresh one."
            onClose={() => {}}
          />
          <p className="auth-bottom">
            <Link className="btn btn-primary btn-full" to="/forgot-password">
              Request a new reset link <ArrowRight size={16} />
            </Link>
          </p>
        </div>
      </AuthShell>
    );
  }

  if (done) {
    return (
      <AuthShell
        title="Password updated."
        copy="Your new password is ready to use."
        asideTitle="Ready when you are"
      >
        <div className="auth-form">
          <Notice
            text="Password updated! You can now log in with your new password."
            onClose={() => {}}
          />
          <p className="auth-bottom">Redirecting you to log in…</p>
          <Link className="btn btn-primary btn-full" to="/login">
            Back to log in <ArrowRight size={16} />
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Set a new password."
      copy="Choose a password you’ll remember next time."
      asideTitle="Ready when you are"
    >
      <form className="auth-form" onSubmit={submit}>
        <Notice text={error} onClose={() => setError("")} />
        {linkInvalid && (
          <p className="auth-bottom">
            <Link to="/forgot-password">
              Request a new reset link <ArrowRight size={14} />
            </Link>
          </p>
        )}
        <PasswordField
          label="New password"
          name="password"
          value={one}
          onChange={setOne}
          placeholder="At least 8 characters"
          autoComplete="new-password"
        />
        <PasswordField
          label="Confirm new password"
          name="confirm"
          value={two}
          onChange={setTwo}
          placeholder="Type it one more time"
          autoComplete="new-password"
        />
        <button className="btn btn-primary btn-full" disabled={busy || !one || !two}>
          {busy ? (
            "Updating…"
          ) : (
            <>
              Update password <ArrowRight size={16} />
            </>
          )}
        </button>
        <p className="auth-bottom">
          <Link to="/login">Back to log in</Link>
        </p>
      </form>
    </AuthShell>
  );
}
