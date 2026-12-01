import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, MailOpen, Save, Trash2 } from "lucide-react";
import { api } from "../../services/api.js";
import ConfirmModal from "./ConfirmModal.jsx";

export default function ContactManager() {
  const [contactForm, setContactForm] = useState({
    email: "",
    whatsapp: "",
    github_url: "",
    linkedin_url: "",
  });
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  useEffect(() => {
    async function load() {
      try {
        const [portfolioRes, msgRes] = await Promise.all([api.getPortfolio(), api.getMessages()]);
        if (portfolioRes.profile) {
          setContactForm({
            email: portfolioRes.profile.email || "",
            whatsapp: portfolioRes.profile.whatsapp || "",
            github_url: portfolioRes.profile.github_url || "",
            linkedin_url: portfolioRes.profile.linkedin_url || "",
          });
        }
        setMessages(msgRes.messages || []);
      } catch (err) {
        setFeedback({ type: "error", text: err.message });
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleSaveChannels(e) {
    e.preventDefault();
    setFeedback({ type: "", text: "" });
    setSaving(true);
    try {
      await api.updateProfile(contactForm);
      setFeedback({ type: "success", text: "Contact channels updated successfully." });
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  }

  async function toggleRead(msg) {
    try {
      const res = await api.markMessageRead(msg.id, !msg.is_read);
      setMessages((prev) => prev.map((m) => (m.id === msg.id ? res.message : m)));
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteMessage(deleteTarget.id);
      setMessages((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setDeleting(false);
    }
  }

  if (loading) return <div className="admin-loading">Loading contact settings...</div>;

  return (
    <div className="admin-section">
      <div className="admin-section-head">
        <div>
          <h2>Contact Management</h2>
          <p>Update public contact channels and review messages submitted by visitors.</p>
        </div>
      </div>

      <form className="admin-panel-card admin-form" onSubmit={handleSaveChannels}>
        <h3>Public Contact Channels</h3>

        <div className="form-row-2">
          <label className="field-group">
            <span>Public Email</span>
            <input
              type="email"
              placeholder="nahom@example.com"
              value={contactForm.email}
              onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
            />
          </label>
          <label className="field-group">
            <span>WhatsApp Number or Link</span>
            <input
              type="text"
              placeholder="+2519..."
              value={contactForm.whatsapp}
              onChange={(e) => setContactForm({ ...contactForm, whatsapp: e.target.value })}
            />
          </label>
        </div>

        <div className="form-row-2">
          <label className="field-group">
            <span>GitHub Profile URL</span>
            <input
              type="url"
              placeholder="https://github.com/nahome122"
              value={contactForm.github_url}
              onChange={(e) => setContactForm({ ...contactForm, github_url: e.target.value })}
            />
          </label>
          <label className="field-group">
            <span>LinkedIn Profile URL</span>
            <input
              type="url"
              placeholder="https://www.linkedin.com/in/..."
              value={contactForm.linkedin_url}
              onChange={(e) => setContactForm({ ...contactForm, linkedin_url: e.target.value })}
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
          <button type="submit" className="button button-primary" disabled={saving}>
            <Save size={15} />
            {saving ? "Saving..." : "Save Contact Settings"}
          </button>
        </div>
      </form>

      <div className="admin-section-head" style={{ marginTop: "28px" }}>
        <div>
          <h3>Inbox Messages ({messages.length})</h3>
          <p>Messages submitted via the public Contact form.</p>
        </div>
      </div>

      <div className="admin-list">
        {messages.length === 0 ? (
          <div className="admin-panel-card">No messages received yet.</div>
        ) : (
          messages.map((msg) => (
            <div className="admin-list-item" key={msg.id}>
              <div className="admin-item-main">
                <div>
                  <div className="admin-item-badges">
                    <span className={msg.is_read ? "badge-pill" : "badge-pill badge-featured"}>
                      {msg.is_read ? "Read" : "Unread"}
                    </span>
                    <span className="badge-pill">{msg.sender_email}</span>
                  </div>
                  <h4>
                    {msg.sender_name}
                    {msg.subject ? ` — ${msg.subject}` : ""}
                  </h4>
                  <p>{msg.message}</p>
                </div>
              </div>
              <div className="admin-item-actions">
                <button
                  type="button"
                  className="btn-admin-secondary"
                  onClick={() => toggleRead(msg)}
                >
                  <MailOpen size={14} /> {msg.is_read ? "Mark Unread" : "Mark Read"}
                </button>
                <button
                  type="button"
                  className="btn-admin-danger-outline"
                  onClick={() => setDeleteTarget(msg)}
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
        title="Delete message?"
        message={`Delete message from "${deleteTarget?.sender_name}"?`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
