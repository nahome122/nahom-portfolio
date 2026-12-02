import { ArrowDown, ArrowUpRight, Download, Github, Linkedin, MapPin } from "lucide-react";
import { api } from "../../services/api.js";

export default function HeroSection({ profile }) {
  const name = profile?.name || "Nahom Eshetu";
  const title = profile?.title || "Full-Stack Developer";
  const location = profile?.location || "Ethiopia";
  const intro =
    profile?.hero_intro ||
    "I build reliable, responsive web applications across frontend interfaces, backend APIs, and relational databases.";
  const availabilityText = profile?.availability_text || "OPEN TO OPPORTUNITIES";
  const isAvailable = profile?.is_available !== false;
  const hasCv = Boolean(profile?.cv_url);
  const hasProfilePhoto = Boolean(profile?.profile_photo_url);

  return (
    <section className="hero section-wrap" id="home">
      <div className="hero-copy">
        {isAvailable && (
          <div className="availability">
            <span className="status-dot" />
            <span>{availabilityText}</span>
          </div>
        )}

        <p className="eyebrow">
          {title.toUpperCase()} {location ? `· ${location.toUpperCase()}` : ""}
        </p>

        <h1>
          {name}
          <span>.</span>
          <br />
          <span className="hero-role-line">{title}</span>
        </h1>

        <p className="hero-description">{intro}</p>

        <div className="hero-actions">
          <a className="button button-primary" href="#projects">
            View Projects <ArrowUpRight size={17} />
          </a>

          {hasCv ? (
            <a
              className="button button-secondary"
              href={api.getCvDownloadUrl()}
              target="_blank"
              rel="noreferrer"
            >
              Download CV <Download size={16} />
            </a>
          ) : (
            <a className="button button-secondary" href="#contact">
              Contact Me <ArrowUpRight size={16} />
            </a>
          )}
        </div>

        <div className="social-links">
          {profile?.github_url && (
            <a href={profile.github_url} target="_blank" rel="noreferrer">
              <Github size={17} /> GitHub
            </a>
          )}
          {profile?.linkedin_url && (
            <a href={profile.linkedin_url} target="_blank" rel="noreferrer">
              <Linkedin size={17} /> LinkedIn
            </a>
          )}
          {location && (
            <span className="location-chip">
              <MapPin size={15} /> {location}
            </span>
          )}
        </div>
      </div>

      <div className={`hero-visual${hasProfilePhoto ? " hero-visual-photo" : ""}`}>
        <div className={`portrait-frame${hasProfilePhoto ? " portrait-frame-photo" : ""}`}>
          {hasProfilePhoto ? (
            <img
              src={profile.profile_photo_url}
              alt={`${name} — ${title}`}
              className="portrait-image"
            />
          ) : (
            <div className="portrait-placeholder">
              <div className="portrait-monogram">NE</div>
              <div className="portrait-meta">
                <strong>{name}</strong>
                <span>{title}</span>
              </div>
              <div className="code-snippet-mini">
                <span>stack:</span> React · Node.js · Express · SQL
              </div>
            </div>
          )}
        </div>
      </div>

      <a className="scroll-hint" href="#about">
        <ArrowDown size={14} /> SCROLL TO EXPLORE
      </a>
    </section>
  );
}
