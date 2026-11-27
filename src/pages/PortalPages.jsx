import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bell,
  CalendarDays,
  Check,
  Clock3,
  Download,
  MapPin,
  Send,
  Star,
  Ticket,
  Trash2,
} from "lucide-react";
import { Badge, EmptyState, EventCard, StatCard } from "../components";
import { useApp } from "../AppContext";
import { daysUntil } from "../demoActions";

function CardTitle({ eyebrow, title, action }) {
  return (
    <div className="card-title-row">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
      </div>
      {action}
    </div>
  );
}

export function ExhibitorOverviewPage() {
  const { profile, applications, events, booths, notifications } = useApp();
  const mine = applications.filter(
    (a) => a.company.toLowerCase() === profile.name.toLowerCase(),
  );
  const booth = booths.find((b) => b.company === profile.name);
  return (
    <div className="dashboard-page">
      <div className="portal-welcome exhibitor-welcome">
        <div>
          <span className="eyebrow eyebrow-light">YOUR EXHIBITOR SPACE</span>
          <h2>
            Good morning,
            <br />
            <em>{profile.name.split(" ")[0]}.</em>
          </h2>
          <p>Your next bright idea is already taking shape.</p>
          <Link className="welcome-link" to="/exhibitor/profile">
            Update your company profile <ArrowRight size={15} />
          </Link>
        </div>
        <div className="welcome-sun">✳</div>
        <div className="exhibitor-welcome-chip">
          <span className="brand-mark mint">
            {profile.name.slice(0, 2).toUpperCase()}
          </span>
          <span>
            <small>YOUR BRAND</small>
            <b>{profile.name}</b>
            <Badge tone="mint">{profile.category}</Badge>
          </span>
        </div>
      </div>
      <div className="stats-grid">
        <StatCard
          label="Active applications"
          value={mine.length || 1}
          change="On track"
          icon={Ticket}
          tone="yellow"
          note="Your summer plans"
        />
        <StatCard
          label="Booth assignment"
          value={booth?.number || "Pending"}
          change={booth ? "Ready to view" : "In review"}
          icon={MapPin}
          tone="mint"
          note="Coastal Makers Expo"
        />
        <StatCard
          label="Unread updates"
          value={notifications.filter((n) => !n.read).length}
          change="New notes"
          icon={Bell}
          tone="blue"
          note="From the organizer"
        />
        <StatCard
          label="Upcoming event"
          value="Jun 18"
          change="Summer 2027"
          icon={CalendarDays}
          tone="peach"
          note="San Diego"
        />
      </div>
      <div className="dashboard-two-col portal-panels">
        <section className="panel portal-applications">
          <CardTitle
            eyebrow="YOUR EXPO PLANS"
            title="Applications"
            action={
              <Link className="text-link" to="/exhibitor/applications">
                Explore expos <ArrowRight size={14} />
              </Link>
            }
          />
          {(mine.length ? mine : applications.slice(0, 2)).map((a) => (
            <div className="portal-application-row" key={a.id}>
              <span className="mini-date">
                <b>
                  {new Date(
                    `${events.find((e) => e.id === a.eventId)?.date || "2027-06-18"}T12:00:00`,
                  ).toLocaleDateString("en-US", { month: "short" })}
                </b>
                <strong>
                  {new Date(
                    `${events.find((e) => e.id === a.eventId)?.date || "2027-06-18"}T12:00:00`,
                  ).getDate()}
                </strong>
              </span>
              <span>
                <b>
                  {events.find((e) => e.id === a.eventId)?.title ||
                    "Coastal Makers Expo"}
                </b>
                <small>
                  {events.find((e) => e.id === a.eventId)?.location ||
                    "San Diego"}
                </small>
              </span>
              <Badge>{a.status}</Badge>
            </div>
          ))}
        </section>
        <section className="panel portal-notes">
          <CardTitle eyebrow="A NOTE FROM THE TEAM" title="Stay in the loop" />
          <div className="organizer-note">
            <span className="note-avatar">J</span>
            <span>
              <b>Jamie · Event organizer</b>
              <small>June 2 · 10:14 AM</small>
              <p>
                We’re looking forward to having you at Coastal Makers Expo. The
                exhibitor guide is nearly ready!
              </p>
            </span>
          </div>
          <Link className="text-link" to="/exhibitor/booth">
            Open messages <ArrowRight size={14} />
          </Link>
        </section>
      </div>
    </div>
  );
}

