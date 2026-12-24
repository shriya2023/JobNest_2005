
import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:5000/api/applications";

const EMPTY_FORM = {
  company: "",
  position: "",
  location: "",
  status: "Applied",
  jobLink: "",
  notes: ""
};

function App() {
  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let ignore = false;

    const fetchApplications = async () => {
      try {
        const response = await fetch(API);
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(
            errorData.error?.message || errorData.message || `Request failed with status ${response.status}`
          );
        }

        const data = await response.json();
        if (!ignore) {
          setApplications(data);
          setLoadError("");
        }
      } catch (error) {
        if (!ignore) {
          setLoadError(
            error instanceof TypeError
              ? "Unable to connect to the server. Check your connection and try again."
              : error.message
          );
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    fetchApplications();

    return () => {
      ignore = true;
    };
  }, [refreshKey]);

  const refreshApplications = () => {
    setLoading(true);
    setLoadError("");
    setRefreshKey((key) => key + 1);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSaving) return;

    setIsSaving(true);
    try {
      const url = editingId ? `${API}/${editingId}` : API;
      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error?.message || errorData.message || "Could not save application");
      }

      refreshApplications();
      closeForm();
    } catch (error) {
      alert(error.message);
    } finally {
      setIsSaving(false);
    }
  };

  const editApplication = (app) => {
    setForm({
      company: app.company || "",
      position: app.position || "",
      location: app.location || "",
      status: app.status || "Applied",
      jobLink: app.jobLink || "",
      notes: app.notes || ""
    });

    setEditingId(app._id);
    setShowForm(true);
  };

  const deleteApplication = async (id) => {
    if (!window.confirm("Are you sure you want to delete this application?")) {
      return;
    }

    try {
      const response = await fetch(`${API}/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) throw new Error("Delete failed");

      refreshApplications();
    } catch (error) {
      alert(error.message);
    }
  };

  const count = (status) =>
    applications.filter((app) => app.status === status).length;

  const filtered = applications.filter((app) => {
    const company = (app.company || "").toLowerCase();
    const position = (app.position || "").toLowerCase();
    const searchText = search.toLowerCase();

    const matchesSearch =
      company.includes(searchText) || position.includes(searchText);

    const matchesStatus =
      filter === "All" || app.status === filter;

    return matchesSearch && matchesStatus;
  });

  const stats = [
    ["Total Applications", applications.length, "▤"],
    ["Applied", count("Applied"), "◷"],
    ["Interviews", count("Interview"), "◉"],
    ["Selected", count("Selected"), "✓"],
    ["Rejected", count("Rejected"), "✕"]
  ];

  return (
    <div className="app">
      <aside className="sidebar">
        <h2 className="brand">
          Career<span>Track.</span>
        </h2>

        <p className="side-label">MENU</p>

        <div className="nav-active">▦ &nbsp; Dashboard</div>
        <div className="nav-item">▤ &nbsp; Applications</div>
        <div className="nav-item">⚙ &nbsp; Settings</div>

        <div className="sidebar-bottom">
          Your career journey starts here.
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <h1>Dashboard</h1>
            <p>Track your job search journey in one place.</p>
          </div>

          <button
            className="add-btn"
            onClick={() => setShowForm(true)}
          >
            + Add Application
          </button>
        </header>

        <section className="welcome">
          <div>
            <p>YOUR CAREER, ORGANIZED</p>
            <h2>Keep moving forward!</h2>
            <span>
              Every application is one step closer to your dream job.
            </span>
          </div>

          <div className="welcome-icon">✦</div>
        </section>

        <section className="stats">
          {stats.map(([label, value, icon]) => (
            <div className="stat-card" key={label}>
              <div className="stat-icon">{icon}</div>
              <p>{label}</p>
              <h2>{value}</h2>
            </div>
          ))}
        </section>

        <section className="applications">
          <div className="section-heading">
            <div>
              <h2>My Applications</h2>
              <p>Manage and monitor all your job applications.</p>
            </div>
          </div>

          <div className="toolbar">
            <input
              type="text"
              placeholder="Search company or position..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              {["All", "Applied", "Interview", "Selected", "Rejected"].map(
                (status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                )
              )}
            </select>
          </div>

          {loading ? (
            <div className="empty">
              <h3>Loading applications...</h3>
            </div>
          ) : loadError ? (
            <div className="empty" role="alert">
              <h3>Unable to load applications</h3>
              <p>{loadError}</p>
              <button className="add-btn" onClick={refreshApplications}>
                Try Again
              </button>
            </div>
          ) : applications.length === 0 ? (
            <div className="empty">
              <div>📁</div>
              <h3>No applications yet.</h3>
              <p>Add your first job application to get started.</p>

              <button
                className="add-btn"
                onClick={() => setShowForm(true)}
              >
                + Add Application
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty">
              <div>📁</div>
              <h3>No matching applications found.</h3>
              <p>Try changing your search or status filter.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>COMPANY</th>
                    <th>POSITION</th>
                    <th>LOCATION</th>
                    <th>STATUS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {filtered.map((app) => (
                    <tr key={app._id}>
                      <td>
                        <strong>{app.company}</strong>
                      </td>

                      <td>{app.position}</td>
                      <td>{app.location || "—"}</td>

                      <td>
                        <span
                          className={`status ${(app.status || "Applied").toLowerCase()}`}
                        >
                          {app.status}
                        </span>
                      </td>

                      <td>
                        <button
                          className="action"
                          onClick={() => editApplication(app)}
                        >
                          Edit
                        </button>

                        <button
                          className="action delete"
                          onClick={() => deleteApplication(app._id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {showForm && (
        <div className="modal-overlay">
          <form className="modal" onSubmit={handleSubmit}>
            <div className="modal-heading">
              <h2>
                {editingId ? "Edit Application" : "Add Application"}
              </h2>

              <button type="button" onClick={closeForm}>
                ✕
              </button>
            </div>

            <label>Company Name *</label>
            <input
              type="text"
              required
              value={form.company}
              onChange={(e) =>
                setForm({ ...form, company: e.target.value })
              }
            />

            <label>Job Position *</label>
            <input
              type="text"
              required
              value={form.position}
              onChange={(e) =>
                setForm({ ...form, position: e.target.value })
              }
            />

            <label>Location</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) =>
                setForm({ ...form, location: e.target.value })
              }
            />

            <label>Status</label>
            <select
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value })
              }
            >
              {["Applied", "Interview", "Selected", "Rejected"].map(
                (status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                )
              )}
            </select>

            <label>Job Link</label>
            <input
              type="url"
              value={form.jobLink}
              onChange={(e) =>
                setForm({ ...form, jobLink: e.target.value })
              }
            />

            <label>Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) =>
                setForm({ ...form, notes: e.target.value })
              }
            />

            <div className="modal-actions">
              <button
                type="button"
                className="cancel-btn"
                onClick={closeForm}
              >
                Cancel
              </button>

              <button type="submit" className="add-btn" disabled={isSaving}>
                {isSaving ? "Saving..." : "Save Application"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;
