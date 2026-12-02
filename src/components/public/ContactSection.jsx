import { useRef, useState } from "react";
import {
  CheckCircle2,
  AlertCircle,
  Github,
  Linkedin,
  LoaderCircle,
  Mail,
  MessageCircle,
  Send,
} from "lucide-react";
import { api } from "../../services/api.js";

function buildWhatsAppHref(whatsapp) {
  if (!whatsapp) return "";
  const cleaned = whatsapp.replace(/[^\d+]/g, "");
  if (whatsapp.startsWith("http")) return whatsapp;
  const digits = cleaned.replace(/^\+/, "");
  return digits ? `https://wa.me/${digits}` : "";
}

export default function ContactSection({ profile }) {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "", website: "" });
  const [status, setStatus] = useState({ type: "idle", text: "" });
  const [submitting, setSubmitting] = useState(false);
  const submissionLock = useRef(false);

  const whatsappHref = buildWhatsAppHref(profile?.whatsapp);

  async function handleSubmit(e) {
    e.preventDefault();
    if (submissionLock.current) return;
    setStatus({ type: "idle", text: "" });

    if (form.name.trim().length < 2 || form.name.trim().length > 100) {
      setStatus({ type: "error", text: "Please enter your full name." });
      return;
    }
    if (form.email.trim().length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setStatus({ type: "error", text: "Please enter a valid email address." });
      return;
    }
    if (form.subject.trim().length > 160) {
      setStatus({ type: "error", text: "Subject must be 160 characters or fewer." });
      return;
    }
    if (form.message.trim().length < 10 || form.message.trim().length > 5000) {
      setStatus({ type: "error", text: "Message should be between 10 and 5000 characters long." });
      return;
    }

    submissionLock.current = true;
    setSubmitting(true);
    try {
      console.info("[contact] Submitting contact form.");
      const res = await api.sendContactMessage(form);
      if (res?.ok !== true || typeof res.message !== "string" || !res.message.trim()) {
        throw new Error("The server did not confirm email delivery. Please try again later.");
      }

      console.info("[contact] Server confirmed email delivery.");
      setStatus({
        type: "success",
        text: [res.message, res.warning].filter(Boolean).join(" "),
      });
      setForm({ name: "", email: "", subject: "", message: "", website: "" });
    } catch (err) {
      console.error("[contact] Submission failed.", {
        status: Number.isInteger(err?.status) ? err.status : "network-or-response",
        code: typeof err?.code === "string" ? err.code : "UNSPECIFIED",
      });
      setStatus({
        type: "error",
        text: err.message || "Failed to send message. Please try again.",
      });
    } finally {
      submissionLock.current = false;
      setSubmitting(false);
    }
  }

  return (
    <section className="contact-section" id="contact">
      <div className="section-wrap contact-grid">
        <div className="contact-info">
          <p className="eyebrow">CONTACT</p>
          <h2>
            Let&apos;s build something
            <br />
            <span>meaningful.</span>
          </h2>
          <p className="contact-copy">
            Available for full-stack roles, software engineering projects, and technical
            collaborations. Reach out directly or send a message using the form.
          </p>

          <div className="contact-channels">
            {profile?.email && (
              <a className="channel-card" href={`mailto:${profile.email}`}>
                <Mail size={18} />
                <div>
                  <small>Email</small>
                  <span>{profile.email}</span>
                </div>
              </a>
            )}

            {whatsappHref && (
              <a className="channel-card" href={whatsappHref} target="_blank" rel="noreferrer">
                <MessageCircle size={18} />
                <div>
                  <small>WhatsApp</small>
                  <span>{profile.whatsapp}</span>
                </div>
              </a>
            )}

            {profile?.github_url && (
              <a className="channel-card" href={profile.github_url} target="_blank" rel="noreferrer">
                <Github size={18} />
                <div>
                  <small>GitHub</small>
                  <span>View repositories</span>
                </div>
              </a>
            )}

            {profile?.linkedin_url && (
              <a className="channel-card" href={profile.linkedin_url} target="_blank" rel="noreferrer">
                <Linkedin size={18} />
                <div>
                  <small>LinkedIn</small>
                  <span>Connect professionally</span>
                </div>
              </a>
            )}
          </div>
        </div>

        <form className="contact-form-card" onSubmit={handleSubmit} noValidate>
          <h3>Send a message</h3>

          <div className="contact-honeypot" aria-hidden="true">
            <label htmlFor="contact-website">Leave this field empty</label>
            <input
              id="contact-website"
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
            />
          </div>

          <div className="form-row-2">
            <label className="field-group">
              <span>Your Name *</span>
              <input
                type="text"
                name="name"
                placeholder="John Doe"
                maxLength={100}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </label>

            <label className="field-group">
              <span>Email Address *</span>
              <input
                type="email"
                name="email"
                placeholder="john@company.com"
                maxLength={254}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </label>
          </div>

          <label className="field-group">
            <span>Subject</span>
            <input
              type="text"
              name="subject"
              placeholder="Project inquiry or job opportunity"
              maxLength={160}
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
            />
          </label>

          <label className="field-group">
            <span>Message *</span>
            <textarea
              name="message"
              rows={5}
              placeholder="Tell me about your project, role, or timeline..."
              maxLength={5000}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              required
            />
          </label>

          {status.type === "success" && (
            <div className="alert alert-success" role="status">
              <CheckCircle2 size={17} />
              <span>{status.text}</span>
            </div>
          )}

          {status.type === "error" && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={17} />
              <span>{status.text}</span>
            </div>
          )}

          <button
            type="submit"
            className="button button-primary form-submit-btn"
            disabled={submitting}
            aria-busy={submitting}
          >
            {submitting ? "Sending..." : "Send Message"}
            {submitting ? (
              <LoaderCircle size={15} className="contact-submit-spinner" aria-hidden="true" />
            ) : (
              <Send size={15} />
            )}
          </button>
        </form>
      </div>
    </section>
  );
}