export function CompanyProfilePage() {
  const { profile, saveProfile, notify } = useApp();
  const [saved, setSaved] = useState(false);
  const [logo, setLogo] = useState(profile.logo || "");
  const [logoFile, setLogoFile] = useState(null);
  const [busy, setBusy] = useState(false);

  function chooseLogo(file) {
    if (!file) return;
    if (file.size > 5_000_000)
      return notify(
        "Logo is too large",
        "Choose an image under 5 MB.",
        "info",
      );
    setLogoFile(file);
    setLogo(URL.createObjectURL(file));
  }

  async function handleSaveProfile(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    const fields = new FormData(event.currentTarget);
    const record = {
      name: fields.get("name"),
      category: fields.get("category"),
      description: fields.get("description"),
      email: fields.get("email"),
      website: fields.get("website"),
      products: fields.get("products"),
      logo,
    };
    const result = await saveProfile(record, logoFile);
    setBusy(false);
    if (!result.ok) {
      notify("Profile not saved", result.message, "info");
      return;
    }
    if (result.profile?.logo) setLogo(result.profile.logo);
    setLogoFile(null);
    notify(
      "Company profile saved",
      `${record.name} is looking good.`,
      "success",
    );
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div className="dashboard-page">
      <div className="page-actions-row">
        <p>A good profile makes it easier for the right people to find you.</p>
        <span className="demo-note">Visible to event attendees</span>
      </div>
      <form
        className="panel profile-edit-form"
        onSubmit={handleSaveProfile}
      >
        <div className="company-profile-head">
          <span className="brand-mark brand-large coral">
            {logo ? (
              <img src={logo} alt="Company logo preview" />
            ) : (
              profile.name.slice(0, 2).toUpperCase()
            )}
          </span>
          <div>
            <span className="eyebrow">YOUR BRAND PRESENCE</span>
            <h2>{profile.name}</h2>
            <p>Help people understand what makes your work yours.</p>
          </div>
          <label className="upload-button">
            {logo ? "Change logo" : "Upload logo"}
            <input
              type="file"
              accept="image/*"
              onChange={(event) => chooseLogo(event.target.files?.[0])}
              hidden
            />
          </label>
        </div>
        <div className="form-grid">
          <label>
            Company name
            <input name="name" required defaultValue={profile.name} />
          </label>
          <label>
            Business category
            <select name="category" defaultValue={profile.category}>
              {[
                "Home & Living",
                "Fashion",
                "Art & Print",
                "Food & Drink",
                "Sustainability",
                "Technology",
                "Health & Wellness",
                "Other",
              ].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="span-2">
            Company description
            <textarea
              name="description"
              required
              rows="4"
              defaultValue={profile.description}
            />
            <small>
              Tell people what you make, who it’s for and what you care about.
            </small>
          </label>
          <label className="span-2">
            Products and services
            <input name="products" defaultValue={profile.products} />
          </label>
          <label>
            Contact email
            <input
              name="email"
              type="email"
              required
              defaultValue={profile.email}
            />
          </label>
          <label>
            Website
            <input name="website" defaultValue={profile.website} />
          </label>
        </div>
        <div className="form-submit-row">
          <span>
            {saved
              ? "Your profile is saved."
              : "A little detail goes a long way."}
          </span>
          <button className="btn btn-primary" disabled={busy}>
            Save company profile <Check size={16} />
          </button>
        </div>
      </form>
    </div>
  );
}

export function ExpoApplicationsPage() {
  const { events, applications, profile, notify, applyForEvent } = useApp();
  const [documents, setDocuments] = useState("");
  const [busyId, setBusyId] = useState("");
  const mine = applications.filter(
    (a) => a.company.toLowerCase() === profile.name.toLowerCase(),
  );
  async function apply(e) {
    const id = e.currentTarget.dataset.id;
    if (mine.some((a) => a.eventId === id)) return;
    setBusyId(id);
    const result = await applyForEvent(id);
    setBusyId("");
    if (!result.ok) {
      notify("Application not sent", result.message, "info");
      return;
    }
    notify(
      "Application sent",
      `Your application for ${events.find((x) => x.id === id)?.title} is ready for organizer review.`,
      "success",
    );
  }
  return (
    <div className="dashboard-page">
      <div className="page-actions-row">
        <p>Find a room full of people who will love what you do.</p>
        <span className="demo-note">
          Applications go straight to the organizer
        </span>
      </div>
      <section className="panel doc-upload-panel">
        <span className="doc-icon">
          <Download size={18} />
        </span>
        <span>
          <b>Application documents</b>
          <small>
            Attach a line sheet, product photos or a short brand deck.
          </small>
        </span>
        <label className="btn btn-outline btn-small">
          {documents || "Choose files"}
          <input
            hidden
            type="file"
            multiple
            onChange={(e) =>
              setDocuments(
                e.target.files?.length
                  ? `${e.target.files.length} file(s) selected`
                  : "",
              )
            }
          />
        </label>
      </section>
      <h2 className="subsection-title">Find your next expo</h2>
      <div className="application-event-grid">
        {events
          .filter((e) => e.status !== "Completed")
          .map((e) => {
            const applied = mine.some((a) => a.eventId === e.id);
            return (
              <article className="application-event-card" key={e.id}>
                <div
                  className="application-event-art"
                  style={{
                    backgroundImage: `linear-gradient(0deg,rgba(19,44,37,.35),transparent),url("${e.image}")`,
                  }}
                >
                  <Badge tone={e.color}>{e.category}</Badge>
                </div>
                <div className="application-event-content">
                  <span className="event-date">
                    <CalendarDays size={14} />
                    {new Date(`${e.date}T12:00:00`).toLocaleDateString(
                      "en-US",
                      { month: "long", day: "numeric" },
                    )}
                  </span>
                  <h3>{e.title}</h3>
                  <p>
                    <MapPin size={14} />
                    {e.location}
                  </p>
                  <p>{e.description}</p>
                  <button
                    data-id={e.id}
                    disabled={applied || busyId === e.id}
                    onClick={apply}
                    className={`btn ${applied ? "btn-soft" : "btn-primary"} btn-full`}
                  >
                    {applied ? (
                      <>
                        <Check size={15} /> Application sent
                      </>
                    ) : (
                      "Apply for a booth"
                    )}
                    {!applied && <ArrowRight size={15} />}
                  </button>
                </div>
              </article>
            );
          })}
      </div>
      <section className="panel application-status-panel">
        <CardTitle
          eyebrow="YOUR PLACE IN THE LINEUP"
          title="Application status"
        />
        {mine.length ? (
          mine.map((a) => (
            <div className="status-track" key={a.id}>
              <span className={`status-track-icon ${a.status.toLowerCase()}`}>
                {a.status === "Approved" ? (
                  <Check size={16} />
                ) : (
                  <Clock3 size={16} />
                )}
              </span>
              <span>
                <b>{events.find((e) => e.id === a.eventId)?.title}</b>
                <small>
                  Applied {a.applied} ·{" "}
                  {a.status === "Pending"
                    ? "The organizer will be in touch soon."
                    : "You’re in! Look out for the exhibitor guide."}
                </small>
              </span>
              <Badge>{a.status}</Badge>
            </div>
          ))
        ) : (
          <EmptyState
            title="No applications just yet"
            copy="When you apply for an expo, you can follow its progress here."
          />
        )}
      </section>
    </div>
  );
}

export function ExhibitorBoothPage() {
  const { booths, profile, events, messages, sendMessage, notify } = useApp();
  const booth = booths.find((b) => b.company === profile.name);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const event = events[0];
  async function send(e) {
    e.preventDefault();
    if (!text.trim() || sending) return;
    setSending(true);
    const result = await sendMessage(text);
    setSending(false);
    if (!result.ok) {
      notify("Message not sent", result.message, "info");
      return;
    }
    setText("");
  }
  return (
    <div className="dashboard-page">
      <div className="page-actions-row">
        <p>Your booth, your people, one easy place to keep in touch.</p>
      </div>
      <div className="dashboard-two-col booth-message-layout">
        <section className="panel booth-card">
          <CardTitle
            eyebrow="YOUR SPACE AT THE EXPO"
            title={booth ? "Booth details" : "Your booth is on its way"}
          />
          {booth ? (
            <>
              <div
                className={`booth-number-card ${booth.status.toLowerCase()}`}
              >
                <span>YOUR BOOTH</span>
                <strong>{booth.number}</strong>
                <Badge>{booth.status}</Badge>
              </div>
              <div className="booth-fact">
                <MapPin size={17} />
                <span>
                  <small>Event location</small>
                  <b>{event?.location || "Coastal Makers Expo"}</b>
                </span>
              </div>
              <div className="booth-fact">
                <CalendarDays size={17} />
                <span>
                  <small>Event dates</small>
                  <b>
                    {event?.date} · {event?.endDate}
                  </b>
                </span>
              </div>
              <div className="booth-product-list">
                <span className="eyebrow">WHAT YOU’RE BRINGING</span>
                <div className="product-chips">
                  {profile.products.split(",").map((p) => (
                    <Badge key={p} tone="neutral">
                      {p.trim()}
                    </Badge>
                  ))}
                </div>
                <Link className="text-link" to="/exhibitor/profile">
                  Update products <ArrowRight size={14} />
                </Link>
              </div>
            </>
          ) : (
            <>
              <p>
                Your application is being reviewed. The organizer will assign a
                booth when it’s ready.
              </p>
              <Link className="btn btn-primary" to="/exhibitor/applications">
                Explore expos <ArrowRight size={15} />
              </Link>
            </>
          )}
          <div className="booth-tip">
            <span>✳</span>
            <p>
              <b>Little tip</b>
              <br />A clear sign and a friendly hello can make a new connection
              feel easy.
            </p>
          </div>
        </section>
        <section className="panel messages-panel">
          <CardTitle eyebrow="A GOOD LINE OF COMMUNICATION" title="Messages" />
          <div className="message-thread">
            {messages.map((m) => (
              <div
                className={`message-bubble ${m.by === "You" ? "own" : ""}`}
                key={m.id}
              >
                <small>{m.by}</small>
                <p>{m.text}</p>
                <time>{m.time}</time>
              </div>
            ))}
          </div>
          <form className="message-compose" onSubmit={send}>
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Write a message…"
              aria-label="Write a message"
            />
            <button className="send-button" aria-label="Send message">
              <Send size={17} />
            </button>
          </form>
          <small className="demo-note">
            Demo messaging · Messages save in this browser
          </small>
        </section>
      </div>
    </div>
  );
}

export function AttendeeOverviewPage() {
  const { events, registrations, registerEvent, bookmarks, notifications } =
    useApp();
  const registered = events.filter((e) => registrations.includes(e.id));
  const nextEvent = registered[0] || events[0];
  const daysUntilNext = daysUntil(nextEvent?.date);
  const recommended = events
    .filter((e) => !registrations.includes(e.id))
    .slice(0, 2);
  return (
    <div className="dashboard-page">
      <div className="portal-welcome attendee-welcome">
        <div>
          <span className="eyebrow eyebrow-light">
            YOUR SUMMER, NICELY PLANNED
          </span>
          <h2>
            A good day’s
            <br />
            just around the <em>corner.</em>
          </h2>
          <p>Your events, sessions and saved moments all in one place.</p>
          <Link className="welcome-link" to="/events">
            Find another good day <ArrowRight size={15} />
          </Link>
        </div>
        <div className="welcome-sun">✳</div>
        <div className="attendee-countdown">
          <small>NEXT EVENT</small>
          <b>
            {daysUntilNext}
            <span>days</span>
          </b>
          <span>until {nextEvent?.title}</span>
        </div>
      </div>
      <div className="stats-grid">
        <StatCard
          label="Events on your calendar"
          value={registrations.length}
          change="Summer ’27"
          icon={Ticket}
          tone="yellow"
          note="Saved for you"
        />
        <StatCard
          label="Bookmarked sessions"
          value={bookmarks.length}
          change="Your picks"
          icon={Star}
          tone="mint"
          note="Ideas to come back to"
        />
        <StatCard
          label="New updates"
          value={notifications.filter((n) => !n.read).length}
          change="Fresh notes"
          icon={Bell}
          tone="blue"
          note="From your events"
        />
        <StatCard
          label="Next event"
          value="Jun 18"
          change="San Diego"
          icon={CalendarDays}
          tone="peach"
          note="Coastal Makers Expo"
        />
      </div>
      <section className="registered-events">
        <CardTitle
          eyebrow="SEE YOU THERE"
          title="Your upcoming events"
          action={
            <Link className="text-link" to="/attendee/schedule">
              View my schedule <ArrowRight size={14} />
            </Link>
          }
        />
        {registered.length ? (
          <div className="attendee-event-grid">
            {registered.map((e, i) => (
              <EventCard key={e.id} event={e} compact index={i} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="Your calendar’s wide open"
            copy="Browse events and save a spot for a good day."
          />
        )}
      </section>
      <section className="recommended-section">
        <CardTitle eyebrow="A FEW IDEAS FOR YOU" title="You might like" />
        <div className="attendee-event-grid">
          {recommended.map((e, i) => (
            <div className="recommended-wrap" key={e.id}>
              <EventCard event={e} index={i} />
              <button
                className="btn btn-outline btn-full"
                onClick={() => registerEvent(e.id)}
              >
                Add to my events <ArrowRight size={15} />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function MySchedulePage() {
  const { events, registrations, sessions, bookmarks, toggleBookmark } =
    useApp();
  const mine = events.filter((e) => registrations.includes(e.id));
  const personal = sessions.filter((s) => bookmarks.includes(s.id));
  return (
    <div className="dashboard-page">
      <div className="page-actions-row">
        <p>Your little itinerary for a day of discovering.</p>
        <Link className="btn btn-outline" to="/schedule">
          Browse all sessions <ArrowRight size={15} />
        </Link>
      </div>
      <h2 className="subsection-title">Upcoming events</h2>
      {mine.length ? (
        <div className="attendee-event-grid">
          {mine.map((e, i) => (
            <EventCard event={e} key={e.id} index={i} />
          ))}
        </div>
      ) : (
        <section className="panel">
          <EmptyState
            title="Your calendar is wide open"
            copy="Find an event you love and add it to your plans."
          />
          <Link className="btn btn-primary" to="/events">
            Explore events <ArrowRight size={15} />
          </Link>
        </section>
      )}
      <h2 className="subsection-title schedule-subtitle">Sessions you saved</h2>
      {personal.length ? (
        <div className="personal-session-list">
          {personal.map((s) => (
            <article className="personal-session" key={s.id}>
              <div className="session-time">
                <b>{s.time}</b>
                <small>
                  {new Date(`${s.date}T12:00:00`).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </small>
              </div>
              <div className="personal-session-content">
                <Badge tone="neutral">{s.topic}</Badge>
                <h3>{s.title}</h3>
                <p>
                  {s.speaker} · {events.find((e) => e.id === s.eventId)?.title}
                </p>
                <span>
                  <MapPin size={14} />
                  {s.location}
                </span>
              </div>
              <button
                className="remove-bookmark"
                onClick={() => toggleBookmark(s.id)}
              >
                <Star size={16} fill="currentColor" /> Remove
              </button>
            </article>
          ))}
        </div>
      ) : (
        <section className="panel">
          <EmptyState
            title="Save a session to remember it"
            copy="Browse the schedule and tap the star on anything that catches your eye."
          />
          <Link className="text-link" to="/schedule">
            Explore sessions <ArrowRight size={14} />
          </Link>
        </section>
      )}
    </div>
  );
}

export function NotificationsPage() {
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
  } = useApp();
  return (
    <div className="dashboard-page">
      <div className="page-actions-row">
        <p>A few updates to help your day go smoothly.</p>
        <button
          className="btn btn-outline btn-small"
          onClick={() => markAllNotificationsRead()}
        >
          Mark all as read
        </button>
      </div>
      <div className="notification-list panel">
        {notifications.length ? (
          notifications.map((n) => (
            <article
              className={`notification-row ${n.read ? "read" : ""}`}
              key={n.id}
            >
              <span className={`notification-icon ${n.type}`}>
                {n.type === "success" ? (
                  <Check size={17} />
                ) : n.type === "reminder" ? (
                  <Clock3 size={17} />
                ) : (
                  <Bell size={17} />
                )}
              </span>
              <div className="notification-copy">
                <div>
                  <h3>{n.title}</h3>
                  {!n.read && <i className="unread-dot" />}
                </div>
                <p>{n.body}</p>
                <time>
                  {new Date(`${n.date}T12:00:00`).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </time>
              </div>
              <div className="notification-actions">
                {!n.read && (
                  <button
                    onClick={() => markNotificationRead(n.id)}
                    title="Mark as read"
                  >
                    <Check size={16} />
                  </button>
                )}
                <button
                  className="danger-icon"
                  onClick={() => deleteNotification(n.id)}
                  title="Delete notification"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </article>
          ))
        ) : (
          <EmptyState
            title="All clear and sunny"
            copy="New event updates will appear here."
            icon={Bell}
          />
        )}
      </div>
    </div>
  );
}
