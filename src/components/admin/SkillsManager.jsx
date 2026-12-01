import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Edit3, Plus, Trash2, X } from "lucide-react";
import { api } from "../../services/api.js";
import { SKILL_CATEGORIES, SKILL_ICON_OPTIONS, SkillIcon } from "../../utils/icons.jsx";
import ConfirmModal from "./ConfirmModal.jsx";

const EMPTY_FORM = {
  name: "",
  category: SKILL_CATEGORIES[0],
  icon: "code",
  proficiency: 80,
  level_label: "Proficient",
  display_order: 0,
};

export default function SkillsManager() {
  const [skills, setSkills] = useState([]);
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
        const res = await api.getSkills();
        setSkills(res.skills || []);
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
    setForm({ ...EMPTY_FORM, display_order: skills.length + 1 });
    setShowForm(true);
    setFeedback({ type: "", text: "" });
  }

  function openEdit(skill) {
    setEditingId(skill.id);
    setForm({
      name: skill.name,
      category: skill.category,
      icon: skill.icon || "code",
      proficiency: Number(skill.proficiency ?? 80),
      level_label: skill.level_label || "Proficient",
      display_order: Number(skill.display_order || 0),
    });
    setShowForm(true);
    setFeedback({ type: "", text: "" });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFeedback({ type: "", text: "" });
    if (!form.name.trim()) {
      setFeedback({ type: "error", text: "Skill name is required." });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        proficiency: Number(form.proficiency),
        display_order: Number(form.display_order || 0),
      };
      if (editingId) {
        const res = await api.updateSkill(editingId, payload);
        setSkills((prev) => prev.map((s) => (s.id === editingId ? res.skill : s)));
        setFeedback({ type: "success", text: "Skill updated." });
      } else {
        const res = await api.createSkill(payload);
        setSkills((prev) => [...prev, res.skill]);
        setFeedback({ type: "success", text: "Skill added." });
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
      await api.deleteSkill(deleteTarget.id);
      setSkills((prev) => prev.filter((s) => s.id !== deleteTarget.id));
      setDeleteTarget(null);
      setFeedback({ type: "success", text: "Skill deleted." });
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setDeleting(false);
    }
  }

  if (loading) return <div className="admin-loading">Loading skills...</div>;

  return (
    <div className="admin-section">
      <div className="admin-section-head">
        <div>
          <h2>Skills Management</h2>
          <p>Organize technical skills into categories and assign icons.</p>
        </div>
        <button type="button" className="button button-primary" onClick={openCreate}>
          <Plus size={16} /> Add Skill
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
            <h3>{editingId ? "Edit Skill" : "New Skill"}</h3>
            <button type="button" className="icon-btn" onClick={() => setShowForm(false)}>
              <X size={18} />
            </button>
          </div>

          <div className="form-row-2">
            <label className="field-group">
              <span>Skill Name *</span>
              <input
                type="text"
                placeholder="e.g. TypeScript"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </label>
            <label className="field-group">
              <span>Category *</span>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {SKILL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="form-row-2">
            <label className="field-group">
              <span>Level Label</span>
              <input
                type="text"
                placeholder="Core / Proficient / Familiar"
                value={form.level_label}
                onChange={(e) => setForm({ ...form, level_label: e.target.value })}
              />
            </label>
            <label className="field-group">
              <span>Proficiency ({form.proficiency}%)</span>
              <input
                type="range"
                min={10}
                max={100}
                value={form.proficiency}
                onChange={(e) => setForm({ ...form, proficiency: Number(e.target.value) })}
              />
            </label>
          </div>

          <div className="field-group">
            <span>Technology Icon</span>
            <div className="icon-picker-grid">
              {SKILL_ICON_OPTIONS.map(({ key, label, Icon }) => (
                <button
                  key={key}
                  type="button"
                  className={form.icon === key ? "icon-choice active" : "icon-choice"}
                  onClick={() => setForm({ ...form, icon: key })}
                >
                  <Icon size={16} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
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
              {saving ? "Saving..." : editingId ? "Update Skill" : "Add Skill"}
            </button>
          </div>
        </form>
      )}

      <div className="admin-list">
        {skills.map((skill) => (
          <div className="admin-list-item" key={skill.id}>
            <div className="admin-item-main">
              <div className="skill-icon">
                <SkillIcon name={skill.icon} size={18} />
              </div>
              <div>
                <div className="admin-item-badges">
                  <span className="badge-pill">{skill.category}</span>
                  <span className="badge-pill">{skill.proficiency}%</span>
                </div>
                <h4>{skill.name}</h4>
                <p>{skill.level_label}</p>
              </div>
            </div>
            <div className="admin-item-actions">
              <button type="button" className="btn-admin-secondary" onClick={() => openEdit(skill)}>
                <Edit3 size={14} /> Edit
              </button>
              <button
                type="button"
                className="btn-admin-danger-outline"
                onClick={() => setDeleteTarget(skill)}
              >
                <Trash2 size={14} /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete skill?"
        message={`Remove "${deleteTarget?.name}" from your skills list?`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
