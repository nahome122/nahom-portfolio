import { Compass, GraduationCap, Target } from "lucide-react";

export default function AboutSection({ profile, stats }) {
  const bioParagraphs = String(profile?.bio || "")
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <section className="section-wrap section-block" id="about">
      <div className="about-grid">
        <div className="section-heading">
          <p className="eyebrow">ABOUT ME</p>
          <h2>
            Engineering clear,
            <br />
            <span>dependable software.</span>
          </h2>

          <div className="about-stats">
            <div className="stat-block">
              <strong>{stats?.yearsExperience || profile?.years_experience || "1+"}</strong>
              <span>Years Experience</span>
            </div>
            <div className="stat-block">
              <strong>{stats?.totalProjects ?? 0}</strong>
              <span>Completed Projects</span>
            </div>
            <div className="stat-block">
              <strong>{stats?.totalSkills ?? 0}</strong>
              <span>Core Technologies</span>
            </div>
          </div>
        </div>

        <div className="about-content">
          {bioParagraphs.length > 0 ? (
            bioParagraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)
          ) : (
            <p>
              Full-Stack Developer focused on building clean, maintainable web applications and
              structured backend systems.
            </p>
          )}

          <div className="about-pillars">
            <article className="pillar-card">
              <div className="pillar-icon">
                <GraduationCap size={18} />
              </div>
              <div>
                <h3>Educational Background</h3>
                <p>{profile?.education || "Details can be updated via the Admin Panel."}</p>
              </div>
            </article>

            <article className="pillar-card">
              <div className="pillar-icon">
                <Compass size={18} />
              </div>
              <div>
                <h3>Development Interests</h3>
                <p>{profile?.interests || "Full-stack web architecture, APIs, and databases."}</p>
              </div>
            </article>

            <article className="pillar-card">
              <div className="pillar-icon">
                <Target size={18} />
              </div>
              <div>
                <h3>Career Goals</h3>
                <p>{profile?.career_goals || "Building impactful, production-grade applications."}</p>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
