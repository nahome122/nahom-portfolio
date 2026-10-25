import { useState } from "react";
import {
  ArrowDown, ArrowUpRight, Github, Linkedin, Mail, Menu, X,
  Code2, MonitorSmartphone, Database, ExternalLink
} from "lucide-react";

const projects = [
  {
    number: "01",
    title: "Wachale Woreda Education Bureau",
    type: "Full-stack web application",
    description:
      "A teacher and staff management system concept for organizing school information, employee records, attendance, and reports.",
    tags: ["React", "Node.js", "Express", "MySQL"],
    demo: "",
    github: "https://github.com/nahome122/education-bureau",
  },
  {
    number: "02",
    title: "Responsive Portfolio Website",
    type: "Frontend development",
    description:
      "A responsive personal website designed to introduce my skills, highlight projects, and make it easy to contact me.",
    tags: ["React", "CSS", "Vite"],
    demo: "",
    github: "",
  },
  {
    number: "03",
    title: "More projects coming soon",
    type: "Learning and building",
    description:
      "I am continuing to build practical web applications and improve my frontend and backend development skills.",
    tags: ["JavaScript", "Web Design"],
    demo: "",
    github: "",
  },
];

const skills = [
  { name: "HTML & CSS", level: "Web structure and styling", icon: Code2 },
  { name: "JavaScript", level: "Interactive web experiences", icon: Code2 },
  { name: "React", level: "Component-based interfaces", icon: MonitorSmartphone },
  { name: "Node.js & Express", level: "Backend fundamentals", icon: Database },
  { name: "MySQL", level: "Relational databases", icon: Database },
  { name: "Git & GitHub", level: "Version control", icon: Github },
];

