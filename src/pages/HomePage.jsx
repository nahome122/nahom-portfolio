import { useEffect, useState } from "react";
import { api } from "../services/api.js";
import Navbar from "../components/public/Navbar.jsx";
import HeroSection from "../components/public/HeroSection.jsx";
import AboutSection from "../components/public/AboutSection.jsx";
import ExperienceSection from "../components/public/ExperienceSection.jsx";
import SkillsSection from "../components/public/SkillsSection.jsx";
import ProjectsSection from "../components/public/ProjectsSection.jsx";
import CertificatesSection from "../components/public/CertificatesSection.jsx";
import ContactSection from "../components/public/ContactSection.jsx";
import Footer from "../components/public/Footer.jsx";

export default function HomePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await api.getPortfolio();
        if (active) {
          setData(res);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load portfolio content.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="site-shell page-status">
        <div className="loader-ring" aria-hidden="true" />
        <p>Loading portfolio...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="site-shell page-status">
        <p className="status-error">{error || "Portfolio data unavailable."}</p>
        <button
          type="button"
          className="button button-secondary"
          onClick={() => window.location.reload()}
        >
          Retry
        </button>
      </div>
    );
  }

  const { profile, experiences = [], skills = [], projects = [], certificates = [], stats } = data;

  return (
    <div className="site-shell">
      <Navbar hasCv={Boolean(profile?.cv_url)} />
      <main>
        <HeroSection profile={profile} />
        <AboutSection profile={profile} stats={stats} />
        <ExperienceSection experiences={experiences} />
        <SkillsSection skills={skills} />
        <ProjectsSection projects={projects} />
        <CertificatesSection certificates={certificates} />
        <ContactSection profile={profile} />
      </main>
      <Footer profile={profile} />
    </div>
  );
}
