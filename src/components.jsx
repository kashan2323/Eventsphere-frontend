import { useEffect, useRef, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  ArrowDownRight,
  ArrowRight,
  Bell,
  CalendarDays,
  ChevronDown,
  Flower2,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from "lucide-react";
import { useApp } from "./AppContext";
import { startInkTransition } from "./lib/ink-transition";
import { useInView, useTilt } from "./hooks";

function AnimatedValue({ value }) {
  const text = String(value);
  const [display, setDisplay] = useState(text);
  const frameRef = useRef(0);
  useEffect(() => {
    const match = text.match(
      /^([^\w]*?)([\d,]+(?:\.\d+)?)(\s?(?:%|k|m|b|x|\+)?)$/i,
    );
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!match || reduce) {
      frameRef.current = requestAnimationFrame(() => setDisplay(text));
      return () => cancelAnimationFrame(frameRef.current);
    }
    const [, prefix, raw, suffix] = match;
    const target = Number(raw.replaceAll(",", ""));
    if (!Number.isFinite(target)) {
      frameRef.current = requestAnimationFrame(() => setDisplay(text));
      return () => cancelAnimationFrame(frameRef.current);
    }
    const grouped = raw.includes(",");
    const decimals = raw.split(".")[1]?.length || 0;
    const started = performance.now();
    function tick(now) {
      const progress = Math.min(1, (now - started) / 900);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = target * eased;
      const formatted = grouped
        ? Math.round(current).toLocaleString("en-US")
        : current.toFixed(decimals);
      setDisplay(`${prefix}${formatted}${suffix}`);
      if (progress < 1) frameRef.current = requestAnimationFrame(tick);
    }
    frameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameRef.current);
  }, [text]);
  return <>{display}</>;
}

