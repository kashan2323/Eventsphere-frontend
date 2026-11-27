import { useEffect, useRef, useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Download,
  Eye,
  Mail,
  Pencil,
  Plus,
  Users,
  X,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Badge,
  EmptyState,
  FilterSelect,
  Notice,
  SearchField,
  StatCard,
} from "../components";
import { useApp } from "../AppContext";

function SectionHead({ title, copy, action }) {
  return (
    <div className="section-head">
      <div>
        <h2>{title}</h2>
        {copy && <p>{copy}</p>}
      </div>
      {action}
    </div>
  );
}

export function AdminOverviewPage() {
  const {
    events,
    exhibitors,
    applications,
    sessions,
    notifications,
    registrations,
  } = useApp();
  const pending = applications.filter((x) => x.status === "Pending").length;
  const exhibitorMix = Object.entries(
    exhibitors.reduce((counts, item) => {
      const category = item.category || "Other";
      counts[category] = (counts[category] || 0) + 1;
      return counts;
    }, {}),
  ).map(([name, value]) => ({ name, value }));
  const nextEvent = events[0];
  return (
    <div className="dashboard-page">
      <div className="welcome-banner">
        <div>
          <span className="eyebrow eyebrow-light">
            SUMMER â€™27 Â· ORGANIZER STUDIO
          </span>
          <h2>
            A lovely day to make
            <br />
            something <em>happen.</em>
          </h2>
          <p>Your summer calendar is shaping up nicely.</p>
        </div>
        <div className="welcome-sun">âœ³</div>
        <div className="welcome-event">
          <span>COMING UP NEXT</span>
          <b>{nextEvent?.title || "No events yet"}</b>
          <small>
            <CalendarDays size={14} />{" "}
            {nextEvent
              ? `${new Date(`${nextEvent.date}T12:00:00`).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })} · ${nextEvent.location}`
              : "Add an event to get started"}
          </small>
        </div>
      </div>
      <div className="stats-grid">
        <StatCard
          label="Total events"
          value={events.length}
          icon={CalendarDays}
          tone="yellow"
        />
        <StatCard
          label="Exhibitors"
          value={exhibitors.length}
          icon={Users}
          tone="mint"
        />
        <StatCard
          label="Registrations"
          value={registrations.length}
          icon={Activity}
          tone="blue"
        />
        <StatCard
          label="To review"
          value={pending}
          change={`${pending ? "Needs a look" : "All clear"}`}
          icon={ArrowDownRight}
          tone="peach"
          note="Applications"
        />
      </div>
      <div className="dashboard-two-col overview-panels">
        <section className="panel chart-panel">
          <SectionHead
            title="Exhibitors by category"
            copy="Live from registered exhibitor profiles"
          />
          {exhibitorMix.length ? (
            <div className="chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={exhibitorMix}
                  margin={{ top: 12, right: 5, left: -18, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 5"
                    vertical={false}
                    stroke="#CCFBF1"
                  />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#648581", fontSize: 11 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#648581", fontSize: 11 }}
                  />
                  <Tooltip />
                  <Bar
                    dataKey="value"
                    fill="#14B8A6"
                    radius={[7, 7, 0, 0]}
                    barSize={30}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              title="No exhibitors yet"
              copy="Registered exhibitors will appear here."
            />
          )}
        </section>
        <section className="panel activity-panel">
          <SectionHead
            title="Needs your eye"
            copy="A few things to check in on"
            action={
              <Link to="/admin/applications" className="text-link">
                View all <ArrowRight size={14} />
              </Link>
            }
          />
          {applications.filter((x) => x.status === "Pending").length ? (
            applications
              .filter((x) => x.status === "Pending")
              .slice(0, 3)
              .map((x) => (
                <div className="activity-row" key={x.id}>
                  <span className="activity-icon peach">âœ³</span>
                  <span>
                    <b>{x.company}</b>
                    <small>Applied for a booth Â· {x.applied}</small>
                  </span>
                  <Link to="/admin/applications" aria-label="View application">
                    <ArrowRight size={16} />
                  </Link>
                </div>
              ))
          ) : (
            <EmptyState
              title="All caught up"
              copy="No applications waiting for you."
            />
          )}
          <div className="activity-bottom">
            <span>{sessions.length} sessions on the calendar</span>
            <Link to="/admin/schedule">
              Check schedule <ArrowRight size={14} />
            </Link>
          </div>
        </section>
      </div>
      <div className="dashboard-bottom-banner">
        <span className="banner-icon">âœ³</span>
        <span>
          <b>A little progress is still progress.</b>
          <small>
            There are {notifications.filter((n) => !n.read).length} new notes in
            your organizer inbox.
          </small>
        </span>
        <Link to="/admin/applications" className="text-link">
          Keep things moving <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}

export function ManageEventsPage() {
  const { events, booths, removeEvent, notify } = useApp();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [remove, setRemove] = useState(null);
  const [busy, setBusy] = useState(false);
  const filtered = events.filter(
    (e) =>
      `${e.title} ${e.location}`.toLowerCase().includes(query.toLowerCase()) &&
      (!status || e.status === status),
  );

  function boothSummary(eventId) {
    const list = booths.filter((booth) => booth.eventId === eventId);
    const taken = list.filter((booth) => booth.company).length;
    return `${taken} / ${list.length}`;
  }

  async function confirmRemove() {
    if (!remove || busy) return;
    setBusy(true);
    const target = remove;
    const result = await removeEvent(target.id);
    setBusy(false);
    setRemove(null);
    if (!result.ok) {
      notify("Event not removed", result.message, "info");
      return;
    }
    notify("Event removed", `${target.title} was deleted.`, "info");
  }

  return (
    <div className="dashboard-page">
      <div className="page-actions-row">
        <p>
          Keep your gatherings, dates and event details all in one tidy place.
        </p>
        <Link className="btn btn-primary" to="/admin/events/new">
          <Plus size={17} /> Create an event
        </Link>
      </div>
      <div className="panel table-panel">
        <div className="table-toolbar">
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Find an eventâ€¦"
          />
          <FilterSelect
            value={status}
            onChange={setStatus}
            options={["Upcoming", "Planning", "Completed"]}
            label="All statuses"
          />
          <span className="result-count">{filtered.length} events</span>
        </div>
        {filtered.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Date</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Exhibitors</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((e) => (
                  <tr key={e.id}>
                    <td>
                      <span className="table-event">
                        <span className={`event-thumb ${e.color}`}>âœ³</span>
                        <span>
                          <b>{e.title}</b>
                          <small>{e.category}</small>
                        </span>
                      </span>
                    </td>
                    <td>
                      {new Date(`${e.date}T12:00:00`).toLocaleDateString(
                        "en-US",
                        { month: "short", day: "numeric", year: "numeric" },
                      )}
                    </td>
                    <td>{e.location}</td>
                    <td>
                      <Badge>{e.status}</Badge>
                    </td>
                    <td>{boothSummary(e.id)}</td>
                    <td>
                      <div className="table-actions">
                        <Link
                          className="table-edit"
                          to={`/admin/events/${e.id}/edit`}
                          title={`Edit ${e.title}`}
                        >
                          <Pencil size={15} />
                        </Link>
                        <Link to={`/events/${e.id}`} title="Preview">
                          <Eye size={15} />
                        </Link>
                        <button
                          onClick={() => setRemove(e)}
                          title="Delete"
                          className="danger-icon"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="No events match"
            copy="Try adjusting your search or filters."
          />
        )}
      </div>
      {remove && (
        <div
          className="modal-overlay"
          role="presentation"
          onClick={() => setRemove(null)}
        >
          <div
            className="confirm-modal"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="modal-sun">âœ³</span>
            <h3>Remove this event?</h3>
            <p>
              <b>{remove.title}</b> will be removed from your local demo data.
            </p>
            <div>
              <button
                className="btn btn-outline"
                onClick={() => setRemove(null)}
              >
                Keep event
              </button>
              <button
                className="btn btn-danger"
                onClick={() => {
                  removeEvent(remove.id);
                  setRemove(null);
                }}
              >
                Remove event
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function EventFormPage() {
  const { id } = useParams();
  const { events, saveEvent: saveEventRecord, notify } = useApp();
  const existing = events.find((event) => event.id === id);
  const navigate = useNavigate();
  const [preview, setPreview] = useState(existing?.image || "");
  const [bannerFile, setBannerFile] = useState(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  // The same component serves /new and /:id/edit. Reset the preview when the
  // route changes so a previously opened event is never carried into another.
  useEffect(() => {
    setPreview(existing?.image || "");
    setBannerFile(null);
    setNotice("");
  }, [id, existing?.image]);

  function handleBannerFile(file) {
    if (!file) return;
    if (file.size > 5_000_000) {
      setNotice("Choose an image under 5 MB.");
      return;
    }
    setBannerFile(file);
    setPreview(URL.createObjectURL(file));
  }

  async function saveEvent(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    const fields = new FormData(event.currentTarget);
    const record = {
      id: existing?.id || `e${Date.now()}`,
      title: fields.get("title"),
      category: fields.get("category"),
      date: fields.get("date"),
      endDate: fields.get("endDate"),
      time: fields.get("time"),
      location: fields.get("location"),
      theme: fields.get("theme"),
      description: fields.get("description"),
      status: fields.get("status"),
      image:
        (preview && !preview.startsWith("blob:") ? preview : existing?.image) ||
        "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1400&q=85",
      color: existing?.color || "coral",
    };
    const result = await saveEventRecord(record, existing?.id, bannerFile);
    setBusy(false);
    if (!result.ok) {
      setNotice(result.message || "The event could not be saved.");
      return;
    }
    notify(
      existing ? "Event updated" : "Event created",
      `${record.title} is saved${result.mode === "demo" ? " locally" : ""}.`,
      "success",
    );
    navigate("/admin/events");
  }

  return (
    <div className="dashboard-page">
      <div className="page-actions-row">
        <p>
          {existing
            ? "A small detail can make the whole day better."
            : "Add the details, and weâ€™ll make room for a good day."}
        </p>
        <Link className="btn btn-outline" to="/admin/events">
          Cancel
        </Link>
      </div>
      <form
        key={id || "new"}
        className="panel event-form"
        onSubmit={saveEvent}
      >
        <Notice text={notice} onClose={() => setNotice("")} />
        <div className="form-section">
          <span className="eyebrow">01 Â· The essentials</span>
          <h2>Give your event a name.</h2>
          <div className="form-grid">
            <label className="span-2">
              Event title
              <input
                name="title"
                required
                defaultValue={existing?.title}
                placeholder="e.g. The Summer Makers Market"
              />
            </label>
            <label>
              Category
              <select
                name="category"
                defaultValue={existing?.category || "Design & Lifestyle"}
              >
                {[
                  "Design & Lifestyle",
                  "Sustainability",
                  "Food & Drink",
                  "Technology",
                  "Health & Wellness",
                  "Home & Living",
                  "Arts & Culture",
                ].map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label>
              Event status
              <select
                name="status"
                defaultValue={existing?.status || "Planning"}
              >
                {["Planning", "Upcoming", "Completed"].map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="span-2">
              Description
              <textarea
                name="description"
                required
                rows="4"
                defaultValue={existing?.description}
                placeholder="What will make this a day to remember?"
              />
            </label>
          </div>
        </div>
        <div className="form-section">
          <span className="eyebrow">02 Â· When & where</span>
          <h2>Set the scene.</h2>
          <div className="form-grid">
            <label>
              Start date
              <input
                type="date"
                name="date"
                required
                defaultValue={existing?.date}
              />
            </label>
            <label>
              End date
              <input
                type="date"
                name="endDate"
                required
                defaultValue={existing?.endDate}
              />
            </label>
            <label>
              Start time
              <input
                type="time"
                name="time"
                defaultValue={existing?.timeValue || "09:00"}
              />
            </label>
            <label>
              Location
              <input
                name="location"
                required
                defaultValue={existing?.location}
                placeholder="Venue, city"
              />
            </label>
            <label className="span-2">
              Event theme
              <input
                name="theme"
                defaultValue={existing?.theme}
                placeholder="A few words to set the mood"
              />
            </label>
          </div>
        </div>
        <div className="form-section">
          <span className="eyebrow">03 Â· First impressions</span>
          <h2>A picture says hello.</h2>
          <div className="banner-upload">
            <div className="banner-upload-controls">
              <label>
                Event banner image URL
                <input
                  type="url"
                  onChange={(event) => {
                    setBannerFile(null);
                    setPreview(event.target.value);
                  }}
                  defaultValue={existing?.image}
                  placeholder="https://…"
                />
              </label>
              <label>
                Or choose an image
                <input
                  type="file"
                  accept="image/*"
                  onChange={(event) =>
                    handleBannerFile(event.target.files?.[0])
                  }
                />
              </label>
            </div>
            {preview && (
              <img
                src={preview}
                alt="Event banner preview"
                onError={() =>
                  setNotice(
                    "We couldnâ€™t preview that image URL. You can still save the event.",
                  )
                }
              />
            )}
          </div>
          <p className="demo-note">
            Images under 1.5 MB save in this browser for the frontend demo.
          </p>
        </div>
        <div className="form-submit-row">
          <span>
            {existing
              ? "Your changes update this event everywhere it appears."
              : "The event is saved and ready to edit any time."}
          </span>
          <button className="btn btn-primary">
            {existing ? "Save event changes" : "Create event"}{" "}
            <ArrowRight size={16} />
          </button>
        </div>
      </form>
    </div>
  );
}

export function ApplicationsPage() {
  const { applications, events, notify, decideApplication } = useApp();
  const [filter, setFilter] = useState("");
  const [query, setQuery] = useState("");
  const [detail, setDetail] = useState(null);
  const [busyId, setBusyId] = useState("");
  const list = applications.filter(
    (a) =>
      (!filter || a.status === filter) &&
      `${a.company} ${a.applicant}`.toLowerCase().includes(query.toLowerCase()),
  );
  async function decide(item, status) {
    setBusyId(item.id);
    const result = await decideApplication(item, status);
    setBusyId("");
    if (!result.ok) {
      notify("Could not update application", result.message, "info");
      return;
    }
    notify(
      `Application ${status.toLowerCase()}`,
      `${item.company} was ${status.toLowerCase()}.`,
      status === "Approved" ? "success" : "info",
    );
    setDetail(null);
  }
  return (
    <div className="dashboard-page">
      <div className="page-actions-row">
        <p>Help the right makers find their place in the room.</p>
        <div className="status-summary">
          <span>
            <i className="legend-dot available" />
            {applications.filter((x) => x.status === "Approved").length}{" "}
            approved
          </span>
          <span>
            <i className="legend-dot reserved" />
            {applications.filter((x) => x.status === "Pending").length} to
            review
          </span>
        </div>
      </div>
      <div className="panel table-panel">
        <div className="table-toolbar">
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Search companies or peopleâ€¦"
          />
          <FilterSelect
            value={filter}
            onChange={setFilter}
            options={["Pending", "Approved", "Rejected"]}
            label="All applications"
          />
          <span className="result-count">{list.length} applications</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Company</th>
                <th>Applicant</th>
                <th>Event</th>
                <th>Applied</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map((a) => (
                <tr key={a.id}>
                  <td>
                    <b>{a.company}</b>
                    <small className="table-sub">{a.category}</small>
                  </td>
                  <td>
                    <b>{a.applicant}</b>
                    <small className="table-sub">{a.email}</small>
                  </td>
                  <td>
                    {events.find((e) => e.id === a.eventId)?.title ||
                      "Summer expo"}
                  </td>
                  <td>
                    {new Date(`${a.applied}T12:00:00`).toLocaleDateString(
                      "en-US",
                      { month: "short", day: "numeric" },
                    )}
                  </td>
                  <td>
                    <Badge>{a.status}</Badge>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button title="View details" onClick={() => setDetail(a)}>
                        <Eye size={15} />
                      </button>
                      {a.status === "Pending" && (
                        <>
                          <button
                            title="Approve"
                            className="approve-action"
                            disabled={busyId === a.id}
                            onClick={() => decide(a, "Approved")}
                          >
                            âœ“
                          </button>
                          <button
                            title="Reject"
                            className="danger-icon"
                            disabled={busyId === a.id}
                            onClick={() => decide(a, "Rejected")}
                          >
                            <X size={16} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!list.length && (
          <EmptyState
            title="No applications to show"
            copy="Try another filter or search term."
          />
        )}
      </div>
      {detail && (
        <div className="modal-overlay" onClick={() => setDetail(null)}>
          <div
            className="detail-modal"
            role="dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <button className="modal-close" onClick={() => setDetail(null)}>
              <X size={18} />
            </button>
            <span className="eyebrow">Exhibitor application</span>
            <h2>{detail.company}</h2>
            <Badge>{detail.status}</Badge>
            <div className="application-facts">
              <span>
                Applicant<b>{detail.applicant}</b>
              </span>
              <span>
                Email<b>{detail.email}</b>
              </span>
              <span>
                Event<b>{events.find((e) => e.id === detail.eventId)?.title}</b>
              </span>
              <span>
                Category<b>{detail.category}</b>
              </span>
            </div>
            <p>
              Approving an application assigns an available booth and notifies
              the exhibitor by email.
            </p>
            {detail.status === "Pending" && (
              <div className="modal-actions">
                <button
                  className="btn btn-outline"
                  onClick={() => decide(detail, "Rejected")}
                >
                  Decline
                </button>
                <button
                  className="btn btn-primary"
                  onClick={() => decide(detail, "Approved")}
                >
                  Approve application <ArrowRight size={15} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function BoothManagementPage() {
  const { booths, exhibitors, events, updateBooth, notify } = useApp();
  const [eventId, setEventId] = useState("");
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);

  const activeEventId = events.some((event) => event.id === eventId)
    ? eventId
    : events[0]?.id || "";
  const current = booths.filter((b) => b.eventId === activeEventId);

  async function assignExhibitor(company) {
    if (!selected) return;
    setBusy(true);
    const result = await updateBooth(selected.id, { company });
    setBusy(false);
    if (!result.ok) {
      notify("Could not update booth", result.message, "info");
      return;
    }
    const nextStatus = company ? "Reserved" : "Available";
    setSelected({ ...selected, company, status: nextStatus });
  }

  async function changeStatus(status) {
    if (!selected) return;
    setBusy(true);
    const result = await updateBooth(selected.id, { status });
    setBusy(false);
    if (!result.ok) {
      notify("Could not update booth", result.message, "info");
      return;
    }
    setSelected({ ...selected, status });
  }

  return (
    <div className="dashboard-page">
      <div className="page-actions-row">
        <p>Give every maker a place to land.</p>
        <FilterSelect
          value={activeEventId}
          onChange={(id) => {
            setEventId(id);
            setSelected(null);
          }}
          options={events.map((e) => ({ value: e.id, label: e.title }))}
          label="Choose an event"
        />
      </div>
      <div className="floor-layout admin-floor">
        <div className="floor-main panel">
          <div className="floor-stage">
            <span>âœ³</span>
            <b>MAIN STAGE</b>
            <small>Talks Â· workshops Â· good ideas</small>
          </div>
          <div className="floor-grid">
            {current.map((b) => (
              <button
                onClick={() => setSelected(b)}
                key={b.id}
                className={`floor-booth ${b.status.toLowerCase()} ${selected?.id === b.id ? "selected" : ""}`}
              >
                <span>{b.number}</span>
                <small>{b.company || b.status}</small>
              </button>
            ))}
          </div>
          <div className="floor-legend">
            {["Available", "Reserved", "Occupied"].map((s) => (
              <span key={s}>
                <i className={`legend-dot ${s.toLowerCase()}`} />
                {s}
              </span>
            ))}
          </div>
        </div>
        <aside className="floor-info panel">
          <span className="eyebrow">Booth allocation</span>
          {selected ? (
            <>
              <div
                className={`floor-info-number ${selected.status.toLowerCase()}`}
              >
                {selected.number}
              </div>
              <h3>{selected.company || "Available booth"}</h3>
              <p>Choose a status or assign this booth to an exhibitor.</p>
              <label>
                Exhibitor
                <select
                  value={selected.company}
                  disabled={busy}
                  onChange={(e) => assignExhibitor(e.target.value)}
                >
                  <option value="">Unassigned</option>
                  {exhibitors.map((x) => (
                    <option key={x.id}>{x.name}</option>
                  ))}
                </select>
              </label>
              <label>
                Status
                <select
                  value={selected.status}
                  disabled={busy}
                  onChange={(e) => changeStatus(e.target.value)}
                >
                  {["Available", "Reserved", "Occupied"].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
            </>
          ) : (
            <EmptyState
              title="Choose a booth"
              copy="Select a booth to update its assignment."
            />
          )}
          <div className="floor-note">
            <b>{current.filter((b) => b.status === "Available").length}</b>{" "}
            spaces still available
          </div>
        </aside>
      </div>
    </div>
  );
}

export function ScheduleManagementPage() {
  const { sessions, events, notify, saveSession, removeSession } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const editId = searchParams.get("edit");
  const [editing, setEditing] = useState(() =>
    editId ? sessions.find((s) => s.id === editId) || null : null,
  );
  const [open, setOpen] = useState(Boolean(editId));
  const [busy, setBusy] = useState(false);

  // Lets an "Edit session" link on the public schedule open this form directly.
  useEffect(() => {
    if (!editId) return;
    const target = sessions.find((s) => s.id === editId);
    if (target) {
      setEditing(target);
      setOpen(true);
    }
  }, [editId]);

  function closeForm() {
    setOpen(false);
    setEditing(null);
    if (editId) {
      const next = new URLSearchParams(searchParams);
      next.delete("edit");
      setSearchParams(next, { replace: true });
    }
  }

  async function save(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const f = new FormData(e.currentTarget);
    const record = {
      id: editing?.id || `s${Date.now()}`,
      eventId: f.get("eventId"),
      title: f.get("title"),
      speaker: f.get("speaker"),
      topic: f.get("topic"),
      date: f.get("date"),
      time: f.get("time"),
      endTime: f.get("endTime"),
      location: f.get("location"),
      description: f.get("description"),
    };
    const result = await saveSession(record, editing?.id);
    setBusy(false);
    if (!result.ok) {
      notify("Session not saved", result.message, "info");
      return;
    }
    notify(
      editing ? "Session updated" : "Session added",
      record.title,
      "success",
    );
    closeForm();
  }

  async function remove(session) {
    const result = await removeSession(session.id);
    if (!result.ok) {
      notify("Session not deleted", result.message, "info");
      return;
    }
    notify("Session removed", session.title, "info");
  }

  return (
    <div className="dashboard-page">
      <div className="page-actions-row">
        <p>Make the day flow, one good session at a time.</p>
        <button
          className="btn btn-primary"
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
        >
          <Plus size={17} /> Add a session
        </button>
      </div>
      <div className="panel table-panel">
        <div className="table-toolbar">
          <span className="result-count">
            {sessions.length} sessions across {events.length} events
          </span>
          <span className="demo-note">
            Changes update the attendee schedule
          </span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Session</th>
                <th>Event</th>
                <th>Date & time</th>
                <th>Speaker</th>
                <th>Location</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((s) => (
                <tr key={s.id}>
                  <td>
                    <b>{s.title}</b>
                    <small className="table-sub">{s.topic}</small>
                  </td>
                  <td>{events.find((e) => e.id === s.eventId)?.title}</td>
                  <td>
                    {new Date(`${s.date}T12:00:00`).toLocaleDateString(
                      "en-US",
                      { month: "short", day: "numeric" },
                    )}
                    <small className="table-sub">
                      {s.time}â€“{s.endTime}
                    </small>
                  </td>
                  <td>{s.speaker}</td>
                  <td>{s.location}</td>
                  <td>
                    <div className="table-actions">
                      <button
                        className="table-edit"
                        title={`Edit ${s.title}`}
                        onClick={() => {
                          setEditing(s);
                          setOpen(true);
                        }}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        title="Delete"
                        className="danger-icon"
                        onClick={() => remove(s)}
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {open && (
        <div className="modal-overlay" onClick={closeForm}>
          <div
            className="detail-modal session-modal"
            role="dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <button className="modal-close" onClick={closeForm}>
              <X size={18} />
            </button>
            <span className="eyebrow">
              {editing ? "Make a change" : "Add a session"}
            </span>
            <h2>
              {editing
                ? "Edit this session"
                : "Put a good idea on the schedule."}
            </h2>
            <form className="event-form-inner" onSubmit={save}>
              <label>
                Session title
                <input name="title" required defaultValue={editing?.title} />
              </label>
              <div className="form-row">
                <label>
                  Event
                  <select
                    name="eventId"
                    defaultValue={editing?.eventId || events[0]?.id}
                  >
                    {events.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.title}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Topic
                  <input name="topic" required defaultValue={editing?.topic} />
                </label>
              </div>
              <div className="form-row">
                <label>
                  Speaker
                  <input
                    name="speaker"
                    required
                    defaultValue={editing?.speaker}
                  />
                </label>
                <label>
                  Location
                  <input
                    name="location"
                    required
                    defaultValue={editing?.location}
                  />
                </label>
              </div>
              <div className="form-row">
                <label>
                  Date
                  <input
                    type="date"
                    name="date"
                    required
                    defaultValue={editing?.date || ""}
                  />
                </label>
                <label>
                  Starts
                  <input
                    type="time"
                    name="time"
                    required
                    defaultValue={editing?.timeValue || "10:00"}
                  />
                </label>
                <label>
                  Ends
                  <input
                    type="time"
                    name="endTime"
                    required
                    defaultValue={editing?.endTimeValue || "10:45"}
                  />
                </label>
              </div>
              <label>
                Description
                <textarea
                  name="description"
                  rows="3"
                  defaultValue={editing?.description}
                />
              </label>
              <div className="form-submit-row">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={closeForm}
                >
                  Cancel
                </button>
                <button className="btn btn-primary">
                  {editing ? "Save session changes" : "Add session"}{" "}
                  <ArrowRight size={15} />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export function AnalyticsPage() {
  const { events, exhibitors, applications, sessions, registrations } =
    useApp();
  const [exported, setExported] = useState(false);
  const engagement = events.map((event) => ({
    name: event.title.length > 14 ? `${event.title.slice(0, 14)}…` : event.title,
    value: applications.filter((item) => item.eventId === event.id).length,
  }));
  const categories = Object.entries(
    exhibitors.reduce((counts, item) => {
      const category = item.category || "Other";
      counts[category] = (counts[category] || 0) + 1;
      return counts;
    }, {}),
  ).map(([name, value]) => ({ name, value }));
  const colors = ["#2DD4BF", "#5EEAD4", "#14B8A6", "#0D9488", "#0F766E"];
  const exportCsv = () => {
    const rows = [
      ["Event", "Category", "Date", "Location", "Status"],
      ...events.map((e) => [e.title, e.category, e.date, e.location, e.status]),
    ];
    const blob = new Blob(
      [
        rows
          .map((r) =>
            r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(","),
          )
          .join("\n"),
      ],
      { type: "text/csv" },
    );
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "eventsphere-report.csv";
    link.click();
    URL.revokeObjectURL(link.href);
    setExported(true);
    setTimeout(() => setExported(false), 2500);
  };
  return (
    <div className="dashboard-page">
      <div className="page-actions-row">
        <p>A few useful signals to help plan what comes next.</p>
        <button className="btn btn-outline" onClick={exportCsv}>
          <Download size={16} /> Export event report
        </button>
      </div>
      {exported && (
        <div className="notice">
          <span>Your CSV report is ready.</span>
        </div>
      )}
      <div className="stats-grid">
        <StatCard
          label="Event registrations"
          value="4,286"
          change="18%"
          icon={Users}
          tone="mint"
        />
        <StatCard
          label="Booth visits"
          value="12.8k"
          change="24%"
          icon={Activity}
          tone="yellow"
        />
        <StatCard
          label="Session saves"
          value="1,094"
          change="9%"
          icon={CalendarDays}
          tone="blue"
        />
        <StatCard
          label="Exhibitor reach"
          value="86%"
          change="6%"
          icon={ArrowUpRight}
          tone="peach"
        />
      </div>
      <div className="dashboard-two-col analytics-charts">
        <section className="panel chart-panel">
          <div className="section-head">
            <div>
              <h2>Attendee engagement</h2>
              <p>Registrations over the last six weeks</p>
            </div>
            <Badge tone="mint">+18% this month</Badge>
          </div>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={engagement}
                margin={{ top: 10, right: 8, left: -18, bottom: 0 }}
              >
                <CartesianGrid
                  vertical={false}
                  stroke="#CCFBF1"
                  strokeDasharray="3 5"
                />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#648581", fontSize: 11 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#648581", fontSize: 11 }}
                />
                <Tooltip />
                <Bar
                  dataKey="value"
                  fill="#14B8A6"
                  radius={[7, 7, 0, 0]}
                  barSize={30}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="panel chart-panel">
          <div className="section-head">
            <div>
              <h2>Exhibitor mix</h2>
              <p>Applications by category</p>
            </div>
          </div>
          <div className="pie-row">
            <ResponsiveContainer width="55%" height={190}>
              <PieChart>
                <Pie
                  data={categories}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={53}
                  outerRadius={79}
                  paddingAngle={3}
                >
                  {categories.map((c, i) => (
                    <Cell key={c.name} fill={colors[i]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="pie-legend">
              {categories.map((c, i) => (
                <span key={c.name}>
                  <i style={{ background: colors[i] }} />
                  {c.name}
                  <b>{c.value}%</b>
                </span>
              ))}
            </div>
          </div>
        </section>
      </div>
      <div className="report-summary panel">
        <div>
          <span className="eyebrow">A few more numbers</span>
          <h2>Good momentum.</h2>
          <p>Your community is growing at a steady pace.</p>
        </div>
        <div className="report-facts">
          <span>
            <small>Events underway</small>
            <b>{events.length}</b>
          </span>
          <span>
            <small>Exhibitor partners</small>
            <b>{exhibitors.length + 126}</b>
          </span>
          <span>
            <small>Sessions to explore</small>
            <b>{sessions.length}</b>
          </span>
          <span>
            <small>Applications pending</small>
            <b>{applications.filter((a) => a.status === "Pending").length}</b>
          </span>
        </div>
      </div>
    </div>
  );
}

export function AdminMessagesPage() {
  const {
    contacts,
    loadContacts,
    markContactRead,
    replyContact,
    removeContact,
    notify,
  } = useApp();
  const [filter, setFilter] = useState("");
  const [query, setQuery] = useState("");
  const [detail, setDetail] = useState(null);
  const [busyId, setBusyId] = useState("");
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    if (loaded.current) return;
    loaded.current = true;
    loadContacts();
  }, [loadContacts]);

  const list = contacts.filter(
    (item) =>
      (!filter || item.status === filter) &&
      `${item.name || ""} ${item.email || ""} ${item.subject || ""} ${item.message || ""}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );

  async function updateStatus(item, status) {
    setBusyId(item.id);
    const result = await markContactRead(item.id, status);
    setBusyId("");
    if (!result.ok) {
      notify("Could not update message", result.message, "info");
      return;
    }
    setDetail((current) => (current?.id === item.id ? { ...current, status } : current));
  }

  async function sendReply(event) {
    event.preventDefault();
    if (!detail || sendingReply || !replyText.trim()) return;
    setSendingReply(true);
    const result = await replyContact(detail.id, replyText.trim());
    setSendingReply(false);
    if (!result.ok) {
      notify("Reply could not be sent", result.message, "info");
      return;
    }
    setDetail(result.item);
    setReplyText("");
    notify(
      "Reply sent",
      result.emailDelivered
        ? `Your reply was emailed to ${result.item.email}.`
        : `Reply saved, but the email could not be delivered to ${result.item.email}.`,
      result.emailDelivered ? "success" : "info",
    );
  }

  async function remove(item) {
    if (!window.confirm(`Delete the message from ${item.name}?`)) return;
    setBusyId(item.id);
    const result = await removeContact(item.id);
    setBusyId("");
    if (!result.ok) {
      notify("Could not delete message", result.message, "info");
      return;
    }
    setDetail((current) => (current?.id === item.id ? null : current));
    notify("Message deleted", `The message from ${item.name} was removed.`, "info");
  }

  function openMessage(item) {
    setDetail(item);
    setReplyText("");
    if (item.status === "New") updateStatus(item, "Read");
  }

  const formatDate = (value) =>
    value
      ? new Date(value).toLocaleString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "—";

  return (
    <div className="dashboard-page">
      <div className="page-actions-row">
        <p>Messages sent from the public contact page.</p>
        <div className="status-summary">
          <span>
            <i className="legend-dot available" />
            {contacts.filter((item) => item.status === "New").length} new
          </span>
          <span>
            <i className="legend-dot reserved" />
            {contacts.length} total
          </span>
        </div>
      </div>
      <div className="panel table-panel">
        <div className="table-toolbar">
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Search messages…"
          />
          <FilterSelect
            value={filter}
            onChange={setFilter}
            options={["New", "Read", "Replied"]}
            label="All messages"
          />
          <span className="result-count">{list.length} messages</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>From</th>
                <th>Subject</th>
                <th>Received</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map((item) => (
                <tr key={item.id}>
                  <td>
                    <b className={item.status === "New" ? "contact-msg-unread" : ""}>
                      {item.name}
                    </b>
                    <small className="table-sub">{item.email}</small>
                  </td>
                  <td>{item.subject}</td>
                  <td>{formatDate(item.createdAt)}</td>
                  <td>
                    <Badge>{item.status}</Badge>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button
                        title="View message"
                        onClick={() => openMessage(item)}
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        title="Delete message"
                        className="danger-icon"
                        disabled={busyId === item.id}
                        onClick={() => remove(item)}
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!list.length && (
          <EmptyState
            title="No messages to show"
            copy="Contact form submissions will appear here as soon as they arrive."
          />
        )}
      </div>
      {detail && (
        <div className="modal-overlay" onClick={() => setDetail(null)}>
          <div
            className="detail-modal"
            role="dialog"
            onClick={(event) => event.stopPropagation()}
          >
            <button className="modal-close" onClick={() => setDetail(null)}>
              <X size={18} />
            </button>
            <span className="eyebrow">Contact message</span>
            <h2>{detail.subject}</h2>
            <Badge>{detail.status}</Badge>
            <div className="contact-msg-facts">
              <span>
                From<b>{detail.name}</b>
              </span>
              <span>
                Email
                <a href={`mailto:${detail.email}`}>{detail.email}</a>
              </span>
              <span>
                Received<b>{formatDate(detail.createdAt)}</b>
              </span>
            </div>
            <div className="contact-msg-body">{detail.message}</div>
            {detail.replies?.length > 0 && (
              <div className="contact-reply-thread">
                <span className="eyebrow">Replies</span>
                {detail.replies.map((item, index) => (
                  <div className="contact-reply-item" key={item._id || index}>
                    <div className="contact-reply-meta">
                      <b>{item.adminName || "EventSphere Team"}</b>
                      <small>{formatDate(item.createdAt)}</small>
                    </div>
                    <p>{item.message}</p>
                  </div>
                ))}
              </div>
            )}
            <form className="contact-reply-form" onSubmit={sendReply}>
              <label>
                Reply to {detail.name}
                <textarea
                  required
                  rows="4"
                  maxLength={5000}
                  value={replyText}
                  onChange={(event) => setReplyText(event.target.value)}
                  placeholder="Type your reply here…"
                />
              </label>
              <div className="contact-msg-actions">
                <button
                  className="btn btn-primary"
                  disabled={sendingReply || !replyText.trim()}
                >
                  <Mail size={15} /> {sendingReply ? "Sending…" : "Send reply"}
                </button>
                <button
                  type="button"
                  className="btn btn-outline danger-icon"
                  disabled={busyId === detail.id}
                  onClick={() => remove(detail)}
                >
                  Delete
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