function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="site-shell">
      <header className="topbar">
        <a className="brand" href="#home" onClick={closeMenu} aria-label="Nahom home">
          <span className="brand-mark">N</span>
          <span>nahom<span className="brand-dot">.</span></span>
        </a>

        <button
          className="menu-toggle"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <nav className={menuOpen ? "nav-links nav-open" : "nav-links"}>
          {["About", "Skills", "Projects", "Contact"].map((item) => (
            <a key={item} href={`#${item.toLowerCase()}`} onClick={closeMenu}>
              {item}
            </a>
          ))}
          <a className="nav-cta" href="#contact" onClick={closeMenu}>
            Let's talk <ArrowUpRight size={15} />
          </a>
        </nav>
      </header>

      <main>
        <section className="hero section-wrap" id="home">
          <div className="hero-copy">
            <div className="availability"><span className="status-dot" /> OPEN TO OPPORTUNITIES</div>
            <p className="eyebrow">WEB DEVELOPER · ETHIOPIA</p>
            <h1>Hi, I'm <span>Nahom Eshetu.</span><br />I build for the web.</h1>
            <p className="hero-description">
              I create useful, responsive websites and web applications. I enjoy turning
              ideas into simple digital experiences and learning new technologies along the way.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#projects">Explore my work <ArrowUpRight size={17} /></a>
              <a className="button button-secondary" href="#contact">Contact me <Mail size={16} /></a>
            </div>
            <div className="social-links">
              <a href="https://github.com/nahome122" target="_blank" rel="noreferrer"><Github size={18} /> GitHub</a>
              <a href="https://www.linkedin.com/" target="_blank" rel="noreferrer"><Linkedin size={18} /> LinkedIn</a>
            </div>
          </div>

          <div className="hero-art" aria-label="Decorative code illustration">
            <div className="art-orbit orbit-one" />
            <div className="art-orbit orbit-two" />
            <div className="code-window">
              <div className="window-top"><span /><span /><span /><small>developer.js</small></div>
              <div className="code-lines">
                <p><span className="line-no">01</span> <span className="code-purple">const</span> developer = {"{"}</p>
                <p><span className="line-no">02</span> &nbsp; name: <span className="code-green">"Nahom"</span>,</p>
                <p><span className="line-no">03</span> &nbsp; role: <span className="code-green">"Web Developer"</span>,</p>
                <p><span className="line-no">04</span> &nbsp; learning: [</p>
                <p><span className="line-no">05</span> &nbsp;&nbsp; <span className="code-yellow">"React"</span>, <span className="code-yellow">"Node.js"</span></p>
                <p><span className="line-no">06</span> &nbsp; ]</p>
                <p><span className="line-no">07</span> {"}"};</p>
                <p className="code-comment"><span className="line-no">08</span> // always building ✦</p>
              </div>
            </div>
            <div className="floating-badge badge-react"><span>⚛</span> React</div>
            <div className="floating-badge badge-css"><span>✳</span> CSS</div>
            <div className="hero-glow" />
          </div>
          <a className="scroll-hint" href="#about"><ArrowDown size={15} /> SCROLL TO EXPLORE</a>
        </section>

        <section className="section-wrap section-block" id="about">
          <div className="section-heading">
            <p className="eyebrow">A LITTLE ABOUT ME</p>
            <h2>Curious mind.<br /><span>Practical solutions.</span></h2>
          </div>
          <div className="about-content">
            <p>
              I'm Nahom, an aspiring web developer interested in building websites and
              applications that solve real problems. I enjoy learning by creating projects,
              exploring how the frontend and backend work together, and improving my code
              step by step.
            </p>
            <p>
              One of my key projects is the Wachale Woreda Education Bureau Teacher and Staff
              Management System, which focuses on managing school and employee information,
              attendance, and reports.
            </p>
            <div className="about-facts">
              <div><strong>01</strong><span>Keep learning</span></div>
              <div><strong>02</strong><span>Build useful things</span></div>
              <div><strong>03</strong><span>Improve every day</span></div>
            </div>
          </div>
        </section>

        <section className="section-wrap section-block skills-section" id="skills">
          <div className="section-title-row">
            <div><p className="eyebrow">WHAT I WORK WITH</p><h2>Skills & tools<span>.</span></h2></div>
            <p className="section-side-note">Technologies I'm learning and using to build web experiences.</p>
          </div>
          <div className="skills-grid">
            {skills.map(({ name, level, icon: Icon }, index) => (
              <div className="skill-item" key={name}>
                <div className="skill-icon"><Icon size={21} /></div>
                <div><h3>{name}</h3><p>{level}</p></div>
                <span className="skill-index">0{index + 1}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="section-wrap section-block projects-section" id="projects">
          <div className="section-title-row">
            <div><p className="eyebrow">SELECTED WORK</p><h2>Projects<span>.</span></h2></div>
            <p className="section-side-note">A selection of projects and learning work. More will be added as I build.</p>
          </div>
          <div className="projects-list">
            {projects.map((project) => (
              <article className="project-row" key={project.number}>
                <div className="project-number">{project.number}</div>
                <div className="project-main">
                  <p className="project-type">{project.type}</p>
                  <h3>{project.title}</h3>
                  <p className="project-description">{project.description}</p>
                  <div className="tag-list">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
                </div>
                <div className="project-links">
                  {project.github ? (
                    <a href={project.github} target="_blank" rel="noreferrer" aria-label={`GitHub for ${project.title}`}>
                      <Github size={19} /><span>Code</span><ExternalLink size={14} />
                    </a>
                  ) : <span className="coming-soon">In progress</span>}
                  {project.demo && <a href={project.demo} target="_blank" rel="noreferrer">Live demo <ArrowUpRight size={15} /></a>}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="contact-section" id="contact">
          <div className="section-wrap contact-inner">
            <p className="eyebrow">HAVE A PROJECT IN MIND?</p>
            <h2>Let's build something<br /><span>meaningful.</span></h2>
            <p className="contact-copy">Have an opportunity, idea, or question? I'd be happy to hear from you.</p>
            <a className="button button-primary" href="mailto:your-email@example.com">Send me an email <ArrowUpRight size={17} /></a>
            <div className="contact-socials">
              <a href="https://github.com/nahome122" target="_blank" rel="noreferrer"><Github size={18} /> GitHub</a>
              <a href="https://www.linkedin.com/" target="_blank" rel="noreferrer"><Linkedin size={18} /> LinkedIn</a>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer section-wrap">
        <a className="brand" href="#home"><span className="brand-mark">N</span><span>nahom<span className="brand-dot">.</span></span></a>
        <p>Designed and built with React & CSS.</p>
        <p>© {new Date().getFullYear()} Nahom Eshetu</p>
      </footer>
    </div>
  );
}

export default App;