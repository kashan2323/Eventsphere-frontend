import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  Clock3,
  Compass,
  Leaf,
  MapPin,
  MessageCircle,
  Pencil,
  Sparkles,
  Star,
  Users,
  WandSparkles,
} from "lucide-react";
import {
  Badge,
  EmptyState,
  EventCard,
  ExhibitorCard,
  FilterSelect,
  Notice,
  PageTitle,
  SearchField,
} from "../components";
import { useApp } from "../AppContext";
import { FadeVideo } from "../VideoMedia";
import confetti from "canvas-confetti";
import FlipCountdown from "../components/FlipCountdown";
import { eventStartDate } from "../eventStart";

export function HomePage() {
  const { events, exhibitors } = useApp();
  return (
    <>
      <section className="hero-section">
        <FadeVideo src="/vid4-web.mp4" className="hero-video" />
        <div className="hero-veil" aria-hidden="true" />
        <div className="hero-copy">
          <span className="eyebrow eyebrow-light">
            <span className="eyebrow-dot" /> A brighter way to gather
          </span>
          <h1>
            Good things
            <br />
            happen <em>together.</em>
          </h1>
          <p>
            Meet the people, ideas and little discoveries that make a great day
            out feel like summer.
          </p>
          <div className="hero-actions">
            <Link className="btn btn-light" to="/events">
              Find your next event <ArrowRight size={17} />
            </Link>
            <Link className="hero-secondary" to="/about">
              Get to know us <ArrowUpRight size={16} />
            </Link>
          </div>
          <div className="hero-proof">
            <div className="avatar-stack">
              <span>J</span>
              <span>M</span>
              <span>A</span>
              <span>+</span>
            </div>
            <span>
              <b>Made for good company</b>
              <small>Events worth stepping out for</small>
            </span>
          </div>
        </div>
        <div className="hero-visual">
          <div className="live-chip">
            <span className="live-dot" /> Live from the expo floor
          </div>
          <div className="hero-stamp">
            <span>
              FRESH
              <br />
              IDEAS
            </span>
            <Sparkles size={17} />
          </div>
          <div className="hero-note">
            <span>01</span>
            <span>
              Local makers
              <br />& bright ideas
            </span>
            <ArrowDown size={15} />
          </div>
        </div>
        <div className="hero-scroll">
          SCROLL TO EXPLORE <ArrowDown size={14} />
        </div>
      </section>
      <section className="ticker">
        <div>
          <span>GOOD PEOPLE</span>
          <i>✳</i>
          <span>FRESH IDEAS</span>
          <i>✳</i>
          <span>LOCAL FINDS</span>
          <i>✳</i>
          <span>LONGER DAYS</span>
          <i>✳</i>
          <span>GOOD PEOPLE</span>
          <i>✳</i>
          <span>FRESH IDEAS</span>
          <i>✳</i>
        </div>
      </section>
      <section className="section-container home-events">
        <div className="section-heading" data-reveal>
          <div>
            <span className="eyebrow">A calendar with a little sunshine</span>
            <h2>
              Find your kind
              <br />
              of <em>good day.</em>
            </h2>
          </div>
          <Link className="text-link" to="/events">
            See all events <ArrowRight size={16} />
          </Link>
        </div>
        <div className="event-grid">
          {events.slice(0, 3).map((event, i) => (
            <EventCard key={event.id} event={event} index={i} />
          ))}
        </div>
      </section>
      <section className="home-story">
        <div className="story-art" data-reveal="left">
          <FadeVideo src="/vid1-web.mp4" className="story-video" />
          <span className="story-veil" aria-hidden="true" />
          <span className="story-sun">
            <small>EST.</small>
            <b>’27</b>
          </span>
          <div className="story-bubble">
            Made with
            <br />
            <b>good intent</b>
          </div>
          <div className="story-flower">✳</div>
        </div>
        <div className="story-copy" data-reveal="right">
          <span className="eyebrow">The EventSphere feeling</span>
          <h2>
            A little less noise.
            <br />
            <em>A lot more connection.</em>
          </h2>
          <p>
            We bring organizers, independent exhibitors and curious people into
            the same sunny room. Find your next favorite maker, learn something
            unexpected and leave with a fresh idea.
          </p>
          <Link className="text-link" to="/about">
            A bit more about us <ArrowRight size={16} />
          </Link>
          <div className="story-stats">
            <span>
              <b>24</b>
              <small>bright gatherings</small>
            </span>
            <span>
              <b>180+</b>
              <small>independent makers</small>
            </span>
            <span>
              <b>1 good day</b>
              <small>at a time</small>
            </span>
          </div>
        </div>
      </section>
      <section className="section-container makers-section">
        <div className="section-heading" data-reveal>
          <div>
            <span className="eyebrow">Good people, good things</span>
            <h2>
              Meet the makers
              <br />
              <em>behind the magic.</em>
            </h2>
          </div>
          <Link className="text-link" to="/exhibitors">
            Meet all exhibitors <ArrowRight size={16} />
          </Link>
        </div>
        <div className="maker-grid">
          {exhibitors.slice(0, 3).map((x) => (
            <ExhibitorCard key={x.id} exhibitor={x} />
          ))}
        </div>
      </section>
      <section className="home-cta" data-reveal>
        <div className="cta-sun">✳</div>
        <span className="eyebrow eyebrow-light">
          Your next good thing is out there
        </span>
        <h2>
          Come find your
          <br />
          <em>people.</em>
        </h2>
        <Link className="btn btn-light" to="/events">
          Browse summer events <ArrowRight size={16} />
        </Link>
      </section>
    </>
  );
}

