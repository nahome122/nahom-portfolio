import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, ArrowLeft, Lock, LogIn } from "lucide-react";
import { api } from "../../services/api.js";
import ThemeToggle from "../ThemeToggle.jsx";

export default function AdminLogin({ onSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter both email and password.");
      return;
    }

    setLoading(true);
    try {
      const res = await api.login(email.trim(), password);
      onSuccess(res.admin);
    } catch (err) {
      setError(err.message || "Invalid credentials.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-login-shell">
      <div className="admin-login-card">
        <div className="login-top-row">
          <Link to="/" className="back-home-link">
            <ArrowLeft size={15} /> Back to Portfolio
          </Link>
          <ThemeToggle />
        </div>

        <div className="login-header">
          <div className="login-badge">
            <Lock size={18} />
          </div>
          <h1>Admin Sign In</h1>
          <p>Sign in to manage projects, experience, skills, certificates, CV, and profile details.</p>
        </div>

        <form onSubmit={handleSubmit} className="admin-form" noValidate>
          <label className="field-group">
            <span>Admin Email</span>
            <input
              type="email"
              autoComplete="email"
              placeholder="admin@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label className="field-group">
            <span>Password</span>
            <input
              type="password"
              autoComplete="current-password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>

          {error && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <button type="submit" className="button button-primary form-submit-btn" disabled={loading}>
            <LogIn size={16} />
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
