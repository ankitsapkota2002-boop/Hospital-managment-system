import { Icon } from "./icons.jsx";

export default function Topbar({ title, sub, user, query, onQuery }) {
  return (
    <header className="topbar">
      <div className="stack2">
        <p className="top-title">{title}</p>
        <p className="top-sub">{sub}</p>
      </div>
      <div className="spacer" />
      {onQuery && <label className="search">
        <Icon name="search" size={18} color="var(--muted)" />
        <input placeholder="Search patients, doctors, records…" value={query ?? ""} onChange={(e) => onQuery(e.target.value)} />
      </label>}
      <button className="bell" aria-label="Notifications">
        <Icon name="bell" size={20} color="var(--text)" />
        <span className="bell-dot" />
      </button>
      <div className="top-avatar">{user.initials}</div>
    </header>
  );
}