export function AboutPage() {
  return (
    <div className="public-page">
      <section className="page-hero about-hero">
        <FadeVideo src="/vid5-web.mp4" className="page-hero-video" />
        <div className="page-hero-veil" aria-hidden="true" />
        <div className="about-hero-content">
          <span className="eyebrow eyebrow-light">
            A bright idea with room to grow
          </span>
          <h1>
            We make it easier
            <br />
            to <em>meet in real life.</em>
          </h1>
          <p>
            EventSphere is a thoughtful home for the people who make events
            happen—and the people who make them worth showing up for.
          </p>
          <div className="hero-actions">
            <Link className="btn btn-light" to="/events">
              Explore what’s on <ArrowRight size={15} />
            </Link>
            <Link className="hero-secondary" to="/exhibitors">
              Meet the makers <ArrowUpRight size={14} />
            </Link>
          </div>
          <div className="hero-meta">
            <span>
              <b>24</b>
              <small>bright gatherings</small>
            </span>
            <span>
              <b>180+</b>
              <small>independent makers</small>
            </span>
            <span>
              <b>1</b>
              <small>good day at a time</small>
            </span>
          </div>
        </div>
        <div className="orbit-visual" aria-hidden="true">
          <div className="orbit-badge">
            <svg className="orbit-ring" viewBox="0 0 200 200">
              <defs>
                <path
                  id="orbitPath"
                  d="M100,100 m -74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0"
                />
              </defs>
              <text
                className="orbit-text"
                textLength="465"
                lengthAdjust="spacing"
              >
                <textPath href="#orbitPath">
                  EVENTSPHERE · GOOD PEOPLE · FRESH IDEAS ·{" "}
                </textPath>
              </text>
            </svg>
            <div className="orbit-core">✳</div>
          </div>
          <div className="orbit-chip">
            <b>Summer ’27</b>
            <small>Coastal Makers Expo · San Diego</small>
          </div>
        </div>
      </section>
      <div className="section-container about-grid">
        <div className="about-photo" data-reveal="left">
          <FadeVideo src="/vid1-web.mp4" className="about-video" />
          <span className="about-veil" aria-hidden="true" />
        </div>
        <div className="about-copy" data-reveal="right">
          <span className="eyebrow">Why we’re here</span>
          <h2>
            Because the best
            <br />
            ideas don’t happen
            <br />
            <em>in another tab.</em>
          </h2>
          <p>
            We started EventSphere to make exhibitions, trade shows and
            community gatherings feel more welcoming, more connected and a lot
            easier to navigate.
          </p>
          <p>
            Organizers get one clear place to coordinate. Exhibitors can find
            the right room and tell their story. Attendees can spend less time
            figuring things out and more time discovering something new.
          </p>
          <Link className="btn btn-primary" to="/events">
            Explore what’s on <ArrowRight size={16} />
          </Link>
        </div>
      </div>
      <section className="mission-vision-section">
        <div className="section-container mission-vision-grid">
          <article data-reveal>
            <span className="eyebrow">OUR MISSION</span>
            <h2>Make good events easier to bring to life.</h2>
            <p>
              Give organizers, exhibitors and attendees one welcoming place to
              plan, connect and discover.
            </p>
          </article>
          <article data-reveal>
            <span className="eyebrow">OUR VISION</span>
            <h2>More real connection, in every room.</h2>
            <p>
              Help every gathering feel thoughtful, accessible and full of
              possibility.
            </p>
          </article>
        </div>
      </section>
      <section className="values-section">
        <div className="section-container">
          <span className="eyebrow">A few things we believe</span>
          <h2>
            Room for <em>everyone.</em>
          </h2>
          <div className="values-grid">
            <article data-reveal>
              <span className="value-icon coral">
                <Users />
              </span>
              <h3>People first</h3>
              <p>
                Good events make it easy to feel welcome, join in and meet
                someone new.
              </p>
            </article>
            <article data-reveal>
              <span className="value-icon mint">
                <Leaf />
              </span>
              <h3>Curiosity is good</h3>
              <p>
                We make space for independent ideas, thoughtful makers and happy
                surprises.
              </p>
            </article>
            <article data-reveal>
              <span className="value-icon yellow">
                <Compass />
              </span>
              <h3>Clear is kind</h3>
              <p>
                Useful details and simple tools help everyone spend their time
                well.
              </p>
            </article>
          </div>
        </div>
      </section>
      <section className="section-container about-bottom">
        <h2>
          Let’s make room for
          <br />
          <em>good things.</em>
        </h2>
        <Link className="text-link" to="/contact">
          Say hello <ArrowRight size={16} />
        </Link>
      </section>
    </div>
  );
}