export function PageTitle({ eyebrow, title, copy, action }) {
  return (
    <div className="page-title" data-reveal>
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        {copy && <p>{copy}</p>}
      </div>
      {action && <div className="page-title-action">{action}</div>}
    </div>
  );
}
export function Badge({ children, tone }) {
  const normalized =
    tone ||
    String(children || "")
      .toLowerCase()
      .replaceAll(" ", "-");
  return <span className={`badge badge-${normalized}`}>{children}</span>;
}
export function StatCard({
  label,
  value,
  change,
  icon: Icon,
  tone = "peach",
  note,
}) {
  return (
    <article className="stat-card" data-reveal>
      <div className={`stat-icon ${tone}`}>{Icon && <Icon size={19} />}</div>
      <span className="stat-label">{label}</span>
      <strong>
        <AnimatedValue value={value} />
      </strong>
      <div className="stat-foot">
        <span className="positive">
          <ArrowDownRight size={14} />
          {change}
        </span>
        <span>{note || "vs. last month"}</span>
      </div>
    </article>
  );
}
export function EventCard({ event, compact = false, index = 0 }) {
  const cardRef = useRef(null);
  const visible = useInView(cardRef, { once: true, amount: 0.2 });
  useTilt(cardRef, { max: 7 });
  const revealDelay = `${Math.min(index, 8) * 0.14}s`;
  return (
    <article
      ref={cardRef}
      className={`event-card ${compact ? "compact" : ""} ${visible ? "ec-visible" : "ec-hidden"}`}
      style={{ "--reveal-delay": revealDelay }}
    >
      <span className="ec-spot" aria-hidden="true" />
      <Link
        className="event-image"
        to={`/events/${event.id}`}
        style={{
          backgroundImage: `linear-gradient(0deg, rgba(19,44,37,.23), transparent 68%), url("${event.image}")`,
        }}
        aria-label={`View ${event.title}`}
      >
        <Badge tone={event.color}>{event.category}</Badge>
        <span className="image-arrow">
          <ArrowRight size={18} />
        </span>
      </Link>
      <div className="event-card-body">
        <div className="event-date">
          <CalendarDays size={14} />
          {new Date(`${event.date}T12:00:00`).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </div>
        <h3>
          <Link to={`/events/${event.id}`}>{event.title}</Link>
        </h3>
        <p>{event.location}</p>
        <div className="event-card-foot">
          <span>{event.time}</span>
          <Link to={`/events/${event.id}`} aria-label={`See ${event.title}`}>
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </article>
  );
}
export function ExhibitorCard({ exhibitor }) {
  return (
    <article className="exhibitor-card" data-reveal>
      <div className={`brand-mark ${exhibitor.tone}`}>
        {exhibitor.logo ? (
          <img src={exhibitor.logo} alt="" />
        ) : (
          exhibitor.initials
        )}
      </div>
      <div className="exhibitor-card-content">
        <Badge tone="neutral">{exhibitor.category}</Badge>
        <h3>
          <Link to={`/exhibitors/${exhibitor.id}`}>{exhibitor.name}</Link>
        </h3>
        <p>{exhibitor.description}</p>
        <div className="exhibitor-card-foot">
          <span>Booth {exhibitor.booth}</span>
          <Link className="text-link" to={`/exhibitors/${exhibitor.id}`}>
            View profile <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </article>
  );
}
export function EmptyState({
  title = "Nothing here yet",
  copy = "Try another search or check back soon.",
  icon: Icon = Flower2,
}) {
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <Icon size={23} />
      </span>
      <h3>{title}</h3>
      <p>{copy}</p>
    </div>
  );
}
export function Notice({ text, onClose }) {
  return text ? (
    <div className="notice" role="status" aria-live="polite">
      <span>{text}</span>
      <button
        className="icon-button"
        aria-label="Dismiss message"
        onClick={onClose}
      >
        <X size={16} />
      </button>
    </div>
  ) : null;
}
export function ThemeToggle() {
  const { theme, setTheme } = useApp();
  const isDark = theme === "dark";
  const buttonRef = useRef(null);
  function toggleTheme() {
    const next = isDark ? "light" : "dark";
    const button = buttonRef.current;
    if (!button) {
      setTheme(next);
      return;
    }
    const { left, top, width, height } = button.getBoundingClientRect();
    startInkTransition(left + width / 2, top + height / 2, () =>
      setTheme(next),
    );
  }
  return (
    <button
      ref={buttonRef}
      type="button"
      className={`theme-toggle ${isDark ? "is-dark" : "is-light"}`}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      aria-pressed={isDark}
      title={`${isDark ? "Dark" : "Light"} mode`}
      onClick={toggleTheme}
    >
      <span className="theme-toggle-icon theme-toggle-sun" aria-hidden="true">
        <Sun size={17} />
      </span>
      <span className="theme-toggle-icon theme-toggle-moon" aria-hidden="true">
        <Moon size={17} />
      </span>
    </button>
  );
}
export function SearchField({ value, onChange, placeholder = "Search…" }) {
  return (
    <label className="search-field">
      <Search size={17} />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
        >
          <X size={14} />
        </button>
      )}
    </label>
  );
}
export function FilterSelect({
  value,
  onChange,
  options,
  label = "All categories",
}) {
  const items = options.map((item) =>
    typeof item === "string" ? { value: item, label: item } : item,
  );
  return (
    <label className="select-wrap">
      <span className="sr-only">Filter</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{label}</option>
        {items.map((x) => (
          <option key={x.value} value={x.value}>
            {x.label}
          </option>
        ))}
      </select>
      <ChevronDown size={15} />
    </label>
  );
}
export function PublicLayout() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useApp();
  const navigate = useNavigate();
  const links = [
    ["Events", "/events"],
    ["Exhibitors", "/exhibitors"],
    ["Schedule", "/schedule"],
    ["About", "/about"],
  ];
  const dashboardPath =
    user?.role === "organizer"
      ? "/admin/dashboard"
      : user?.role
        ? `/${user.role}/dashboard`
        : "/";
  function signOut() {
    logout();
    navigate("/");
  }
  return (
    <div className="site-shell">
      <header className="public-header">
        <div className="header-inner">
          <Link className="wordmark" to="/" aria-label="EvenySphere — home">
            <img className="wordmark-logo brand-logo" src="/web%20logo.png" alt="EvenySphere" />
          </Link>
          <nav className={open ? "public-nav expanded" : "public-nav"}>
            {links.map(([label, path]) => (
              <NavLink key={path} to={path} onClick={() => setOpen(false)}>
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="header-actions">
            <ThemeToggle />
            {user ? (
              <>
                <Link className="header-user" to={dashboardPath}>
                  <span className="avatar-mini">{user.name?.[0] || "S"}</span>
                  {user.name?.split(" ")[0] || "My space"}
                </Link>
                <button className="btn btn-outline btn-small" onClick={signOut}>
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link className="login-link" to="/login">
                  Log in
                </Link>
                <Link className="btn btn-primary btn-small" to="/register">
                  Join the community <ArrowRight size={15} />
                </Link>
              </>
            )}
            <button
              className="mobile-toggle"
              aria-label="Toggle navigation"
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="public-footer">
        <div className="footer-main">
          <div>
            <Link
              className="wordmark footer-wordmark"
              to="/"
              aria-label="EvenySphere — home"
            >
              <img
                className="wordmark-logo brand-logo"
                src="/web%20logo.png"
                alt="EvenySphere"
              />
            </Link>
            <p>
              Good people. Fresh ideas.
              <br />A little more sunshine in every gathering.
            </p>
          </div>
          <div>
            <h4>Explore</h4>
            <Link to="/events">Upcoming events</Link>
            <Link to="/exhibitors">Meet the makers</Link>
            <Link to="/schedule">Event schedule</Link>
            <Link to="/floor-plan">Exhibition floor plan</Link>
          </div>
          <div>
            <h4>EventSphere</h4>
            <Link to="/about">Our story</Link>
            <Link to="/contact">Get in touch</Link>
            <Link to="/feedback">Feedback & support</Link>
          </div>
          <div className="footer-note">
            <span className="sun-stamp">
              <Sun size={23} />
            </span>
            <p>
              Make room for
              <br />
              <strong>good things.</strong>
            </p>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 EventSphere Management</span>
          <span>A bright little frontend demo · Local data only</span>
        </div>
      </footer>
    </div>
  );
}

const navigation = {
  admin: {
    title: "Organizer studio",
    links: [
      ["Overview", "/admin", "overview"],
      ["Manage events", "/admin/events", "events"],
      ["Applications", "/admin/applications", "applications"],
      ["Booth plan", "/admin/booths", "booths"],
      ["Schedule", "/admin/schedule", "schedule"],
      ["Messages", "/admin/messages", "messages"],
      ["Analytics", "/admin/analytics", "analytics"],
    ],
  },
  exhibitor: {
    title: "Exhibitor space",
    links: [
      ["Overview", "/exhibitor", "overview"],
      ["Company profile", "/exhibitor/profile", "profile"],
      ["Expo applications", "/exhibitor/applications", "applications"],
      ["Booth & messages", "/exhibitor/booth", "booth"],
    ],
  },
  attendee: {
    title: "Your event guide",
    links: [
      ["Overview", "/attendee", "overview"],
      ["My schedule", "/attendee/schedule", "schedule"],
      ["Notifications", "/attendee/notifications", "notifications"],
    ],
  },
};
export function DashboardLayout({ role, title }) {
  const [open, setOpen] = useState(false);
  const { user, logout, notifications } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const config = navigation[role];
  const screenTitles = {
    "/admin": "Organizer overview",
    "/admin/dashboard": "Organizer overview",
    "/admin/events": "Manage events",
    "/admin/events/new": "Create an event",
    "/admin/applications": "Exhibitor applications",
    "/admin/booths": "Booth management",
    "/admin/schedule": "Schedule management",
    "/admin/messages": "Messages",
    "/admin/analytics": "Analytics & reports",
    "/exhibitor": "Exhibitor overview",
    "/exhibitor/dashboard": "Exhibitor overview",
    "/exhibitor/profile": "Company profile",
    "/exhibitor/applications": "Expo applications",
    "/exhibitor/booth": "Booth & communication",
    "/attendee": "Attendee overview",
    "/attendee/dashboard": "Attendee overview",
    "/attendee/schedule": "My schedule",
    "/attendee/notifications": "Notifications",
  };
  const heading =
    title ||
    screenTitles[location.pathname] ||
    (location.pathname.endsWith("/edit") ? "Edit an event" : config.title);
  const navItems = config.links;
  function signOut() {
    logout();
    navigate("/");
  }
  return (
    <div className="dashboard-shell">
      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <Link
          className="wordmark sidebar-wordmark"
          to="/"
          aria-label="EvenySphere — home"
        >
          <img className="wordmark-logo brand-logo" src="/web%20logo.png" alt="EvenySphere" />
        </Link>
        <div className="sidebar-label">{config.title}</div>
        <nav className="side-nav">
          {navItems.map(([label, path, key]) => (
            <NavLink
              key={path}
              end={path === `/${role}`}
              to={path}
              onClick={() => setOpen(false)}
            >
              <span className="side-nav-icon">
                {key === "overview" ? (
                  <LayoutDashboard size={17} />
                ) : key === "notifications" ? (
                  <Bell size={17} />
                ) : key === "schedule" ? (
                  <CalendarDays size={17} />
                ) : key === "messages" ? (
                  <Mail size={17} />
                ) : (
                  <Flower2 size={17} />
                )}
              </span>
              {label}
              {key === "notifications" &&
                notifications.some((n) => !n.read) && <i className="nav-dot" />}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-season">
            <span className="sun-stamp">
              <Sun size={20} />
            </span>
            <span>
              <b>Summer is coming</b>
              <small>Make it a bright one.</small>
            </span>
          </div>
          <button className="side-logout" onClick={signOut}>
            <LogOut size={16} /> Sign out
          </button>
          <Link to="/" className="back-public">
            ← Back to public site
          </Link>
        </div>
      </aside>
      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <button
            className="mobile-toggle side-toggle"
            aria-label="Open menu"
            onClick={() => setOpen(!open)}
          >
            <Menu />
          </button>
          <div className="breadcrumbs">
            <Link to="/" style={{ color: "#000" }}>EventSphere</Link>
            <span>/</span>
            <span>{config.title}</span>
          </div>
          <div className="topbar-right">
            <ThemeToggle />
            <Link
              to={
                role === "attendee"
                  ? "/attendee/notifications"
                  : role === "exhibitor"
                    ? "/exhibitor/booth"
                    : "/admin/applications"
              }
              className="icon-button notification-button"
              aria-label="Notifications"
            >
              <Bell size={18} />
              {notifications.some((n) => !n.read) && <i />}
            </Link>
            <div className="topbar-user">
              <span className="avatar-mini">
                {user?.name?.[0] || role[0].toUpperCase()}
              </span>
              <span>
                <b>
                  {user?.name ||
                    (role === "admin"
                      ? "Alex Morgan"
                      : role === "exhibitor"
                        ? "Taylor Reed"
                        : "Jordan Lee")}
                </b>
                <small>
                  {role === "admin"
                    ? "Event organizer"
                    : role === "exhibitor"
                      ? "Exhibitor"
                      : "Attendee"}
                </small>
              </span>
              <ChevronDown size={14} />
            </div>
          </div>
        </header>
        <main className="dashboard-content">
          <PageTitle eyebrow={title || config.title} title={heading} />{" "}
          <Outlet />
        </main>
        <footer className="dashboard-footer">
          <span style={{ color: "#000" }}>EventSphere · Summer 2027</span>
          <span>Frontend demo · Changes save in this browser</span>
        </footer>
      </div>
    </div>
  );
}
