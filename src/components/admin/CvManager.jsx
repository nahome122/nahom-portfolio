import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Download, FileText, Trash2, Upload } from "lucide-react";
import { api } from "../../services/api.js";
import ConfirmModal from "./ConfirmModal.jsx";

export default function CvManager() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  async function loadProfile() {
    setLoading(true);
    try {
      const res = await api.getPortfolio();
      setProfile(res.profile);
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProfile();
  }, []);

  async function handleFileSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedback({ type: "", text: "" });
    setUploading(true);
    try {
      const res = await api.uploadCv(file);
      setProfile(res.profile);
      setFeedback({
        type: "success",
        text: "CV uploaded and public download link updated.",
      });
    } catch (err) {
      setFeedback({ type: "error", text: err.message || "CV upload failed." });
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleDeleteCv() {
    setDeleting(true);
    setFeedback({ type: "", text: "" });
    try {
      const res = await api.deleteCv();
      setProfile(res.profile);
      setConfirmDelete(false);
      setFeedback({ type: "success", text: "CV deleted successfully." });
    } catch (err) {
      setFeedback({ type: "error", text: err.message || "Failed to delete CV." });
    } finally {
      setDeleting(false);
    }
  }

  if (loading) return <div className="admin-loading">Loading CV settings...</div>;

  const hasCv = Boolean(profile?.cv_url);

  return (
    <div className="admin-section">
      <div className="admin-section-head">
        <div>
          <h2>CV / Resume Management</h2>
          <p>Upload, replace, or remove the CV linked to the public Download CV buttons.</p>
        </div>
      </div>

      <div className="admin-panel-card">
        <div className="cv-status-box">
          <div className="cv-icon-wrap">
            <FileText size={24} />
          </div>
          <div className="cv-details">
            <h3>{hasCv ? profile.cv_filename || "Active Resume" : "No CV Uploaded"}</h3>
            <p>
              {hasCv
                ? `Last updated: ${
                    profile.cv_updated_at
                      ? new Date(profile.cv_updated_at).toLocaleString()
                      : "Recently"
                  }`
                : "Upload a PDF, DOC, or DOCX file (max 10MB)."}
            </p>
          </div>
        </div>

        <div className="btn-row">
          <label className="button button-primary file-trigger">
            <Upload size={16} />
            {uploading ? "Uploading..." : hasCv ? "Replace CV" : "Upload New CV"}
            <input
              type="file"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={handleFileSelect}
              disabled={uploading}
              hidden
            />
          </label>

          {hasCv && (
            <>
              <a
                className="btn-admin-secondary"
                href={api.getCvDownloadUrl()}
                target="_blank"
                rel="noreferrer"
              >
                <Download size={15} /> Test Public Download
              </a>
              <button
                type="button"
                className="btn-admin-danger"
                onClick={() => setConfirmDelete(true)}
              >
                <Trash2 size={15} /> Delete CV
              </button>
            </>
          )}
        </div>

        {feedback.text && (
          <div
            className={`alert ${feedback.type === "error" ? "alert-error" : "alert-success"}`}
            style={{ marginTop: "20px" }}
          >
            {feedback.type === "error" ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
            <span>{feedback.text}</span>
          </div>
        )}
      </div>

      <ConfirmModal
        open={confirmDelete}
        title="Delete CV?"
        message="This will remove your uploaded CV file and disable the public Download CV link until you upload a new one."
        busy={deleting}
        onConfirm={handleDeleteCv}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
}
