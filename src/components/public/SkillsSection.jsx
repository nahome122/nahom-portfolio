import { SKILL_CATEGORIES, SkillIcon } from "../../utils/icons.jsx";

export default function SkillsSection({ skills }) {
  const grouped = SKILL_CATEGORIES.map((category) => ({
    category,
    items: skills.filter((skill) => skill.category === category),
  }));

  return (
    <section className="section-wrap section-block" id="skills">
      <div className="section-title-row">
        <div>
          <p className="eyebrow">TECHNICAL SKILLS</p>
          <h2>
            Skills &amp; stack<span>.</span>
          </h2>
        </div>
        <p className="section-side-note">
          Organized across frontend, backend, databases, languages, and development tooling.
        </p>
      </div>

      <div className="skills-categories">
        {grouped.map(({ category, items }) => (
          <div className="skill-category-block" key={category}>
            <div className="skill-category-head">
              <h3>{category}</h3>
              <span className="category-count">{items.length}</span>
            </div>

            {items.length === 0 ? (
              <p className="category-empty">No skills listed under this category yet.</p>
            ) : (
              <div className="skill-cards-grid">
                {items.map((skill) => (
                  <div className="skill-card" key={skill.id}>
                    <div className="skill-card-top">
                      <div className="skill-icon">
                        <SkillIcon name={skill.icon} size={19} />
                      </div>
                      <div className="skill-card-info">
                        <h4>{skill.name}</h4>
                        <span>{skill.level_label || "Proficient"}</span>
                      </div>
                      <span className="skill-percent">{skill.proficiency ?? 80}%</span>
                    </div>
                    <div className="skill-bar-track" aria-hidden="true">
                      <div
                        className="skill-bar-fill"
                        style={{ width: `${Math.min(100, Math.max(5, skill.proficiency ?? 80))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
