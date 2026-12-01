import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Edit3, Plus, Trash2, X } from "lucide-react";
import { api } from "../../services/api.js";
import ConfirmModal from "./ConfirmModal.jsx";

const EMPLOYMENT_TYPES = ["Full-time", "Part-time", "Contract", "Internship", "Freelance"];

const EMPTY_FORM = {
  organization: "",
  position: "",
  employment_type: "Full-time",
  start_date: "",
  end_date: "",
  is_current: false,
  description: "",
  responsibilitiesText: "",
  technologiesText: "",
  display_order: 0,
};

export default function ExperienceManager() {
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  useEffect(() => {
    async function load() {
      try {
        const res = await api.getExperiences();
        setExperiences(res.experiences || []);
      } catch (err) {
        setFeedback({ type: "error", text: err.message });
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function openCreate() {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, display_order: experiences.length + 1 });
    setShowForm(true);
    setFeedback({ type: "", text: "" });
  }

  function openEdit(exp) {
    setEditingId(exp.id);
    setForm({
      organization: exp.organization,
      position: exp.position,
      employment_type: exp.employment_type || "Full-time",
      start_date: exp.start_date,
      end_date: exp.is_current ? "" : exp.end_date || "",
      is_current: Boolean(exp.is_current),
      description: exp.description || "",
      responsibilitiesText: (exp.responsibilities || []).join("\n"),
      technologiesText: (exp.technologies || []).join(", "),
      display_order: Number(exp.display_order || 0),
    });
    setShowForm(true);
    setFeedback({ type: "", text: "" });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFeedback({ type: "", text: "" });
    if (!form.organization.trim() || !form.position.trim() || !form.start_date.trim()) {
      setFeedback({
        type: "error",
        text: "Organization, position, and start date are required.",
      });
      return;
    }

    const payload = {
      organization: form.organization.trim(),
      position: form.position.trim(),
      employment_type: form.employment_type,
      start_date: form.start_date.trim(),
      end_date: form.is_current ? "Present" : form.end_date.trim(),
      is_current: form.is_current,
      description: form.description.trim(),
      responsibilities: form.responsibilitiesText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      technologies: form.technologiesText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      display_order: Number(form.display_order || 0),
    };

    setSaving(true);
    try {
      if (editingId) {
        const res = await api.updateExperience(editingId, payload);
        setExperiences((prev) => prev.map((x) => (x.id === editingId ? res.experience : x)));
        setFeedback({ type: "success", text: "Experience updated." });
      } else {
        const res = await api.createExperience(payload);
        setExperiences((prev) => [...prev, res.experience]);
        setFeedback({ type: "success", text: "Experience added." });
      }
      setShowForm(false);
      setEditingId(null);
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteExperience(deleteTarget.id);
      setExperiences((prev) => prev.filter((x) => x.id !== deleteTarget.id));
      setDeleteTarget(null);
      setFeedback({ type: "success", text: "Experience deleted." });
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setDeleting(false);
    }
  }

  if (loading) return <div className="admin-loading">Loading experience records...</div>;

  return (
    <div className="admin-section">
      <div className="admin-section-head">
        <div>
          <h2>Experience Management</h2>
          <p>Manage work history, internships, responsibilities, and technologies used.</p>
        </div>
        <button type="button" className="button button-primary" onClick={openCreate}>
          <Plus size={16} /> Add Experience
        </button>
      </div>

      {feedback.text && !showForm && (
        <div className={`alert ${feedback.type === "error" ? "alert-error" : "alert-success"}`}>
          {feedback.type === "error" ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
          <span>{feedback.text}</span>
        </div>
      )}

      {showForm && (
        <form className="admin-panel-card admin-form" onSubmit={handleSubmit}>
          <div className="panel-card-head-between">
            <h3>{editingId ? "Edit Experience" : "New Experience"}</h3>
            <button type="button" className="icon-btn" onClick={() => setShowForm(false)}>
              <X size={18} />
            </button>
          </div>

          <div className="form-row-2">
            <label className="field-group">
              <span>Organization Name *</span>
              <input
                type="text"
                value={form.organization}
                onChange={(e) => setForm({ ...form, organization: e.target.value })}
                required
              />
            </label>
            <label className="field-group">
              <span>Position *</span>
              <input
                type="text"
                value={form.position}
                onChange={(e) => setForm({ ...form, position: e.target.value })}
                required
              />
            </label>
          </div>

          <div className="form-row-3">
            <label className="field-group">
              <span>Employment Type</span>
              <select
                value={form.employment_type}
                onChange={(e) => setForm({ ...form, employment_type: e.target.value })}
              >
                {EMPLOYMENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label className="field-group">
              <span>Start Date *</span>
              <input
                type="text"
                placeholder="e.g. Jan 2025"
                value={form.start_date}
                onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                required
              />
            </label>
            <label className="field-group">
              <span>End Date</span>
              <input
                type="text"
                placeholder="e.g. Dec 2025"
                value={form.is_current ? "Present" : form.end_date}
                disabled={form.is_current}
                onChange={(e) => setForm({ ...form, end_date: e.target.value })}
              />
            </label>
          </div>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={form.is_current}
              onChange={(e) => setForm({ ...form, is_current: e.target.checked })}
            />
            <span>I currently work here</span>
          </label>

          <label className="field-group">
            <span>Description</span>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </label>

          <label className="field-group">
            <span>Responsibilities (one per line)</span>
            <textarea
              rows={4}
              placeholder={"Built REST API endpoints...\nCollaborated with frontend team..."}
              value={form.responsibilitiesText}
              onChange={(e) => setForm({ ...form, responsibilitiesText: e.target.value })}
            />
          </label>

          <div className="form-row-2">
            <label className="field-group">
              <span>Technologies Used (comma-separated)</span>
              <input
                type="text"
                placeholder="React, Express, PostgreSQL"
                value={form.technologiesText}
                onChange={(e) => setForm({ ...form, technologiesText: e.target.value })}
              />
            </label>
            <label className="field-group">
              <span>Display Order</span>
              <input
                type="number"
                value={form.display_order}
                onChange={(e) => setForm({ ...form, display_order: e.target.value })}
              />
            </label>
          </div>

          {feedback.text && (
            <div className="alert alert-error">
              <AlertCircle size={16} />
              <span>{feedback.text}</span>
            </div>
          )}

          <div className="form-footer-actions">
            <button type="button" className="btn-admin-secondary" onClick={() => setShowForm(false)}>
              Cancel
            </button>
            <button type="submit" className="button button-primary" disabled={saving}>
              {saving ? "Saving..." : editingId ? "Update Experience" : "Save Experience"}
            </button>
          </div>
        </form>
      )}

      <div className="admin-list">
        {experiences.length === 0 ? (
          <div className="admin-panel-card">
            No work experience records yet. Click Add Experience to add one.
          </div>
        ) : (
          experiences.map((exp) => (
            <div className="admin-list-item" key={exp.id}>
              <div className="admin-item-main">
                <div>
                  <div className="admin-item-badges">
                    <span className="badge-pill">{exp.employment_type}</span>
                    <span className="badge-pill">
                      {exp.start_date} — {exp.is_current ? "Present" : exp.end_date || "Present"}
                    </span>
                  </div>
                  <h4>
                    {exp.position} · {exp.organization}
                  </h4>
                  <p>{exp.description || "No description provided."}</p>
                </div>
              </div>
              <div className="admin-item-actions">
                <button type="button" className="btn-admin-secondary" onClick={() => openEdit(exp)}>
                  <Edit3 size={14} /> Edit
                </button>
                <button
                  type="button"
                  className="btn-admin-danger-outline"
                  onClick={() => setDeleteTarget(exp)}
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete experience record?"
        message={`Delete "${deleteTarget?.position}" at "${deleteTarget?.organization}"?`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
