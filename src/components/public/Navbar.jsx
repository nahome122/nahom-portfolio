import { useEffect, useState } from "react";
import { Download, Menu, X } from "lucide-react";
import BrandLogo from "../BrandLogo.jsx";
import ThemeToggle from "../ThemeToggle.jsx";
import { api } from "../../services/api.js";

const NAV_ITEMS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Experience", href: "#experience" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Certificates", href: "#certificates" },
  { label: "Contact", href: "#contact" },
];

export default function Navbar({ hasCv }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header className="topbar-wrap">
      <div className="topbar">
        <BrandLogo onClick={closeMenu} />

        <nav className={menuOpen ? "nav-links nav-open" : "nav-links"} aria-label="Primary">
          {NAV_ITEMS.map((item) => (
            <a key={item.label} href={item.href} onClick={closeMenu}>
              {item.label}
            </a>
          ))}

          {hasCv ? (
            <a
              className="nav-cta"
              href={api.getCvDownloadUrl()}
              target="_blank"
              rel="noreferrer"
              onClick={closeMenu}
            >
              <Download size={14} /> Download CV
            </a>
          ) : (
            <span className="nav-cta nav-cta-muted" title="CV will be available soon">
              <Download size={14} /> Download CV
            </span>
          )}
        </nav>

        <div className="topbar-controls">
          <ThemeToggle />
          <button
            type="button"
            className="menu-toggle"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
    </header>
  );
}