export function ContactPage() {
  const { submitContact } = useApp();
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const payload = {
      name: String(fields.get("name") || "").trim(),
      email: String(fields.get("email") || "").trim(),
      subject: String(fields.get("subject") || "").trim(),
      message: String(fields.get("message") || "").trim(),
    };

    setBusy(true);
    setError("");
    const result = await submitContact(payload);
    setBusy(false);
    if (!result.ok) {
      setError(result.message || "Your message could not be sent. Please try again.");
      return;
    }
    setSent(true);
    form.reset();
  }

  return (
    <div className="public-page">
      <PageTitle
        eyebrow="We’re happy you’re here"
        title="Say hello."
        copy="A question, an idea, or just want to know a little more? We’d love to hear from you."
      />
      <div className="section-container contact-layout">
        <form
          className="form-card contact-form"
          data-reveal="left"
          onSubmit={handleSubmit}
        >
          <h2>Send us a note</h2>
          <p>We’ll get back to you as soon as we can.</p>
          {error && <Notice text={error} onClose={() => setError("")} />}
          {sent && (
            <Notice
              text="Message sent! It is saved in our inbox and the team has been emailed. We’ll be in touch soon."
              onClose={() => setSent(false)}
            />
          )}
          <div className="form-row">
            <label>
              Your name
              <input name="name" required maxLength={120} placeholder="e.g. Jamie Rivera" />
            </label>
            <label>
              Email address
              <input name="email" required type="email" maxLength={180} placeholder="you@example.com" />
            </label>
          </div>
          <label>
            Subject
            <input name="subject" required maxLength={200} placeholder="What’s on your mind?" />
          </label>
          <label>
            Your message
            <textarea name="message" required rows="5" maxLength={5000} placeholder="A few words are plenty…" />
          </label>
          <button className="btn btn-primary" disabled={busy}>
            {busy ? "Sending…" : "Send your note"} <ArrowRight size={16} />
          </button>
          <small className="contact-hint">We reply to the email address above.</small>
        </form>
        <aside className="contact-aside" data-reveal="right">
          <div className="contact-sun">✳</div>
          <span className="eyebrow">A human is on the other side</span>
          <h2>
            Good conversations
            <br />
            start <em>somewhere.</em>
          </h2>
          <p>
            Reach out about an event, an exhibitor profile or anything you need
            help finding.
          </p>
          <div className="contact-detail">
            <span>✉</span>
            <div>
              <small>Email us</small>
              <b>hello@eventsphere.demo</b>
            </div>
          </div>
          <div className="contact-detail">
            <span>◷</span>
            <div>
              <small>Typical reply</small>
              <b>Within one business day</b>
            </div>
          </div>
          <Link className="text-link" to="/feedback">
            Need support or want to share feedback? <ArrowRight size={15} />
          </Link>
        </aside>
      </div>
    </div>
  );
}

