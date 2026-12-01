import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Award,
  Briefcase,
  Code2,
  ExternalLink,
  FileText,
  FolderGit2,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  User,
  X,
} from "lucide-react";
import { api } from "../services/api.js";
import ThemeToggle from "../components/ThemeToggle.jsx";
import AdminLogin from "../components/admin/AdminLogin.jsx";
import AdminDashboard from "../components/admin/AdminDashboard.jsx";
import ProfileManager from "../components/admin/ProfileManager.jsx";
import CvManager from "../components/admin/CvManager.jsx";
import ProjectsManager from "../components/admin/ProjectsManager.jsx";
import SkillsManager from "../components/admin/SkillsManager.jsx";
import ExperienceManager from "../components/admin/ExperienceManager.jsx";
import CertificatesManager from "../components/admin/CertificatesManager.jsx";
import ContactManager from "../components/admin/ContactManager.jsx";

const TABS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "profile", label: "Profile", icon: User },
  { id: "cv", label: "CV / Resume", icon: FileText },
  { id: "projects", label: "Projects", icon: FolderGit2 },
  { id: "skills", label: "Skills", icon: Code2 },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "certificates", label: "Certificates", icon: Award },
  { id: "contact", label: "Contact & Inbox", icon: Mail },
];

export default function AdminPage() {
  const [admin, setAdmin] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    let active = true;
    async function verify() {
      try {
        const res = await api.getSession();
        if (active) setAdmin(res.admin);
      } catch {
        if (active) setAdmin(null);
      } finally {
        if (active) setCheckingAuth(false);
      }
    }
    verify();
    return () => {
      active = false;
    };
  }, []);

  async function handleLogout() {
    await api.logout().catch(() => {});
    setAdmin(null);
  }

  if (checkingAuth) {
    return (
      <div className="site-shell page-status">
        <div className="loader-ring" aria-hidden="true" />
        <p>Checking session...</p>
      </div>
    );
  }

  if (!admin) {
    return <AdminLogin onSuccess={(user) => setAdmin(user)} />;
  }

  function renderPanel() {
    switch (activeTab) {
      case "dashboard":
        return <AdminDashboard onNavigate={setActiveTab} />;
      case "profile":
        return <ProfileManager />;
      case "cv":
        return <CvManager />;
      case "projects":
        return <ProjectsManager />;
      case "skills":
        return <SkillsManager />;
      case "experience":
        return <ExperienceManager />;
      case "certificates":
        return <CertificatesManager />;
      case "contact":
        return <ContactManager />;
      default:
        return <AdminDashboard onNavigate={setActiveTab} />;
    }
  }

  return (
    <div className="admin-shell">
      <aside className={sidebarOpen ? "admin-sidebar open" : "admin-sidebar"}>
        <div className="admin-brand-row">
          <div className="brand">
            <span className="brand-mark">N</span>
            <span>
              admin<span className="brand-dot">.</span>
            </span>
          </div>
          <button
            type="button"
            className="icon-btn mobile-only"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="admin-nav" aria-label="Admin sections">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={activeTab === id ? "admin-nav-btn active" : "admin-nav-btn"}
              onClick={() => {
                setActiveTab(id);
                setSidebarOpen(false);
              }}
            >
              <Icon size={16} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <div className="admin-user-pill" title={admin.email}>
            <small>Signed in as</small>
            <strong>{admin.email}</strong>
          </div>
          <button type="button" className="admin-nav-btn logout" onClick={handleLogout}>
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="admin-main-wrap">
        <header className="admin-topbar">
          <button
            type="button"
            className="icon-btn mobile-only"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
          >
            <Menu size={20} />
          </button>
          <span className="admin-topbar-title">Portfolio Content Manager</span>
          <div className="admin-topbar-actions">
            <ThemeToggle />
            <Link to="/" className="btn-admin-secondary" target="_blank" rel="noreferrer">
              View Live Site <ExternalLink size={14} />
            </Link>
          </div>
        </header>

        <main className="admin-content">{renderPanel()}</main>
      </div>
    </div>
  );
}
