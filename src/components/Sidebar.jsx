import { NavLink } from "react-router-dom";
import { Icon } from "./icons.jsx";

export const NAV = [
  { path: "/", label: "Dashboard", icon: "dashboard" },
  { path: "/patients", label: "Patients", icon: "users" },
  { path: "/doctors", label: "Doctors", icon: "doctor" },
  { path: "/appointments", label: "Appointments", icon: "calendar" },
  { path: "/staff", label: "Staff", icon: "staff" },
  { path: "/beds-wards", label: "Beds & Wards", icon: "bed" },
  { path: "/pharmacy", label: "Pharmacy", icon: "pill" },
  { path: "/laboratory", label: "Laboratory", icon: "flask" },
  { path: "/billing-payments", label: "Billing & Payments", icon: "card" },
  { path: "/emergency", label: "Emergency", icon: "alert", badge: "3", badgeClass: "danger" },
  { path: "/reports-analytics", label: "Reports & Analytics", icon: "chart" },
  { path: "/notifications", label: "Notifications", icon: "bell", badge: "8", badgeClass: "navy2" },
  { path: "/roles-permissions", label: "Roles & Permissions", icon: "shield" },
  { path: "/settings", label: "Settings", icon: "settings" },
];

export default function Sidebar({ user }) {
  return (
    <aside className="sidebar">
      <div className="logo">
        <div className="logo-mark"><Icon name="plus" size={22} color="#fff" strokeWidth={2.5} /></div>
        <div>
          <p className="logo-name">UELCARE</p>
          <p className="logo-tag">Healthcare, Connected.</p>
        </div>
      </div>
      {NAV.map((n) => (
        <NavLink key={n.path} to={n.path} end={n.path === "/"} className={({ isActive }) => `nav ${isActive ? "active" : ""}`}>
          <Icon name={n.icon} size={20} />
          <span>{n.label}</span>
          {n.badge && (<><span className="spacer" /><span className={`nav-badge ${n.badgeClass}`}>{n.badge}</span></>)}
        </NavLink>
      ))}
      <div className="spacer-v" />
      <div className="side-user">
        <div className="side-avatar">{user.initials}</div>
        <div>
          <p className="side-name">{user.name}</p>
          <p className="side-role">{user.role}</p>
        </div>
      </div>
    </aside>
  );
}
