
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  Settings,
  Plus,
  Search,
  Clock3,
  Users,
  Trophy,
  XCircle,
  Pencil,
  Trash2,
  X,
  Sparkles,
  ArrowUpRight,
  MapPin,
  ExternalLink,
  FolderOpen,
  RefreshCw,
  ChartNoAxesCombined,
  Building2,
  CircleHelp,
  Target,
  TrendingUp,
  LifeBuoy
} from "lucide-react";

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

const STATUSES = ["Applied", "Interview", "Selected", "Rejected"];

const NAV_ITEMS = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Applications", icon: BriefcaseBusiness },
  { label: "Analytics", icon: ChartNoAxesCombined },
  { label: "Company Insights", icon: Building2 },
  { label: "Settings", icon: Settings },
  { label: "Help Desk", icon: LifeBuoy }
];

function App() {
  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [activePage, setActivePage] = useState("Dashboard");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [isSaving, setIsSaving] = useState(false);

  // FETCH APPLICATIONS
  useEffect(() => {
    let ignore = false;

    const fetchApplications = async () => {
      try {
        const response = await fetch(API);

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));

          throw new Error(
            errorData.error?.message ||
            errorData.message ||
            `Request failed: ${response.status}`
          );
        }

        const data = await response.json();

        if (!ignore) {
          setApplications(Array.isArray(data) ? data : []);
          setLoadError("");
        }
      } catch (error) {
        if (!ignore) {
          setLoadError(
            error instanceof TypeError
              ? "Unable to connect to the server. Please check your connection."
              : error.message
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchApplications();

    return () => {
      ignore = true;
    };
  }, [refreshKey]);

  // REFRESH APPLICATIONS
  const refreshApplications = () => {
    setLoading(true);
    setLoadError("");
    setRefreshKey((key) => key + 1);
  };

  // OPEN ADD FORM
  const openAddForm = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    setShowForm(true);
  };

  // CLOSE FORM
  const closeForm = () => {
    if (isSaving) return;

    setShowForm(false);
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
  };

  // ADD / UPDATE APPLICATION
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

        throw new Error(
          errorData.error?.message ||
          errorData.message ||
          "Could not save application"
        );
      }

      setShowForm(false);
      setEditingId(null);
      setForm({ ...EMPTY_FORM });
      setLoading(true);
      setLoadError("");
      setRefreshKey((key) => key + 1);
    } catch (error) {
      alert(error.message);
    } finally {
      setIsSaving(false);
    }
  };

  // EDIT APPLICATION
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

  // DELETE APPLICATION
  const deleteApplication = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this application?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API}/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error("Delete failed");
      }

      refreshApplications();
    } catch (error) {
      alert(error.message);
    }
  };

  // STATUS COUNTS
  const count = (status) =>
    applications.filter((app) => app.status === status).length;

  // DASHBOARD STATISTICS
  const stats = [
    {
      label: "Total Applications",
      value: applications.length,
      icon: <BriefcaseBusiness size={22} />,
      type: "total"
    },
    {
      label: "Applied",
      value: count("Applied"),
      icon: <Clock3 size={22} />,
      type: "applied"
    },
    {
      label: "Interviews",
      value: count("Interview"),
      icon: <Users size={22} />,
      type: "interview"
    },
    {
      label: "Selected",
      value: count("Selected"),
      icon: <Trophy size={22} />,
      type: "selected"
    },
    {
      label: "Rejected",
      value: count("Rejected"),
      icon: <XCircle size={22} />,
      type: "rejected"
    }
  ];

  // SEARCH AND FILTER
  const searchText = search.trim().toLowerCase();

  const filtered = applications.filter((app) => {
    const company = (app.company || "").toLowerCase();
    const position = (app.position || "").toLowerCase();
    const location = (app.location || "").toLowerCase();

    const matchesSearch =
      company.includes(searchText) ||
      position.includes(searchText) ||
      location.includes(searchText);

    const matchesStatus =
      filter === "All" || app.status === filter;

    return matchesSearch && matchesStatus;
  });

  // COMPANY INSIGHTS
  const companyMap = applications.reduce((result, app) => {
    const name = (app.company || "Unknown").trim();

    result[name] = (result[name] || 0) + 1;

    return result;
  }, {});

  const companyEntries = Object.entries(companyMap).sort(
    (a, b) => b[1] - a[1]
  );

  const uniqueCompanies = companyEntries.length;

  const selectionRate = applications.length
    ? Math.round(
        (count("Selected") / applications.length) * 100
      )
    : 0;

  // PAGE DESCRIPTIONS
  const pageDescriptions = {
    Dashboard: "Welcome back! Here's your job search overview.",
    Applications: "Manage and monitor all your job applications.",
    Analytics: "Understand your job search progress with insights.",
    "Company Insights": "Explore the companies in your job search.",
    Settings: "Manage your CareerTrack workspace.",
    "Help Desk": "Find answers and get help using CareerTrack."
  };

  // APPLICATION TABLE
  const renderApplications = () => (
    <section className="applications">
      <div className="section-heading">
        <div>
          <div className="page-eyebrow">YOUR JOB SEARCH</div>
          <h2>My Applications</h2>
          <p>Manage and monitor all your job applications.</p>
        </div>

        <div className="application-count">
          {applications.length} Total
        </div>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search company, position or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          {["All", ...STATUSES].map((status) => (
            <option key={status} value={status}>
              {status === "All" ? "All Statuses" : status}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="refresh-btn"
          onClick={refreshApplications}
          title="Refresh applications"
          disabled={loading}
        >
          <RefreshCw
            size={17}
            className={loading ? "spin" : ""}
          />
        </button>
      </div>

      {loading ? (
        <div className="empty">
          <RefreshCw className="empty-icon spin" size={34} />
          <h3>Loading applications...</h3>
          <p>Please wait while we fetch your data.</p>
        </div>
      ) : loadError ? (
        <div className="empty" role="alert">
          <XCircle className="empty-icon" size={36} />
          <h3>Unable to load applications</h3>
          <p>{loadError}</p>

          <button
            type="button"
            className="add-btn"
            onClick={refreshApplications}
          >
            <RefreshCw size={17} />
            Try Again
          </button>
        </div>
      ) : applications.length === 0 ? (
        <div className="empty">
          <FolderOpen className="empty-icon" size={42} />
          <h3>No applications yet</h3>
          <p>Add your first job application to get started.</p>

          <button
            type="button"
            className="add-btn"
            onClick={openAddForm}
          >
            <Plus size={18} />
            Add Application
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty">
          <Search className="empty-icon" size={38} />
          <h3>No matching applications found</h3>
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
                    <div className="company-cell">
                      <div className="company-avatar">
                        {(app.company || "?")
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <strong>{app.company}</strong>
                    </div>
                  </td>

                  <td>{app.position}</td>

                  <td>
                    <span className="location-cell">
                      <MapPin size={14} />
                      {app.location || "—"}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`status ${(app.status || "Applied").toLowerCase()}`}
                    >
                      {app.status || "Applied"}
                    </span>
                  </td>

                  <td>
                    <div className="table-actions">
                      <button
                        type="button"
                        className="action"
                        onClick={() => editApplication(app)}
                        title="Edit application"
                      >
                        <Pencil size={15} />
                        Edit
                      </button>

                      <button
                        type="button"
                        className="action delete"
                        onClick={() => deleteApplication(app._id)}
                        title="Delete application"
                      >
                        <Trash2 size={15} />
                        Delete
                      </button>

                      {app.jobLink && (
                        <a
                          className="action link-action"
                          href={app.jobLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Open job link"
                        >
                          <ExternalLink size={15} />
                        </a>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );

  // DASHBOARD PAGE
  const renderDashboard = () => (
    <>
      <section className="welcome">
        <div className="welcome-content">
          <p className="welcome-label">
            <Sparkles size={14} />
            YOUR CAREER, ORGANIZED
          </p>

          <h2>Keep moving forward!</h2>

          <span>
            Every application is one step closer to your dream job.
          </span>
        </div>

        <div className="welcome-icon">
          <Sparkles size={58} />
        </div>

        <div className="welcome-decoration"></div>
      </section>

      <section className="stats-section">
        <div className="section-title">
          <div>
            <h2>Application Overview</h2>
            <p>Track your progress at a glance.</p>
          </div>
        </div>

        <div className="stats">
          {stats.map((stat) => (
            <div
              className={`stat-card stat-${stat.type}`}
              key={stat.label}
            >
              <div className="stat-top">
                <div className="stat-icon">{stat.icon}</div>
                <ArrowUpRight
                  className="stat-arrow"
                  size={18}
                />
              </div>

              <p>{stat.label}</p>
              <h2>{stat.value}</h2>
            </div>
          ))}
        </div>
      </section>

      {renderApplications()}
    </>
  );

  // ANALYTICS PAGE
  const renderAnalytics = () => (
    <section className="analytics-page">
      <div className="section-title">
        <div>
          <h2>Job Search Analytics</h2>
          <p>A clear overview of your application progress.</p>
        </div>
      </div>

      <div className="insight-grid">
        <div className="insight-card">
          <div className="insight-icon purple">
            <Target size={23} />
          </div>

          <p>Total Applications</p>
          <h2>{applications.length}</h2>
          <span>All recorded applications</span>
        </div>

        <div className="insight-card">
          <div className="insight-icon blue">
            <Users size={23} />
          </div>

          <p>Interview Invitations</p>
          <h2>{count("Interview")}</h2>
          <span>Applications at interview stage</span>
        </div>

        <div className="insight-card">
          <div className="insight-icon green">
            <TrendingUp size={23} />
          </div>

          <p>Selection Rate</p>
          <h2>{selectionRate}%</h2>
          <span>Selected out of total applications</span>
        </div>

        <div className="insight-card">
          <div className="insight-icon orange">
            <Building2 size={23} />
          </div>

          <p>Companies Applied To</p>
          <h2>{uniqueCompanies}</h2>
          <span>Unique company names</span>
        </div>
      </div>

      <div className="analytics-panel">
        <h2>Status Breakdown</h2>
        <p>Distribution of your job applications.</p>

        {STATUSES.map((status) => {
          const value = count(status);

          const percentage = applications.length
            ? Math.round(
                (value / applications.length) * 100
              )
            : 0;

          return (
            <div className="progress-item" key={status}>
              <div className="progress-label">
                <span>{status}</span>
                <strong>
                  {value} ({percentage}%)
                </strong>
              </div>

              <div className="progress-track">
                <div
                  className={`progress-fill progress-${status.toLowerCase()}`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );

  // COMPANY INSIGHTS PAGE
  const renderCompanyInsights = () => (
    <section className="applications">
      <div className="section-heading">
        <div>
          <div className="page-eyebrow">YOUR NETWORK</div>
          <h2>Company Insights</h2>
          <p>
            See how many applications you have sent to each company.
          </p>
        </div>

        <div className="application-count">
          {uniqueCompanies} Companies
        </div>
      </div>

      {loading ? (
        <div className="empty">
          <RefreshCw className="empty-icon spin" size={34} />
          <h3>Loading company insights...</h3>
        </div>
      ) : loadError ? (
        <div className="empty" role="alert">
          <XCircle className="empty-icon" size={36} />
          <h3>Unable to load company insights</h3>
          <p>{loadError}</p>

          <button
            type="button"
            className="add-btn"
            onClick={refreshApplications}
          >
            Try Again
          </button>
        </div>
      ) : companyEntries.length === 0 ? (
        <div className="empty">
          <Building2 className="empty-icon" size={42} />
          <h3>No company data yet</h3>
          <p>Add applications to see your company insights.</p>

          <button
            type="button"
            className="add-btn"
            onClick={openAddForm}
          >
            <Plus size={18} />
            Add Application
          </button>
        </div>
      ) : (
        <div className="company-insights-list">
          {companyEntries.map(([company, total]) => (
            <div className="company-insight-row" key={company}>
              <div className="company-cell">
                <div className="company-avatar">
                  {company.charAt(0).toUpperCase()}
                </div>

                <strong>{company}</strong>
              </div>

              <span>
                {total} {total === 1 ? "application" : "applications"}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );

  // SETTINGS PAGE
  const renderSettings = () => (
    <section className="applications settings-panel">
      <div className="page-eyebrow">PREFERENCES</div>

      <h2>Settings</h2>
      <p>CareerTrack workspace information.</p>

      <div className="settings-item">
        <div className="settings-item-icon">
          <BriefcaseBusiness size={21} />
        </div>

        <div>
          <strong>Application Tracker</strong>
          <p>Manage your job applications in one place.</p>
        </div>
      </div>

      <div className="settings-item">
        <div className="settings-item-icon">
          <RefreshCw size={21} />
        </div>

        <div>
          <strong>Refresh Application Data</strong>
          <p>Fetch the latest records from your database.</p>
        </div>

        <button
          type="button"
          className="refresh-btn"
          onClick={refreshApplications}
          disabled={loading}
        >
          <RefreshCw size={17} />
        </button>
      </div>

      <div className="settings-item">
        <div className="settings-item-icon">
          <CircleHelp size={21} />
        </div>

        <div>
          <strong>About CareerTrack</strong>
          <p>
            A workspace to organize your job search journey.
          </p>
        </div>
      </div>
    </section>
  );

  // HELP DESK PAGE
  const renderHelpDesk = () => (
    <section className="applications helpdesk-panel">
      <div className="page-eyebrow">SUPPORT CENTER</div>

      <h2>How can we help you?</h2>

      <p>
        Find answers to common questions about using CareerTrack.
      </p>

      <div className="helpdesk-grid">
        <div className="help-card">
          <LifeBuoy size={25} />
          <h3>Getting Started</h3>
          <p>
            Add your first job application using the Add Application button.
          </p>
        </div>

        <div className="help-card">
          <BriefcaseBusiness size={25} />
          <h3>Manage Applications</h3>
          <p>
            View, edit, search, filter and delete your saved applications.
          </p>
        </div>

        <div className="help-card">
          <ChartNoAxesCombined size={25} />
          <h3>Analytics</h3>
          <p>
            Track application counts, interview invitations and selection rate.
          </p>
        </div>

        <div className="help-card">
          <RefreshCw size={25} />
          <h3>Data Not Loading?</h3>
          <p>
            Check that your backend server and database connection are running.
          </p>
        </div>
      </div>

      <div className="faq-section">
        <h2>Frequently Asked Questions</h2>

        <details>
          <summary>How do I add a job application?</summary>
          <p>
            Click Add Application, enter the company and position details,
            then save your application.
          </p>
        </details>

        <details>
          <summary>Can I update an application?</summary>
          <p>
            Yes. Click Edit beside the application you want to update.
          </p>
        </details>

        <details>
          <summary>How can I track my application status?</summary>
          <p>
            Use the status filter or visit Analytics to review your progress.
          </p>
        </details>

        <details>
          <summary>What should I do if applications are not loading?</summary>
          <p>
            Check that your backend server and database connection are running,
            then try refreshing the application data.
          </p>
        </details>
      </div>
    </section>
  );

  return (
    <div className="app">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="brand">
          Career<span>Track.</span>
        </div>

        <div className="sidebar-menu">
          <p className="side-label">WORKSPACE</p>

          {NAV_ITEMS.map(({ label, icon: Icon }) => (
            <button
              key={label}
              type="button"
              className={
                activePage === label ? "nav-active" : "nav-item"
              }
              onClick={() => setActivePage(label)}
            >
              <Icon size={18} />

              <span>{label}</span>

              {activePage === label && (
                <span className="nav-indicator" />
              )}
            </button>
          ))}
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-bottom-icon">
            <Sparkles size={22} />
          </div>

          <p>Your career journey starts here.</p>
          <span>Stay focused. Keep growing.</span>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main">
        <header className="topbar">
          <div>
            <div className="page-eyebrow">
              CAREERTRACK / {activePage.toUpperCase()}
            </div>

            <h1>{activePage}</h1>
            <p>{pageDescriptions[activePage]}</p>
          </div>

          <button
            type="button"
            className="add-btn"
            onClick={openAddForm}
          >
            <Plus size={18} />
            Add Application
          </button>
        </header>

        {activePage === "Dashboard" && renderDashboard()}
        {activePage === "Applications" && renderApplications()}
        {activePage === "Analytics" && renderAnalytics()}
        {activePage === "Company Insights" && renderCompanyInsights()}
        {activePage === "Settings" && renderSettings()}
        {activePage === "Help Desk" && renderHelpDesk()}

        {/* FOOTER */}
        <footer className="dashboard-footer">
          <span>CareerTrack © 2026</span>

          <span>
            Organize your journey. Build your future.
            <Sparkles size={13} />
          </span>
        </footer>
      </main>

      {/* ADD / EDIT MODAL */}
      {showForm && (
        <div
          className="modal-overlay"
          onMouseDown={(e) => {
            if (
              e.target === e.currentTarget &&
              !isSaving
            ) {
              closeForm();
            }
          }}
        >
          <form className="modal" onSubmit={handleSubmit}>
            <div className="modal-heading">
              <div>
                <div className="page-eyebrow">
                  APPLICATION DETAILS
                </div>

                <h2>
                  {editingId
                    ? "Edit Application"
                    : "Add New Application"}
                </h2>

                <p>Keep your job search organized.</p>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={closeForm}
                disabled={isSaving}
                aria-label="Close form"
              >
                <X size={21} />
              </button>
            </div>

            <div className="form-grid">

              <div className="form-group">
                <label>Company Name *</label>

                <input
                  type="text"
                  placeholder="e.g. Google"
                  required
                  value={form.company}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      company: e.target.value
                    })
                  }
                />
              </div>

              <div className="form-group">
                <label>Job Position *</label>

                <input
                  type="text"
                  placeholder="e.g. Software Developer"
                  required
                  value={form.position}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      position: e.target.value
                    })
                  }
                />
              </div>

              <div className="form-group">
                <label>Location</label>

                <input
                  type="text"
                  placeholder="e.g. Bangalore"
                  value={form.location}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      location: e.target.value
                    })
                  }
                />
              </div>

              <div className="form-group">
                <label>Application Status</label>

                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      status: e.target.value
                    })
                  }
                >
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group full-width">
                <label>Job Link</label>

                <input
                  type="url"
                  placeholder="https://..."
                  value={form.jobLink}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      jobLink: e.target.value
                    })
                  }
                />
              </div>

              <div className="form-group full-width">
                <label>Notes</label>

                <textarea
                  placeholder="Add any important notes..."
                  value={form.notes}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      notes: e.target.value
                    })
                  }
                />
              </div>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="cancel-btn"
                onClick={closeForm}
                disabled={isSaving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="add-btn"
                disabled={isSaving}
              >
                {isSaving ? (
                  <>
                    <RefreshCw
                      size={16}
                      className="spin"
                    />
                    Saving...
                  </>
                ) : (
                  <>
                    <Plus size={17} />
                    {editingId
                      ? "Update Application"
                      : "Save Application"}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;
