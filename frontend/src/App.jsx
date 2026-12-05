import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import axios from "axios";

const API = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api`;

function Navbar({ user, onLogout }) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="brand">
          <span className="brand-dot" />
          College Event Management
        </NavLink>

        {user ? (
          <>
            <nav className="nav-links">
              {user.role === "student" && (
                <>
                  <NavLink
                    to="/events"
                    className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
                  >
                    Events
                  </NavLink>
                  <NavLink
                    to="/my-events"
                    className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
                  >
                    My Events
                  </NavLink>
                </>
              )}

              {user.role === "admin" && (
                <NavLink
                  to="/admin/events"
                  className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
                >
                  Make Event
                </NavLink>
              )}
            </nav>

            <div className="nav-right">
              <span className="user-pill">
                <strong>{user.name}</strong> - {user.role}
              </span>
              <button className="btn btn-outline" onClick={onLogout}>
                Logout
              </button>
            </div>
          </>
        ) : (
          <div className="nav-right">
            <NavLink to="/login" className="btn btn-primary">
              Login / Register
            </NavLink>
          </div>
        )}
      </div>
    </header>
  );
}

function LandingPage() {
  return (
    <section className="landing-full-bg" aria-label="College Event Management">
      <img
        src="/campus-banner.jpg"
        alt="College Event Management"
        className="landing-full-img"
      />
    </section>
  );
}

function LoginPage({ onLoginSuccess }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ identifier: "", password: "" });
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await axios.post(`${API}/auth/login`, {
        identifier: form.identifier,
        password: form.password,
      });
      onLoginSuccess(res.data);
      if (res.data.user.role === "admin") {
        navigate("/admin/events");
      } else {
        navigate("/events");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Invalid credentials");
    }
  };

  return (
    <section className="card auth-card">
      <h1 className="page-title" style={{ fontSize: "1.45rem" }}>
        Login
      </h1>
      <p className="page-subtitle" style={{ marginBottom: "1.25rem" }}>
        Sign in to your account.
      </p>

      {error && (
        <div
          className="banner"
          style={{
            background: "var(--danger-bg)",
            color: "var(--danger-text)",
            borderColor: "#fecaca",
          }}
        >
          {error}
        </div>
      )}

      <form className="form-grid" onSubmit={handleSubmit} autoComplete="off">
        <div>
          <label className="field-label">ID or Email</label>
          <input
            type="text"
            name="login_id"
            autoComplete="off"
            className="input"
            value={form.identifier}
            onChange={(e) => setForm({ ...form, identifier: e.target.value })}
            required
          />
        </div>

        <div>
          <label className="field-label">Password</label>
          <input
            type="password"
            name="login_pass"
            autoComplete="new-password"
            className="input"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
        </div>

        <button type="submit" className="btn btn-primary" style={{ marginTop: "0.25rem" }}>
          Login
        </button>
      </form>

      <div style={{ marginTop: "1rem", textAlign: "center" }}>
        <button
          type="button"
          onClick={() => navigate("/register")}
          style={{
            background: "none",
            border: "none",
            color: "var(--primary)",
            fontWeight: 600,
            cursor: "pointer",
            textDecoration: "underline",
            fontSize: "0.92rem",
          }}
        >
          Don&apos;t have an account? Register
        </button>
      </div>
    </section>
  );
}

function RegisterPage({ onRegisterSuccess }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await axios.post(`${API}/auth/register`, {
        name: form.name,
        email: form.email,
        password: form.password,
        role: "student",
      });
      onRegisterSuccess("Registration successful! Please log in.");
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <section className="card auth-card">
      <h1 className="page-title" style={{ fontSize: "1.45rem" }}>
        Register
      </h1>
      <p className="page-subtitle" style={{ marginBottom: "1.25rem" }}>
        Create a student account, then sign in on the login page.
      </p>

      {error && (
        <div
          className="banner"
          style={{
            background: "var(--danger-bg)",
            color: "var(--danger-text)",
            borderColor: "#fecaca",
          }}
        >
          {error}
        </div>
      )}

      <form className="form-grid" onSubmit={handleSubmit} autoComplete="off">
        <div>
          <label className="field-label">Full Name</label>
          <input
            type="text"
            name="reg_name"
            autoComplete="off"
            className="input"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
        </div>

        <div>
          <label className="field-label">Email</label>
          <input
            type="email"
            name="reg_email"
            autoComplete="off"
            className="input"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
        </div>

        <div>
          <label className="field-label">Password</label>
          <input
            type="password"
            name="reg_pass"
            autoComplete="new-password"
            className="input"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
        </div>

        <button type="submit" className="btn btn-primary" style={{ marginTop: "0.25rem" }}>
          Register
        </button>
      </form>

      <div style={{ marginTop: "1rem", textAlign: "center" }}>
        <button
          type="button"
          onClick={() => navigate("/login")}
          style={{
            background: "none",
            border: "none",
            color: "var(--primary)",
            fontWeight: 600,
            cursor: "pointer",
            textDecoration: "underline",
            fontSize: "0.92rem",
          }}
        >
          Already have an account? Login
        </button>
      </div>
    </section>
  );
}

function StudentEventsPage({ user, events, onRsvp, onCancelRsvp }) {
  const [search, setSearch] = useState("");

  const filtered = events.filter(
    (ev) =>
      ev.title.toLowerCase().includes(search.toLowerCase()) ||
      ev.venue.toLowerCase().includes(search.toLowerCase()) ||
      (ev.category || "").toLowerCase().includes(search.toLowerCase())
  );

  const isRsvped = (ev) =>
    user && ev.attendees?.some((att) => (att._id || att) === user.id);

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">Campus Events</h1>
          <p className="page-subtitle">Browse events and RSVP to reserve your seat.</p>
        </div>
      </div>

      <div className="toolbar">
        <input
          className="input"
          placeholder="Search events by title, venue, or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="card empty-state">No events available right now.</div>
      ) : (
        <div style={{ display: "grid", gap: "0.9rem" }}>
          {filtered.map((ev) => {
            const rsvped = isRsvped(ev);
            const count = ev.attendees?.length || 0;
            const isFull = count >= ev.capacity;

            return (
              <div
                key={ev._id}
                className="card"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "1rem",
                  flexWrap: "wrap",
                }}
              >
                <div style={{ flex: "1 1 320px" }}>
                  <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                    <span className="badge">{ev.category || "General"}</span>
                    {rsvped && <span className="badge badge-success">RSVPed</span>}
                  </div>
                  <h3 style={{ margin: "0.5rem 0 0.25rem", fontSize: "1.15rem" }}>{ev.title}</h3>
                  <p style={{ margin: "0 0 0.5rem", color: "var(--muted)", fontSize: "0.92rem" }}>
                    {ev.description}
                  </p>
                  <div style={{ fontSize: "0.88rem", color: "#334155" }}>
                    <strong>Date:</strong> {ev.date} | <strong>Time:</strong> {ev.time} |{" "}
                    <strong>Venue:</strong> {ev.venue} | <strong>Seats:</strong> {count} / {ev.capacity}
                  </div>
                </div>

                <div className="btn-row">
                  <button
                    className="btn btn-primary"
                    disabled={Boolean(rsvped) || isFull}
                    onClick={() => onRsvp(ev._id)}
                  >
                    {rsvped ? "RSVPed" : isFull ? "Full" : "RSVP"}
                  </button>
                  {rsvped && (
                    <button className="btn btn-outline" onClick={() => onCancelRsvp(ev._id)}>
                      Cancel RSVP
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function MyEventsPage({ user, events, onCancelRsvp }) {
  const myEvents = events.filter((ev) =>
    ev.attendees?.some((att) => (att._id || att) === user?.id)
  );

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Events</h1>
          <p className="page-subtitle">Events you have RSVP&apos;d to.</p>
        </div>
      </div>

      {myEvents.length === 0 ? (
        <div className="card empty-state">
          <p style={{ marginTop: 0 }}>You have not RSVP&apos;d to any events yet.</p>
          <NavLink to="/events" className="btn btn-primary">
            Go to Events
          </NavLink>
        </div>
      ) : (
        <div className="events-grid">
          {myEvents.map((ev) => (
            <article key={ev._id} className="event-card">
              <div>
                <span className="badge badge-success">RSVPed</span>
                <h3 style={{ margin: "0.65rem 0 0.35rem" }}>{ev.title}</h3>
                <p style={{ margin: 0, color: "var(--muted)", fontSize: "0.92rem" }}>
                  {ev.description}
                </p>
                <div className="event-meta">
                  <div>
                    <strong>Date:</strong> {ev.date}
                  </div>
                  <div>
                    <strong>Time:</strong> {ev.time}
                  </div>
                  <div>
                    <strong>Venue:</strong> {ev.venue}
                  </div>
                </div>
              </div>

              <div className="btn-row">
                <button className="btn btn-outline" onClick={() => onCancelRsvp(ev._id)}>
                  Cancel RSVP
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function AdminMakeEventPage({ events, onCreate, onDelete }) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    date: "",
    time: "",
    venue: "",
    category: "Tech",
    capacity: 50,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await onCreate(form);
    if (ok) {
      setForm({
        title: "",
        description: "",
        date: "",
        time: "",
        venue: "",
        category: "Tech",
        capacity: 50,
      });
    }
  };

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">Make Event</h1>
          <p className="page-subtitle">Create a new event and click any event below to view RSVPs.</p>
        </div>
      </div>

      <form className="card form-grid" style={{ maxWidth: 680, marginBottom: "2.25rem" }} onSubmit={handleSubmit}>
        <div>
          <label className="field-label">Event Title</label>
          <input
            className="input"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
        </div>

        <div>
          <label className="field-label">Description</label>
          <textarea
            className="textarea"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          />
        </div>

        <div className="form-row-2">
          <div>
            <label className="field-label">Date</label>
            <input
              type="date"
              className="input"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="field-label">Time</label>
            <input
              className="input"
              value={form.time}
              onChange={(e) => setForm({ ...form, time: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="form-row-2">
          <div>
            <label className="field-label">Venue</label>
            <input
              className="input"
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="field-label">Category</label>
            <input
              className="input"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="field-label">Capacity</label>
          <input
            type="number"
            min="1"
            className="input"
            value={form.capacity}
            onChange={(e) => setForm({ ...form, capacity: e.target.value })}
            required
          />
        </div>

        <div className="btn-row">
          <button type="submit" className="btn btn-primary">
            Create Event
          </button>
        </div>
      </form>

      <h2 style={{ marginBottom: "1rem", fontSize: "1.3rem" }}>Events List ({events.length})</h2>

      {events.length === 0 ? (
        <div className="card empty-state">No events created yet.</div>
      ) : (
        <div style={{ display: "grid", gap: "0.8rem" }}>
          {events.map((ev) => (
            <div
              key={ev._id}
              className="card"
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "1rem",
                flexWrap: "wrap",
              }}
            >
              <Link to={`/events/${ev._id}`} style={{ flex: "1 1 300px" }}>
                <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                  <span className="badge">{ev.category || "General"}</span>
                  <span style={{ fontSize: "0.85rem", color: "var(--muted)" }}>
                    RSVPs: {ev.attendees?.length || 0} / {ev.capacity}
                  </span>
                </div>
                <h3 style={{ margin: "0.4rem 0 0.2rem", fontSize: "1.1rem" }}>{ev.title}</h3>
                <div style={{ fontSize: "0.88rem", color: "#334155" }}>
                  {ev.date} · {ev.time} · {ev.venue}
                </div>
              </Link>

              <div className="btn-row">
                <Link to={`/events/${ev._id}`} className="btn btn-outline">
                  View Event &amp; RSVPs
                </Link>
                <button className="btn btn-danger" onClick={() => onDelete(ev._id)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function EventDetailPage({ events }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const ev = events.find((item) => item._id === id);

  if (!ev) {
    return (
      <section className="card empty-state">
        <p style={{ marginTop: 0 }}>Event not found.</p>
        <button className="btn btn-outline" onClick={() => navigate("/admin/events")}>
          Back to Make Event
        </button>
      </section>
    );
  }

  const attendees = ev.attendees || [];

  return (
    <section style={{ maxWidth: 760, margin: "0 auto" }}>
      <div style={{ marginBottom: "1rem" }}>
        <button className="btn btn-outline" onClick={() => navigate("/admin/events")}>
          Back to Events List
        </button>
      </div>

      <div className="card" style={{ marginBottom: "1.5rem" }}>
        <span className="badge">{ev.category || "General"}</span>
        <h1 className="page-title" style={{ marginTop: "0.6rem" }}>
          {ev.title}
        </h1>
        <p style={{ color: "var(--muted)", marginTop: "0.4rem" }}>{ev.description}</p>

        <div className="event-meta" style={{ fontSize: "0.95rem", marginTop: "1rem" }}>
          <div>
            <strong>Date:</strong> {ev.date}
          </div>
          <div>
            <strong>Time:</strong> {ev.time}
          </div>
          <div>
            <strong>Venue:</strong> {ev.venue}
          </div>
          <div>
            <strong>RSVPs:</strong> {attendees.length} / {ev.capacity}
          </div>
        </div>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0, fontSize: "1.2rem" }}>
          Students Who RSVP&apos;d ({attendees.length})
        </h2>

        {attendees.length === 0 ? (
          <p style={{ color: "var(--muted)", marginBottom: 0 }}>
            No students have RSVP&apos;d to this event yet.
          </p>
        ) : (
          <ul style={{ margin: 0, paddingLeft: "1.25rem", display: "grid", gap: "0.45rem" }}>
            {attendees.map((student, idx) => (
              <li key={student._id || idx}>
                <strong>{student.name || "Student"}</strong>
                {student.email ? ` - ${student.email}` : ""}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [events, setEvents] = useState([]);
  const [banner, setBanner] = useState("");

  const isLandingRoute = !user && location.pathname === "/";
  const authHeaders = { headers: { Authorization: `Bearer ${token}` } };

  const fetchEvents = async () => {
    try {
      const res = await axios.get(`${API}/events`);
      setEvents(res.data);
    } catch {
      setBanner("Could not load events from server.");
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleLoginSuccess = (data) => {
    setBanner("");
    setUser(data.user);
    setToken(data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    localStorage.setItem("token", data.token);
  };

  const handleLogout = () => {
    setBanner("");
    setUser(null);
    setToken("");
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/");
  };

  const handleCreateEvent = async (eventData) => {
    try {
      await axios.post(`${API}/events`, eventData, authHeaders);
      setBanner("Event created!");
      await fetchEvents();
      return true;
    } catch (err) {
      setBanner(err.response?.data?.message || "Failed to create event.");
      return false;
    }
  };

  const handleRsvp = async (eventId) => {
    if (!token) {
      setBanner("Please log in first to RSVP.");
      navigate("/login");
      return;
    }
    try {
      const res = await axios.post(`${API}/events/${eventId}/register`, {}, authHeaders);
      setBanner(res.data.message || "RSVP confirmed!");
      fetchEvents();
    } catch (err) {
      setBanner(err.response?.data?.message || "RSVP failed.");
    }
  };

  const handleCancelRsvp = async (eventId) => {
    try {
      const res = await axios.post(`${API}/events/${eventId}/cancel`, {}, authHeaders);
      setBanner(res.data.message || "RSVP cancelled.");
      fetchEvents();
    } catch (err) {
      setBanner(err.response?.data?.message || "Could not cancel RSVP.");
    }
  };

  const handleDeleteEvent = async (eventId) => {
    try {
      await axios.delete(`${API}/events/${eventId}`, authHeaders);
      setBanner("Event deleted.");
      fetchEvents();
    } catch (err) {
      setBanner(err.response?.data?.message || "Delete failed.");
    }
  };

  const homeRedirect = user ? (user.role === "admin" ? "/admin/events" : "/events") : "/";

  return (
    <>
      <Navbar user={user} onLogout={handleLogout} />
      {!isLandingRoute && <div className="portal-bg-layer" aria-hidden="true" />}

      <main className={isLandingRoute ? "container-landing" : "container"}>
        {!isLandingRoute && banner && <div className="banner">{banner}</div>}

        <Routes>
          <Route
            path="/"
            element={user ? <Navigate to={homeRedirect} replace /> : <LandingPage />}
          />
          <Route
            path="/login"
            element={
              user ? (
                <Navigate to={homeRedirect} replace />
              ) : (
                <LoginPage onLoginSuccess={handleLoginSuccess} />
              )
            }
          />
          <Route
            path="/register"
            element={
              user ? (
                <Navigate to={homeRedirect} replace />
              ) : (
                <RegisterPage onRegisterSuccess={(msg) => setBanner(msg)} />
              )
            }
          />
          <Route
            path="/events"
            element={
              user?.role === "student" ? (
                <StudentEventsPage
                  user={user}
                  events={events}
                  onRsvp={handleRsvp}
                  onCancelRsvp={handleCancelRsvp}
                />
              ) : (
                <Navigate to={homeRedirect} replace />
              )
            }
          />
          <Route
            path="/my-events"
            element={
              user?.role === "student" ? (
                <MyEventsPage user={user} events={events} onCancelRsvp={handleCancelRsvp} />
              ) : (
                <Navigate to={homeRedirect} replace />
              )
            }
          />
          <Route
            path="/admin/events"
            element={
              user?.role === "admin" ? (
                <AdminMakeEventPage
                  events={events}
                  onCreate={handleCreateEvent}
                  onDelete={handleDeleteEvent}
                />
              ) : (
                <Navigate to={homeRedirect} replace />
              )
            }
          />
          <Route
            path="/events/:id"
            element={
              user?.role === "admin" ? (
                <EventDetailPage events={events} />
              ) : (
                <Navigate to={homeRedirect} replace />
              )
            }
          />
          <Route path="*" element={<Navigate to={homeRedirect} replace />} />
        </Routes>
      </main>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}