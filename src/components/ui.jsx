import { Icon } from "./icons.jsx";

export const initials = (name) =>
  name.replace(/^Dr\.\s*/, "").split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

export const Button = ({ variant = "outline", children, ...p }) => (
  <button className={`btn btn-${variant}`} {...p}>{children}</button>
);

export const Badge = ({ tone = "neutral", children }) => (
  <span className={`badge badge-${tone}`}>{children}</span>
);

export const Card = ({ className = "", children }) => (
  <div className={`card ${className}`}>{children}</div>
);

export const CardHeader = ({ title, sub, link, onLink, right }) => (
  <div className="card-header">
    <div className="stack2">
      <p className="card-title">{title}</p>
      {sub && <p className="card-sub">{sub}</p>}
    </div>
    <div className="spacer" />
    {right}
    {link && <button className="link" onClick={onLink}>{link}</button>}
  </div>
);

export const Avatar = ({ name, size = 32 }) => (
  <div className="avatar-soft" style={{ width: size, height: size, borderRadius: size / 2, fontSize: size * 0.36 }}>
    {initials(name)}
  </div>
);

export const KpiCard = ({ label, value, delta, tone, icon, bg }) => (
  <Card className="kpi">
    <div className="icon-box" style={{ background: `var(--${bg})` }}>
      <Icon name={icon} size={18} color="var(--text)" />
    </div>
    <div className="kpi-text">
      <p className="kpi-label">{label}</p>
      <p className="kpi-value">{value}</p>
      {delta && <p className="kpi-delta" style={{ color: `var(--${tone})` }}>{delta}</p>}
    </div>
  </Card>
);
