import { useState } from "react";
import { Award, ExternalLink, X } from "lucide-react";

export default function CertificatesSection({ certificates }) {
  const [previewCert, setPreviewCert] = useState(null);

  return (
    <section className="section-wrap section-block" id="certificates">
      <div className="section-title-row">
        <div>
          <p className="eyebrow">CERTIFICATIONS</p>
          <h2>
            Certificates<span>.</span>
          </h2>
        </div>
        <p className="section-side-note">
          Verified credentials, technical courses, and professional certifications.
        </p>
      </div>

      {certificates.length === 0 ? (
        <div className="empty-section-card">
          <Award size={20} />
          <div>
            <h3>Certificates &amp; Credentials</h3>
            <p>
              Certificates uploaded through the Admin Panel will be displayed here with issuer
              details and verification links.
            </p>
          </div>
        </div>
      ) : (
        <div className="certificates-grid">
          {certificates.map((cert) => (
            <article className="certificate-card" key={cert.id}>
              {cert.image_url ? (
                <button
                  type="button"
                  className="certificate-image-btn"
                  onClick={() => setPreviewCert(cert)}
                  aria-label={`Preview ${cert.title}`}
                >
                  <img src={cert.image_url} alt={cert.title} loading="lazy" />
                </button>
              ) : (
                <div className="certificate-fallback">
                  <Award size={28} />
                </div>
              )}

              <div className="certificate-body">
                <div className="certificate-meta">
                  <span>{cert.issuer}</span>
                  {cert.issue_date && <time>{cert.issue_date}</time>}
                </div>
                <h3>{cert.title}</h3>
                {cert.credential_url && (
                  <a
                    className="credential-link"
                    href={cert.credential_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Verify Credential <ExternalLink size={14} />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {previewCert && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={previewCert.title}
          onClick={() => setPreviewCert(null)}
        >
          <div className="cert-lightbox" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close-btn"
              onClick={() => setPreviewCert(null)}
              aria-label="Close preview"
            >
              <X size={20} />
            </button>
            <img src={previewCert.image_url} alt={previewCert.title} />
            <div className="cert-lightbox-caption">
              <strong>{previewCert.title}</strong>
              <span>
                {previewCert.issuer}
                {previewCert.issue_date ? ` · ${previewCert.issue_date}` : ""}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
