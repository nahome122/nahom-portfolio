import { useMemo, useState } from "react";
import { ArrowUpRight, FolderGit2, Github, Layers, Star } from "lucide-react";

const FILTERS = ["All", "Featured", "Web", "Mobile"];

export default function ProjectsSection({ projects }) {
  const [activeFilter, setActiveFilter] = useState("All");

  const filteredProjects = useMemo(() => {
    if (activeFilter === "All") return projects;
    if (activeFilter === "Featured") return projects.filter((p) => p.is_featured);
    return projects.filter(
      (p) => String(p.category || "").toLowerCase() === activeFilter.toLowerCase()
    );
  }, [projects, activeFilter]);

  return (
    <section className="section-wrap section-block" id="projects">
      <div className="section-title-row">
        <div>
          <p className="eyebrow">SELECTED PROJECTS</p>
          <h2>
            Projects<span>.</span>
          </h2>
        </div>

        <div className="filter-tabs" role="tablist" aria-label="Filter projects">
          {FILTERS.map((filter) => (
            <button
              key={filter}
              type="button"
              role="tab"
              aria-selected={activeFilter === filter}
              className={activeFilter === filter ? "filter-tab active" : "filter-tab"}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {filteredProjects.length === 0 ? (
        <div className="empty-section-card">
          <FolderGit2 size={20} />
          <div>
            <h3>No projects in &ldquo;{activeFilter}&rdquo;</h3>
            <p>Select another filter or add matching projects from the Admin Panel.</p>
          </div>
        </div>
      ) : (
        <div className="projects-grid">
          {filteredProjects.map((project, idx) => (
            <article className="project-card" key={project.id}>
              <div className="project-media">
                {project.image_url ? (
                  <img src={project.image_url} alt={project.title} loading="lazy" />
                ) : (
                  <div className="project-media-fallback">
                    <span className="project-index">0{idx + 1}</span>
                    <Layers size={28} />
                    <small>{project.category || "Web"} Application</small>
                  </div>
                )}

                <div className="project-badges">
                  <span className="badge-pill">{project.category || "Web"}</span>
                  {project.is_featured && (
                    <span className="badge-pill badge-featured">
                      <Star size={11} /> Featured
                    </span>
                  )}
                </div>
              </div>

              <div className="project-body">
                <h3>{project.title}</h3>
                <p className="project-description">
                  {project.description || "Project details can be updated via the Admin Panel."}
                </p>

                {Array.isArray(project.technologies) && project.technologies.length > 0 && (
                  <div className="tag-list">
                    {project.technologies.map((tech) => (
                      <span key={tech}>{tech}</span>
                    ))}
                  </div>
                )}

                <div className="project-card-links">
                  {project.live_url && (
                    <a
                      className="project-action-link primary"
                      href={project.live_url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Live Demo <ArrowUpRight size={15} />
                    </a>
                  )}
                  {project.github_url && (
                    <a
                      className="project-action-link"
                      href={project.github_url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Github size={15} /> Source Code
                    </a>
                  )}
                  {!project.live_url && !project.github_url && (
                    <span className="coming-soon">Links editable in Admin Panel</span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
