import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Edit3, Plus, Trash2, Upload, X } from "lucide-react";
import { api } from "../../services/api.js";
import ConfirmModal from "./ConfirmModal.jsx";

const EMPTY_FORM = {
  title: "",
  issuer: "",
  issue_date: "",
  credential_url: "",
  image_url: "",
  display_order: 0,
};

export default function CertificatesManager() {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  useEffect(() => {
    async function load() {
      try {
        const res = await api.getCertificates();
        setCertificates(res.certificates || []);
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
    setForm({ ...EMPTY_FORM, display_order: certificates.length + 1 });
    setShowForm(true);
    setFeedback({ type: "", text: "" });
  }

  function openEdit(cert) {
    setEditingId(cert.id);
    setForm({
      title: cert.title,
      issuer: cert.issuer,
      issue_date: cert.issue_date || "",
      credential_url: cert.credential_url || "",
      image_url: cert.image_url || "",
      display_order: Number(cert.display_order || 0),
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
      const uploaded = await api.uploadImage(file, "certificates");
      setForm((prev) => ({ ...prev, image_url: uploaded.url }));
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setUploadingImg(false);
      e.target.value = "";
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFeedback({ type: "", text: "" });
    if (!form.title.trim() || !form.issuer.trim()) {
      setFeedback({ type: "error", text: "Certificate title and issuer are required." });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        title: form.title.trim(),
        issuer: form.issuer.trim(),
        display_order: Number(form.display_order || 0),
      };
      if (editingId) {
        const res = await api.updateCertificate(editingId, payload);
        setCertificates((prev) => prev.map((c) => (c.id === editingId ? res.certificate : c)));
        setFeedback({ type: "success", text: "Certificate updated." });
      } else {
        const res = await api.createCertificate(payload);
        setCertificates((prev) => [...prev, res.certificate]);
        setFeedback({ type: "success", text: "Certificate added." });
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
      await api.deleteCertificate(deleteTarget.id);
      setCertificates((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      setDeleteTarget(null);
      setFeedback({ type: "success", text: "Certificate deleted." });
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setDeleting(false);
    }
  }

  if (loading) return <div className="admin-loading">Loading certificates...</div>;

  return (
    <div className="admin-section">
      <div className="admin-section-head">
        <div>
          <h2>Certificates Management</h2>
          <p>Upload certificate images and manage verified credentials.</p>
        </div>
        <button type="button" className="button button-primary" onClick={openCreate}>
          <Plus size={16} /> Add Certificate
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
            <h3>{editingId ? "Edit Certificate" : "New Certificate"}</h3>
            <button type="button" className="icon-btn" onClick={() => setShowForm(false)}>
              <X size={18} />
            </button>
          </div>

          <div className="form-row-2">
            <label className="field-group">
              <span>Certificate Title *</span>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </label>
            <label className="field-group">
              <span>Issuing Organization *</span>
              <input
                type="text"
                value={form.issuer}
                onChange={(e) => setForm({ ...form, issuer: e.target.value })}
                required
              />
            </label>
          </div>

          <div className="form-row-2">
            <label className="field-group">
              <span>Issue Date</span>
              <input
                type="text"
                placeholder="e.g. March 2025"
                value={form.issue_date}
                onChange={(e) => setForm({ ...form, issue_date: e.target.value })}
              />
            </label>
            <label className="field-group">
              <span>Credential URL</span>
              <input
                type="url"
                placeholder="https://..."
                value={form.credential_url}
                onChange={(e) => setForm({ ...form, credential_url: e.target.value })}
              />
            </label>
          </div>

          <div className="upload-inline-row">
            <label className="btn-admin-secondary file-trigger">
              <Upload size={15} />
              {uploadingImg ? "Uploading..." : "Upload Certificate Image"}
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
                <img src={form.image_url} alt="Certificate preview" className="inline-thumb" />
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
              {saving ? "Saving..." : editingId ? "Update Certificate" : "Add Certificate"}
            </button>
          </div>
        </form>
      )}

      <div className="admin-list">
        {certificates.length === 0 ? (
          <div className="admin-panel-card">
            No certificates uploaded yet. Click Add Certificate to upload one.
          </div>
        ) : (
          certificates.map((cert) => (
            <div className="admin-list-item" key={cert.id}>
              <div className="admin-item-main">
                {cert.image_url && (
                  <img src={cert.image_url} alt={cert.title} className="admin-item-thumb" />
                )}
                <div>
                  <div className="admin-item-badges">
                    <span className="badge-pill">{cert.issuer}</span>
                    {cert.issue_date && <span className="badge-pill">{cert.issue_date}</span>}
                  </div>
                  <h4>{cert.title}</h4>
                  <p>{cert.credential_url || "No verification link added"}</p>
                </div>
              </div>
              <div className="admin-item-actions">
                <button type="button" className="btn-admin-secondary" onClick={() => openEdit(cert)}>
                  <Edit3 size={14} /> Edit
                </button>
                <button
                  type="button"
                  className="btn-admin-danger-outline"
                  onClick={() => setDeleteTarget(cert)}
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
        title="Delete certificate?"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
