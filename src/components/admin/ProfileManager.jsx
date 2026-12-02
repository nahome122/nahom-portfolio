import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Save, Trash2, Upload } from "lucide-react";
import { api } from "../../services/api.js";

export default function ProfileManager() {
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await api.getPortfolio();
        if (active && res.profile) {
          setForm({
            ...res.profile,
            completed_projects_override:
              res.profile.completed_projects_override ?? "",
          });
        }
      } catch (err) {
        if (active) setFeedback({ type: "error", text: err.message });
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  async function handlePhotoUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedback({ type: "", text: "" });
    setUploadingPhoto(true);
    try {
      const uploaded = await api.uploadImage(file, "profile");
      await api.updateProfile({ profile_photo_url: uploaded.url });
      setForm((prev) => ({ ...prev, profile_photo_url: uploaded.url }));
      setFeedback({ type: "success", text: "Profile photo uploaded and published." });
    } catch (err) {
      setFeedback({ type: "error", text: err.message || "Photo upload failed." });
    } finally {
      setUploadingPhoto(false);
      e.target.value = "";
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFeedback({ type: "", text: "" });
    if (!form.name.trim() || !form.title.trim()) {
      setFeedback({ type: "error", text: "Name and professional title are required." });
      return;
    }

    setSaving(true);
    try {
      const res = await api.updateProfile(form);
      setForm({
        ...res.profile,
        completed_projects_override: res.profile.completed_projects_override ?? "",
      });
      setFeedback({ type: "success", text: "Profile updated successfully." });
    } catch (err) {
      setFeedback({ type: "error", text: err.message || "Failed to update profile." });
    } finally {
      setSaving(false);
    }
  }

  if (loading || !form) return <div className="admin-loading">Loading profile...</div>;

  return (
    <div className="admin-section">
      <div className="admin-section-head">
        <div>
          <h2>Profile Management</h2>
          <p>Manage hero identity, biography, education, goals, photo, and social links.</p>
        </div>
      </div>

      <form className="admin-panel-card admin-form" onSubmit={handleSubmit}>
        <div className="photo-upload-row">
          <div className="photo-preview-box">
            {form.profile_photo_url ? (
              <img src={form.profile_photo_url} alt="Profile preview" />
            ) : (
              <span>NE</span>
            )}
          </div>
          <div className="photo-upload-actions">
            <h4>Profile Photo</h4>
            <p>JPEG, PNG, or WebP up to 5MB.</p>
            <div className="btn-row">
              <label className="btn-admin-secondary file-trigger">
                <Upload size={15} />
                {uploadingPhoto ? "Uploading..." : "Upload Photo"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handlePhotoUpload}
                  disabled={uploadingPhoto || saving}
                  hidden
                />
              </label>
              {form.profile_photo_url && (
                <button
                  type="button"
                  className="btn-admin-ghost"
                  onClick={() => setForm({ ...form, profile_photo_url: "" })}
                >
                  <Trash2 size={15} /> Remove
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="form-row-2">
          <label className="field-group">
            <span>Full Name *</span>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </label>
          <label className="field-group">
            <span>Professional Title *</span>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </label>
        </div>

        <div className="form-row-2">
          <label className="field-group">
            <span>Location</span>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="Addis Ababa, Ethiopia"
            />
          </label>
          <label className="field-group">
            <span>Availability Indicator Text</span>
            <input
              type="text"
              value={form.availability_text}
              onChange={(e) => setForm({ ...form, availability_text: e.target.value })}
              placeholder="OPEN TO OPPORTUNITIES"
            />
          </label>
        </div>

        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={Boolean(form.is_available)}
            onChange={(e) => setForm({ ...form, is_available: e.target.checked })}
          />
          <span>Show availability status badge in Hero section</span>
        </label>

        <label className="field-group">
          <span>Short Hero Introduction</span>
          <textarea
            rows={2}
            value={form.hero_intro}
            onChange={(e) => setForm({ ...form, hero_intro: e.target.value })}
          />
        </label>

        <label className="field-group">
          <span>Biography (separate paragraphs with blank lines)</span>
          <textarea
            rows={4}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
          />
        </label>

        <div className="form-row-2">
          <label className="field-group">
            <span>Educational Background</span>
            <textarea
              rows={3}
              value={form.education}
              onChange={(e) => setForm({ ...form, education: e.target.value })}
            />
          </label>
          <label className="field-group">
            <span>Development Interests</span>
            <textarea
              rows={3}
              value={form.interests}
              onChange={(e) => setForm({ ...form, interests: e.target.value })}
            />
          </label>
        </div>

        <label className="field-group">
          <span>Career Goals</span>
          <textarea
            rows={2}
            value={form.career_goals}
            onChange={(e) => setForm({ ...form, career_goals: e.target.value })}
          />
        </label>

        <div className="form-row-2">
          <label className="field-group">
            <span>Years of Experience Stat (e.g. 2+)</span>
            <input
              type="text"
              value={form.years_experience}
              onChange={(e) => setForm({ ...form, years_experience: e.target.value })}
            />
          </label>
          <label className="field-group">
            <span>Completed Projects Override (leave blank to auto-count)</span>
            <input
              type="number"
              min={0}
              value={form.completed_projects_override}
              onChange={(e) => setForm({ ...form, completed_projects_override: e.target.value })}
              placeholder="Auto-count from Projects table"
            />
          </label>
        </div>

        <div className="form-row-2">
          <label className="field-group">
            <span>GitHub URL</span>
            <input
              type="url"
              value={form.github_url}
              onChange={(e) => setForm({ ...form, github_url: e.target.value })}
              placeholder="https://github.com/nahome122"
            />
          </label>
          <label className="field-group">
            <span>LinkedIn URL</span>
            <input
              type="url"
              value={form.linkedin_url}
              onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })}
              placeholder="https://www.linkedin.com/in/..."
            />
          </label>
        </div>

        {feedback.text && (
          <div className={`alert ${feedback.type === "error" ? "alert-error" : "alert-success"}`}>
            {feedback.type === "error" ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
            <span>{feedback.text}</span>
          </div>
        )}

        <div className="form-footer-actions">
          <button type="submit" className="button button-primary" disabled={saving || uploadingPhoto}>
            <Save size={15} />
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </form>
    </div>
  );
}