export function EventsPage() {
  const { events } = useApp();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const categories = [...new Set(events.map((e) => e.category))];
  const filtered = useMemo(
    () =>
      events.filter(
        (e) =>
          `${e.title} ${e.location} ${e.category}`
            .toLowerCase()
            .includes(query.toLowerCase()) &&
          (!category || e.category === category),
      ),
    [events, query, category],
  );
  return (
    <div className="public-page">
      <PageTitle
        eyebrow="An open invitation"
        title="Find your next event."
        copy="Fresh ideas, good people and a few excellent reasons to get out of the house."
      />
      <div className="section-container">
        <div className="filter-bar" data-reveal>
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Search by event or place…"
          />
          <FilterSelect
            value={category}
            onChange={setCategory}
            options={categories}
          />
          <span className="result-count">
            {filtered.length} {filtered.length === 1 ? "event" : "events"}
          </span>
        </div>
        {filtered.length ? (
          <div className="event-grid listing-grid">
            {filtered.map((event, i) => (
              <EventCard key={event.id} event={event} index={i} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No events found"
            copy="Try a different search or category."
          />
        )}
      </div>
    </div>
  );
}

export function EventDetailsPage() {
  const { id } = useParams();
  const {
    events,
    exhibitors,
    sessions,
    registrations,
    registerEvent,
    notify,
    user,
  } = useApp();
  const event = events.find((e) => e.id === id) || events[0];
  const registered = registrations.includes(event.id);
  const eventStart = eventStartDate(event);
  return (
    <div className="public-page">
      <div
        className="detail-banner"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(16,43,37,.87), rgba(16,43,37,.08)), url("${event.image}")`,
        }}
      >
        <div>
          <Badge tone={event.color}>{event.category}</Badge>
          <h1>{event.title}</h1>
          <p>{event.description}</p>
          <div className="detail-banner-facts">
            <span>
              <CalendarDaysIcon />
              {new Date(`${event.date}T12:00:00`).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </span>
            <span>
              <Clock3 size={16} />
              {event.time}
            </span>
            <span>
              <MapPin size={16} />
              {event.location}
            </span>
          </div>
        </div>
      </div>
      <div className="section-container detail-columns">
        <div className="detail-main" data-reveal>
          <span className="eyebrow">A gathering for good ideas</span>
          <h2>{event.theme}</h2>
          <p>
            {event.description} Spend the day exploring thoughtful exhibitors,
            joining a hands-on session and meeting people who care about the
            same things you do.
          </p>
          <div className="detail-highlight">
            <span className="highlight-star">✳</span>
            <div>
              <b>Make a day of it</b>
              <p>
                Come curious, leave with a new favorite. Your guide, schedule
                and event updates live right here.
              </p>
            </div>
          </div>
          <h3>Meet some exhibitors</h3>
          <div className="mini-exhibitors">
            {exhibitors
              .filter((x) => x.eventId === event.id)
              .slice(0, 3)
              .map((x) => (
                <Link to={`/exhibitors/${x.id}`} key={x.id}>
                  <span className={`brand-mark ${x.tone}`}>{x.initials}</span>
                  <span>
                    <b>{x.name}</b>
                    <small>
                      Booth {x.booth} · {x.category}
                    </small>
                  </span>
                  <ArrowRight size={16} />
                </Link>
              ))}
          </div>
          <h3>On the schedule</h3>
          <div className="detail-session-list">
            {sessions
              .filter((s) => s.eventId === event.id)
              .slice(0, 2)
              .map((s) => (
                <div key={s.id}>
                  <span>{s.time}</span>
                  <b>{s.title}</b>
                  <small>
                    {s.speaker} · {s.location}
                  </small>
                </div>
              ))}
          </div>
        </div>
        <aside className="event-join-card" data-reveal="right">
          {user?.role === "organizer" && (
            <Link
              className="icon-edit"
              to={`/admin/events/${event.id}/edit`}
              title="Edit event"
            >
              <Pencil size={15} />
            </Link>
          )}
          <span className="eyebrow">Save your spot</span>
          <h3>
            See you <em>there?</em>
          </h3>
          <FlipCountdown targetDate={eventStart} />
          <p>
            Register for a free attendee pass and keep your event plans
            together.
          </p>
          <button
            className={`btn ${registered ? "btn-soft" : "btn-primary"} btn-full`}
            onClick={async (click) => {
              if (registered) return;
              const button = click.currentTarget;
              const result = await registerEvent(event.id);
              if (!result?.ok) {
                notify(
                  "Couldn’t save your spot",
                  result?.message || "Please try again in a moment.",
                  "info",
                );
                return;
              }
              const rect = button.getBoundingClientRect();
              const origin = {
                x: (rect.left + rect.width / 2) / window.innerWidth,
                y: (rect.top + rect.height / 2) / window.innerHeight,
              };
              const palette = [
                "#14B8A6",
                "#5EEAD4",
                "#0F766E",
                "#CCFBF1",
                "#ECFEFF",
                "#FFD166",
              ];
              confetti({
                particleCount: 55,
                spread: 75,
                startVelocity: 38,
                gravity: 0.9,
                origin,
                colors: palette,
                disableForReducedMotion: true,
              });
              confetti({
                particleCount: 35,
                spread: 120,
                startVelocity: 28,
                gravity: 1.1,
                origin,
                colors: palette,
                disableForReducedMotion: true,
              });
              notify(
                "Registration confirmed",
                `You’re on the list for ${event.title}.`,
                "success",
              );
            }}
          >
            {registered ? (
              <>
                <Check size={16} /> You’re registered
              </>
            ) : (
              <>
                Register for free <ArrowRight size={16} />
              </>
            )}
          </button>
          <Link className="text-link" to="/schedule">
            Browse the schedule <ArrowRight size={15} />
          </Link>
          <div className="join-card-note">
            <Users size={15} /> A day of good company awaits
          </div>
        </aside>
      </div>
    </div>
  );
}
function CalendarDaysIcon() {
  return <CalendarDays size={16} />;
}

export function ExhibitorsPage() {
  const { exhibitors } = useApp();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const categories = [...new Set(exhibitors.map((x) => x.category))];
  const list = exhibitors.filter(
    (x) =>
      `${x.name} ${x.description} ${x.category}`
        .toLowerCase()
        .includes(query.toLowerCase()) &&
      (!category || x.category === category),
  );
  return (
    <div className="public-page">
      <PageTitle
        eyebrow="Thoughtful people, good things"
        title="Meet the exhibitors."
        copy="Small businesses, independent makers and big-hearted ideas, all in one place."
      />
      <div className="section-container">
        <div className="filter-bar" data-reveal>
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Search makers, products, categories…"
          />
          <FilterSelect
            value={category}
            onChange={setCategory}
            options={categories}
          />
          <span className="result-count">{list.length} makers</span>
        </div>
        {list.length ? (
          <div className="maker-grid listing-grid">
            {list.map((x) => (
              <ExhibitorCard key={x.id} exhibitor={x} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No makers found"
            copy="Try a different search or category."
          />
        )}
      </div>
    </div>
  );
}

export function ExhibitorDetailsPage() {
  const { id } = useParams();
  const { exhibitors, events } = useApp();
  const x = exhibitors.find((v) => v.id === id) || exhibitors[0];
  const event = events.find((e) => e.id === x.eventId);
  return (
    <div className="public-page">
      <div className="section-container exhibitor-profile">
        <Link to="/exhibitors" className="back-link">
          ← All exhibitors
        </Link>
        <div className="profile-top" data-reveal>
          <div className={`brand-mark brand-large ${x.tone}`}>
            {x.logo ? <img src={x.logo} alt={`${x.name} logo`} /> : x.initials}
          </div>
          <div>
            <Badge tone="neutral">{x.category}</Badge>
            <h1>{x.name}</h1>
            <p>
              <MapPin size={15} />
              {x.location}
            </p>
          </div>
          <div className="profile-booth">
            <small>Find us at</small>
            <b>Booth {x.booth}</b>
            <span>{event?.title || "EventSphere Expo"}</span>
          </div>
        </div>
        <div className="profile-columns">
          <div data-reveal="left">
            <span className="eyebrow">A little about the brand</span>
            <h2>
              Made with <em>care.</em>
            </h2>
            <p>{x.description}</p>
            <h3>What we make</h3>
            <div className="product-chips">
              {x.products.map((p) => (
                <Badge key={p} tone="neutral">
                  {p}
                </Badge>
              ))}
            </div>
          </div>
          <aside className="profile-contact" data-reveal="right">
            <h3>Say hello</h3>
            <p>Find out a little more or make a plan to visit at the event.</p>
            <a className="profile-contact-link" href={`mailto:${x.email}`}>
              ✉ <span>{x.email}</span>
            </a>
            <a
              className="profile-contact-link"
              href={`https://${x.website}`}
              target="_blank"
              rel="noreferrer"
            >
              ↗ <span>{x.website}</span>
            </a>
            <Link
              className="btn btn-primary btn-full"
              to={`/events/${x.eventId}`}
            >
              View event details <ArrowRight size={15} />
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}

export function SchedulePage() {
  const { events, sessions, bookmarks, toggleBookmark, user } = useApp();
  const [event, setEvent] = useState("");
  const list = sessions.filter((s) => !event || s.eventId === event);
  return (
    <div className="public-page">
      <PageTitle
        eyebrow="A good day, all planned out"
        title="The event schedule."
        copy="Browse talks, workshops and little moments worth putting on your calendar."
      />
      <div className="section-container">
        <div className="filter-bar" data-reveal>
          <FilterSelect
            value={event}
            onChange={setEvent}
            options={events.map((x) => ({ value: x.id, label: x.title }))}
            label="All events"
          />
          <span className="result-count">{list.length} sessions</span>
        </div>
        <div className="public-sessions">
          {list.map((s) => (
            <article className="public-session" key={s.id}>
              <div className="session-time">
                <b>{s.time}</b>
                <small>
                  {new Date(`${s.date}T12:00:00`).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </small>
              </div>
              <div className="session-marker" />
              <div className="session-content">
                <Badge tone="neutral">{s.topic}</Badge>
                <h3>{s.title}</h3>
                <p>{s.description}</p>
                <span>
                  {s.speaker} <i>·</i> {s.location} <i>·</i>{" "}
                  {events.find((e) => e.id === s.eventId)?.title}
                </span>
              </div>
              {user?.role === "organizer" && (
                <Link
                  className="session-edit"
                  to={`/admin/schedule?edit=${s.id}`}
                  title={`Edit ${s.title}`}
                >
                  <Pencil size={16} />
                </Link>
              )}
              <button
                onClick={() => toggleBookmark(s.id)}
                className={`bookmark-button ${bookmarks.includes(s.id) ? "saved" : ""}`}
                title={
                  bookmarks.includes(s.id)
                    ? "Remove bookmark"
                    : "Bookmark session"
                }
              >
                <Star
                  size={18}
                  fill={bookmarks.includes(s.id) ? "currentColor" : "none"}
                />
                <span>{bookmarks.includes(s.id) ? "Saved" : "Save"}</span>
              </button>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

export function FloorPlanPage() {
  const { booths } = useApp();
  const [selected, setSelected] = useState(null);
  const statuses = ["Available", "Reserved", "Occupied"];
  return (
    <div className="public-page">
      <PageTitle
        eyebrow="Find your way around"
        title="The floor plan."
        copy="A little map of who’s where. Choose a booth to see its current status."
      />
      <div className="section-container floor-layout">
        <div className="floor-main" data-reveal="left">
          <div className="floor-stage">
            <span>✳</span>
            <b>MAIN STAGE</b>
            <small>Talks · workshops · good ideas</small>
          </div>
          <div className="floor-grid">
            {booths.map((b) => (
              <button
                onClick={() => setSelected(b)}
                key={b.id}
                className={`floor-booth ${b.status.toLowerCase()} ${selected?.id === b.id ? "selected" : ""}`}
              >
                <span>{b.number}</span>
                <small>
                  {b.status === "Occupied" ? b.company || "Maker" : b.status}
                </small>
              </button>
            ))}
          </div>
          <div className="floor-legend">
            {statuses.map((s) => (
              <span key={s}>
                <i className={`legend-dot ${s.toLowerCase()}`} />
                {s}
              </span>
            ))}
          </div>
        </div>
        <aside className="floor-info" data-reveal="right">
          <span className="eyebrow">Booth details</span>
          {selected ? (
            <>
              <div
                className={`floor-info-number ${selected.status.toLowerCase()}`}
              >
                {selected.number}
              </div>
              <Badge>{selected.status}</Badge>
              <h3>
                {selected.company ||
                  (selected.status === "Available"
                    ? "Ready for a maker"
                    : "A place saved")}
              </h3>
              <p>
                {selected.status === "Available"
                  ? "This space is currently open. Exhibitors can explore event applications to request a spot."
                  : "This booth has been reserved for the upcoming expo."}
              </p>
              {selected.status === "Available" && (
                <Link className="text-link" to="/register">
                  Become an exhibitor <ArrowRight size={15} />
                </Link>
              )}
            </>
          ) : (
            <EmptyState
              title="Choose a booth"
              copy="Select any tile on the map to see its details."
            />
          )}
          <div className="floor-note">
            <WandSparkles size={16} /> Floor plan preview for Coastal Makers
            Expo
          </div>
        </aside>
      </div>
    </div>
  );
}

export function FeedbackPage() {
  const { events, submitFeedback, notify } = useApp();
  const [rating, setRating] = useState(0);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    if (!rating || busy) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const eventId = fields.get("eventId");
    const comment = fields.get("comment");
    const email = fields.get("email");
    if (!eventId) {
      setError("Choose an event first.");
      return;
    }
    setBusy(true);
    const result = await submitFeedback({
      eventId,
      rating,
      comment: email ? `${comment}\n\nReply to: ${email}` : comment,
    });
    setBusy(false);
    if (!result.ok) {
      setError(result.message || "Feedback could not be sent.");
      return;
    }
    setError("");
    setSent(true);
    setRating(0);
    form.reset();
    notify("Feedback received", "Thank you for helping us improve.", "success");
  }

  return (
    <div className="public-page">
      <PageTitle
        eyebrow="Help us make it better"
        title="A note from you."
        copy="Tell us about your experience, share an idea or let us know where you need a hand."
      />
      <div className="section-container feedback-layout">
        <form
          className="form-card feedback-form"
          data-reveal="left"
          onSubmit={handleSubmit}
        >
          <Notice
            text={
              sent
                ? "Thanks for the thoughtful note. Your feedback has been received."
                : error
            }
            onClose={() => {
              setSent(false);
              setError("");
            }}
          />
          <label>
            Your feedback is about
            <select name="eventId" defaultValue={events[0]?.id || ""} required>
              {events.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.title}
                </option>
              ))}
            </select>
          </label>
          <fieldset className="rating-field">
            <legend>How was your experience?</legend>
            <div>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  aria-label={`${n} stars`}
                  className={rating >= n ? "active" : ""}
                >
                  <Star
                    size={26}
                    fill={rating >= n ? "currentColor" : "none"}
                  />
                </button>
              ))}
            </div>
            <small>
              {[
                "",
                "Not great",
                "Could be better",
                "It was okay",
                "Really good",
                "Loved it",
              ][rating] || "Choose a rating"}
            </small>
          </fieldset>
          <label>
            Tell us a little more
            <textarea
              name="comment"
              required
              rows="5"
              placeholder="What worked well? What could we make easier?"
            />
          </label>
          <label>
            Your email <span className="optional">(optional)</span>
            <input
              name="email"
              type="email"
              placeholder="you@example.com"
            />
          </label>
          <button disabled={!rating || busy} className="btn btn-primary">
            Share feedback <ArrowRight size={16} />
          </button>
          <small className="demo-note">
            One thoughtful note per event, please.
          </small>
        </form>
        <aside className="feedback-aside" data-reveal="right">
          <span className="feedback-spark">✳</span>
          <span className="eyebrow">Good things get better together</span>
          <h2>
            We’re all <em>ears.</em>
          </h2>
          <p>
            Thoughtful feedback helps us make events feel more welcoming for
            organizers, exhibitors and attendees.
          </p>
          <div className="feedback-help">
            <MessageCircle size={18} />
            <span>
              <b>Need a hand instead?</b>
              <small>
                We can help with event details, applications or accessibility.
              </small>
              <Link to="/contact">
                Talk to the team <ArrowRight size={14} />
              </Link>
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}
