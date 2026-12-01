import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Plus,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { api } from "../../services/api.js";
import ConfirmModal from "./ConfirmModal.jsx";

const EMPTY_FORM = {
  title: "",
  category: "Web",
  description: "",
  image_url: "",
  technologiesText: "",
  live_url: "",
  github_url: "",
  is_featured: false,
  display_order: 0,
};

export default function ProjectsManager() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  async function loadProjects() {
    setLoading(true);
    try {
      const res = await api.getProjects();
      setProjects(res.projects || []);
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProjects();
  }, []);

  function openCreate() {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, display_order: projects.length + 1 });
    setShowForm(true);
    setFeedback({ type: "", text: "" });
  }

  function openEdit(project) {
    setEditingId(project.id);
    setForm({
      title: project.title,
      category: project.category || "Web",
      description: project.description || "",
      image_url: project.image_url || "",
      technologiesText: (project.technologies || []).join(", "),
      live_url: project.live_url || "",
      github_url: project.github_url || "",
      is_featured: Boolean(project.is_featured),
      display_order: Number(project.display_order || 0),
    });
    setShowForm(true);
    setFeedback({ type: "", text: "" });
  }

  async function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    setFeedback({ type: "", text: "" });
    try {
      const uploaded = await api.uploadImage(file, "projects");
      setForm((prev) => ({ ...prev, image_url: uploaded.url }));
    } catch (err) {
      setFeedback({ type: "error", text: err.message || "Image upload failed." });
    } finally {
      setUploadingImg(false);
      e.target.value = "";
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFeedback({ type: "", text: "" });
    if (!form.title.trim()) {
      setFeedback({ type: "error", text: "Project title is required." });
      return;
    }

    const payload = {
      title: form.title.trim(),
      category: form.category,
      description: form.description.trim(),
      image_url: form.image_url.trim(),
      technologies: form.technologiesText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      live_url: form.live_url.trim(),
      github_url: form.github_url.trim(),
      is_featured: form.is_featured,
      display_order: Number(form.display_order || 0),
    };

    setSaving(true);
    try {
      if (editingId) {
        const res = await api.updateProject(editingId, payload);
        setProjects((prev) => prev.map((p) => (p.id === editingId ? res.project : p)));
        setFeedback({ type: "success", text: "Project updated successfully." });
      } else {
        const res = await api.createProject(payload);
        setProjects((prev) => [...prev, res.project]);
        setFeedback({ type: "success", text: "Project added successfully." });
      }
      setShowForm(false);
      setEditingId(null);
    } catch (err) {
      setFeedback({ type: "error", text: err.message || "Failed to save project." });
    } finally {
      setSaving(false);
    }
  }

  async function toggleFeatured(project) {
    try {
      const res = await api.updateProject(project.id, { is_featured: !project.is_featured });
      setProjects((prev) => prev.map((p) => (p.id === project.id ? res.project : p)));
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteProject(deleteTarget.id);
      setProjects((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setDeleteTarget(null);
      setFeedback({ type: "success", text: "Project deleted." });
    } catch (err) {
      setFeedback({ type: "error", text: err.message || "Delete failed." });
    } finally {
      setDeleting(false);
    }
  }

  if (loading) return <div className="admin-loading">Loading projects...</div>;

  return (
    <div className="admin-section">
      <div className="admin-section-head">
        <div>
          <h2>Projects Management</h2>
          <p>Add, edit, feature, upload screenshots, and manage project repositories.</p>
        </div>
        <button type="button" className="button button-primary" onClick={openCreate}>
          <Plus size={16} /> Add Project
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
            <h3>{editingId ? "Edit Project" : "New Project"}</h3>
            <button type="button" className="icon-btn" onClick={() => setShowForm(false)}>
              <X size={18} />
            </button>
          </div>

          <div className="form-row-2">
            <label className="field-group">
              <span>Project Name *</span>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </label>
            <label className="field-group">
              <span>Category</span>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option value="Web">Web</option>
                <option value="Mobile">Mobile</option>
              </select>
            </label>
          </div>

          <label className="field-group">
            <span>Description</span>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </label>

          <div className="form-row-2">
            <label className="field-group">
              <span>Technologies (comma-separated)</span>
              <input
                type="text"
                placeholder="React, Node.js, Express, PostgreSQL"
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

          <div className="form-row-2">
            <label className="field-group">
              <span>Live Demo URL</span>
              <input
                type="url"
                placeholder="https://..."
                value={form.live_url}
                onChange={(e) => setForm({ ...form, live_url: e.target.value })}
              />
            </label>
            <label className="field-group">
              <span>GitHub Repository URL</span>
              <input
                type="url"
                placeholder="https://github.com/..."
                value={form.github_url}
                onChange={(e) => setForm({ ...form, github_url: e.target.value })}
              />
            </label>
          </div>

          <div className="upload-inline-row">
            <label className="btn-admin-secondary file-trigger">
              <Upload size={15} />
              {uploadingImg ? "Uploading..." : "Upload Project Image"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleImageUpload}
                disabled={uploadingImg}
                hidden
              />
            </label>
            {form.image_url && (
              <div className="inline-thumb-wrap">
                <img src={form.image_url} alt="Project preview" className="inline-thumb" />
                <button
                  type="button"
                  className="btn-admin-ghost"
                  onClick={() => setForm({ ...form, image_url: "" })}
                >
                  Remove image
                </button>
              </div>
            )}
          </div>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={form.is_featured}
              onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
            />
            <span>Mark as Featured Project</span>
          </label>

          {feedback.text && (
            <div className={`alert ${feedback.type === "error" ? "alert-error" : "alert-success"}`}>
              <AlertCircle size={16} />
              <span>{feedback.text}</span>
            </div>
          )}

          <div className="form-footer-actions">
            <button type="button" className="btn-admin-secondary" onClick={() => setShowForm(false)}>
              Cancel
            </button>
            <button type="submit" className="button button-primary" disabled={saving}>
              {saving ? "Saving..." : editingId ? "Update Project" : "Create Project"}
            </button>
          </div>
        </form>
      )}

      <div className="admin-list">
        {projects.length === 0 ? (
          <div className="admin-panel-card">No projects yet. Click Add Project to create one.</div>
        ) : (
          projects.map((project) => (
            <div className="admin-list-item" key={project.id}>
              <div className="admin-item-main">
                {project.image_url && (
                  <img src={project.image_url} alt={project.title} className="admin-item-thumb" />
                )}
                <div>
                  <div className="admin-item-badges">
                    <span className="badge-pill">{project.category}</span>
                    {project.is_featured && (
                      <span className="badge-pill badge-featured">
                        <Star size={11} /> Featured
                      </span>
                    )}
                  </div>
                  <h4>{project.title}</h4>
                  <p>{project.description || "No description provided."}</p>
                </div>
              </div>

              <div className="admin-item-actions">
                <button
                  type="button"
                  className="btn-admin-ghost"
                  onClick={() => toggleFeatured(project)}
                  title={project.is_featured ? "Unfeature" : "Feature"}
                >
                  <Star size={15} /> {project.is_featured ? "Unfeature" : "Feature"}
                </button>
                <button type="button" className="btn-admin-secondary" onClick={() => openEdit(project)}>
                  <Edit3 size={14} /> Edit
                </button>
                <button
                  type="button"
                  className="btn-admin-danger-outline"
                  onClick={() => setDeleteTarget(project)}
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
        title="Delete project?"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
