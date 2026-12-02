import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login({ onLogin }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const submit = (event) => {
    event.preventDefault();
    localStorage.setItem("uelcare.authenticated", "true");
    onLogin();
    navigate("/", { replace: true });
  };

  return (
    <main className="login-page">
      <section className="login-story" aria-label="UELCARE introduction">
        <div className="login-grid" />
        <div className="login-brand">
          <div className="login-brand-mark">
            <span />
          </div>
          <div>
            <p className="login-brand-name">UELCARE</p>
            <p className="login-brand-tag">Healthcare, Connected.</p>
          </div>
        </div>

        <div className="login-hero">
          <p className="login-kicker">Healthcare · Connected</p>
          <h1>Better connected.<br />Better care.</h1>
          <p className="login-intro">
            Your patients, people and daily healthcare operations, all in one secure place.
          </p>

          <div className="login-feature-line" />
          <div className="login-features">
            <div className="login-feature">
              <span className="login-feature-number">01</span>
              <div>
                <p>Secure, safe, in one place</p>
                <span>Protected access across every clinical and operational system.</span>
              </div>
            </div>
            <div className="login-feature">
              <span className="login-feature-number">02</span>
              <div>
                <p>A more connected team</p>
                <span>Keep every department working from the same live picture.</span>
              </div>
            </div>
            <div className="login-feature">
              <span className="login-feature-number">03</span>
              <div>
                <p>Built around your workflow</p>
                <span>Access patient care, resources and reporting without disruption.</span>
              </div>
            </div>
            <div className="login-feature">
              <span className="login-feature-number">04</span>
              <div>
                <p>Real-time care, real impact</p>
                <span>Make informed decisions with clear, actionable insights.</span>
              </div>
            </div>
          </div>
        </div>

        <p className="login-copyright">© 2026 UELCARE · Healthcare Management System</p>
      </section>

      <section className="login-panel">
        <div className="login-panel-top">
          <span>Switch to Mobile</span>
          <button type="button" onClick={() => navigate("/")} aria-label="Open UELCARE dashboard">
            Dashboard preview
          </button>
          <span className="login-status">2 active sessions</span>
        </div>

        <form className="login-form" onSubmit={submit}>
          <p className="login-eyebrow">USER PORTAL</p>
          <h2>Welcome back</h2>
          <p className="login-form-subtitle">Sign in to access UELCARE</p>

          <label className="login-field">
            <span>Email address</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@uelcare.co.uk"
              required
              autoComplete="email"
            />
          </label>

          <label className="login-field">
            <span>Password</span>
            <div className="login-password">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </label>

          <div className="login-options">
            <label>
              <input type="checkbox" defaultChecked />
              <span>Remember me</span>
            </label>
            <button type="button">Forgot password?</button>
          </div>

          <button className="login-submit" type="submit">Sign in</button>

          <div className="login-divider"><span>or continue with</span></div>

          <button className="login-sso" type="button">
            <span className="login-sso-mark">NHS</span>
            NHS / SSO account
          </button>

          <p className="login-help">
            Need help?<br />
            <a href="mailto:support@uelcare.co.uk">Contact support</a>
          </p>
        </form>

        <footer className="login-footer">
          <span>© 2026 UELCARE</span>
          <a href="#privacy">Privacy Policy</a>
          <a href="#terms">Terms of use</a>
        </footer>
      </section>
    </main>
  );
}
