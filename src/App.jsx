import { useEffect, useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import Sidebar from "./components/Sidebar.jsx";
import Topbar from "./components/Topbar.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import ModulePage from "./pages/ModulePage.jsx";
import Login from "./pages/Login.jsx";
import Patients from "./pages/Patients.jsx";
import Reports from "./pages/Reports.jsx";
import { getDashboard } from "./api.js";
import bundled from "./data/hms.json";

export default function App() {
  const [dash, setDash] = useState(bundled.dashboard);
  const [query, setQuery] = useState("");
  const { pathname } = useLocation();
  const [authenticated, setAuthenticated] = useState(
    () => localStorage.getItem("uelcare.authenticated") === "true"
  );
  useEffect(() => { getDashboard().then(setDash); }, []);
  useEffect(() => setQuery(""), [pathname]);

  if (pathname === "/login") {
    return <Login onLogin={() => setAuthenticated(true)} />;
  }

  if (!authenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="app">
      <Sidebar user={dash.user} />
      <main className="main">
        <Routes>
          <Route path="/" element={<Page title="Dashboard" sub={`Hospital overview · ${dash.date}`} dash={dash}><Dashboard dash={dash} /></Page>} />
          <Route path="/patients/:mode?" element={<Patients user={dash.user} />} />
          <Route path="/reports-analytics/:mode?" element={<Reports user={dash.user} />} />
          <Route path="/:key" element={<ModulePage dash={dash} query={query} onQuery={setQuery} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

function Page({ title, sub, dash, children }) {
  return (<><Topbar title={title} sub={sub} user={dash.user} />{children}</>);
}
