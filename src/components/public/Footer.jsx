import { Github, Linkedin, Mail } from "lucide-react";
import BrandLogo from "../BrandLogo.jsx";

export default function Footer({ profile }) {
  const year = new Date().getFullYear();

  return (
    <footer className="footer-wrap">
      <div className="section-wrap footer">
        <div className="footer-brand-col">
          <BrandLogo />
          <p className="footer-tagline">
            {profile?.name || "Nahom Eshetu"} — {profile?.title || "Full-Stack Developer"}
          </p>
        </div>

        <nav className="footer-links" aria-label="Footer navigation">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#experience">Experience</a>
          <a href="#skills">Skills</a>
          <a href="#projects">Projects</a>
          <a href="#certificates">Certificates</a>
          <a href="#contact">Contact</a>
        </nav>

        <div className="footer-right">
          <div className="footer-socials">
            {profile?.github_url && (
              <a
                href={profile.github_url}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
              >
                <Github size={16} />
              </a>
            )}
            {profile?.linkedin_url && (
              <a
                href={profile.linkedin_url}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
              >
                <Linkedin size={16} />
              </a>
            )}
            {profile?.email && (
              <a href={`mailto:${profile.email}`} aria-label="Email">
                <Mail size={16} />
              </a>
            )}
          </div>
          <p className="footer-copy">
            &copy; {year} {profile?.name || "Nahom Eshetu"}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
