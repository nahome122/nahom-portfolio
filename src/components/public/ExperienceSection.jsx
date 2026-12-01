import { Briefcase, Calendar } from "lucide-react";

export default function ExperienceSection({ experiences }) {
  return (
    <section className="section-wrap section-block" id="experience">
      <div className="section-title-row">
        <div>
          <p className="eyebrow">WORK EXPERIENCE</p>
          <h2>
            Experience<span>.</span>
          </h2>
        </div>
        <p className="section-side-note">
          Roles, engineering responsibilities, and systems built across organizations.
        </p>
      </div>

      {experiences.length === 0 ? (
        <div className="empty-section-card">
          <Briefcase size={20} />
          <div>
            <h3>Experience Timeline</h3>
            <p>
              Work experience records added in the Admin Panel will appear here in chronological
              order.
            </p>
          </div>
        </div>
      ) : (
        <div className="timeline">
          {experiences.map((exp) => (
            <article className="timeline-item" key={exp.id}>
              <div className="timeline-marker" aria-hidden="true" />
              <div className="timeline-card">
                <div className="timeline-header">
                  <div>
                    <div className="timeline-meta-row">
                      <span className="badge-pill">{exp.employment_type || "Full-time"}</span>
                      <span className="timeline-dates">
                        <Calendar size={13} />
                        {exp.start_date} — {exp.is_current ? "Present" : exp.end_date || "Present"}
                      </span>
                    </div>
                    <h3>{exp.position}</h3>
                    <p className="timeline-org">{exp.organization}</p>
                  </div>
                </div>

                {exp.description && <p className="timeline-desc">{exp.description}</p>}

                {Array.isArray(exp.responsibilities) && exp.responsibilities.length > 0 && (
                  <ul className="timeline-responsibilities">
                    {exp.responsibilities.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                )}

                {Array.isArray(exp.technologies) && exp.technologies.length > 0 && (
                  <div className="tag-list">
                    {exp.technologies.map((tech) => (
                      <span key={tech}>{tech}</span>
                    ))}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
