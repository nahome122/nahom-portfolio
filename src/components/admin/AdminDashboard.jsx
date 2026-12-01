import { useEffect, useState } from "react";
import { Award, Briefcase, Code2, FileText, FolderGit2, Mail, Server } from "lucide-react";
import { api } from "../../services/api.js";

export default function AdminDashboard({ onNavigate }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await api.getDashboard();
        if (active) setData(res);
      } catch (err) {
        if (active) setError(err.message || "Failed to load dashboard.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <div className="admin-loading">Loading dashboard metrics...</div>;
  if (error) return <div className="alert alert-error">{error}</div>;

  const { counts, cv, system } = data;

  const cards = [
    { label: "Total Projects", value: counts.projects, icon: FolderGit2, tab: "projects" },
    { label: "Total Skills", value: counts.skills, icon: Code2, tab: "skills" },
    { label: "Total Certificates", value: counts.certificates, icon: Award, tab: "certificates" },
    { label: "Experience Records", value: counts.experiences, icon: Briefcase, tab: "experience" },
  ];

  return (
    <div className="admin-section">
      <div className="admin-section-head">
        <div>
          <h2>Dashboard Overview</h2>
          <p>Live metrics fetched directly from the database.</p>
        </div>
      </div>

      <div className="dashboard-stats-grid">
        {cards.map(({ label, value, icon: Icon, tab }) => (
          <button
            type="button"
            className="dash-stat-card"
            key={label}
            onClick={() => onNavigate(tab)}
          >
            <div className="dash-stat-top">
              <span>{label}</span>
              <div className="dash-stat-icon">
                <Icon size={18} />
              </div>
            </div>
            <strong>{value}</strong>
            <small>Manage &rarr;</small>
          </button>
        ))}
      </div>

      <div className="dashboard-info-grid">
        <div className="admin-panel-card">
          <div className="panel-card-head">
            <FileText size={18} />
            <h3>CV / Resume Status</h3>
          </div>
          <p className="panel-card-muted">
            {cv.hasCv
              ? `Active file: ${cv.filename || "Uploaded CV"}`
              : "No CV uploaded yet. Upload your PDF or DOCX resume so visitors can download it."}
          </p>
          <button
            type="button"
            className="btn-admin-secondary"
            onClick={() => onNavigate("cv")}
          >
            {cv.hasCv ? "Manage CV" : "Upload CV"}
          </button>
        </div>

        <div className="admin-panel-card">
          <div className="panel-card-head">
            <Mail size={18} />
            <h3>Contact Inbox</h3>
          </div>
          <p className="panel-card-muted">
            {counts.unreadMessages} unread message(s) out of {counts.messages} total submissions.
          </p>
          <button
            type="button"
            className="btn-admin-secondary"
            onClick={() => onNavigate("contact")}
          >
            View Messages &amp; Settings
          </button>
        </div>

        <div className="admin-panel-card">
          <div className="panel-card-head">
            <Server size={18} />
            <h3>Persistence &amp; Storage</h3>
          </div>
          <div className="system-status-list">
            <div>
              <span>Database</span>
              <strong>{system.dbMode === "postgresql" ? "PostgreSQL / Supabase" : "SQLite (Local Dev)"}</strong>
            </div>
            <div>
              <span>File Storage</span>
              <strong>{system.storageMode === "supabase" ? "Supabase Storage" : "Local Uploads"}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
