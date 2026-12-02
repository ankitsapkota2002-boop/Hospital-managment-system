import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import Topbar from "../components/Topbar.jsx";
import { Button, Badge, Card, CardHeader, KpiCard, Avatar } from "../components/ui.jsx";
import { getModule, addRow } from "../api.js";
import bundled from "../data/hms.json";

const TONES = ["success", "info", "warning", "danger", "neutral"];

export default function ModulePage({ dash, query, onQuery }) {
  const { key } = useParams();
  const [mod, setMod] = useState(bundled.modules[key]);
  const [rows, setRows] = useState(mod?.rows ?? []);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({});

  useEffect(() => {
    getModule(key).then((m) => { setMod(m); setRows(m?.rows ?? []); });
  }, [key]);

  const filtered = useMemo(() => {
    const q = (query || "").toLowerCase();
    return rows.filter((r) => !q || JSON.stringify(r).toLowerCase().includes(q));
  }, [rows, query]);

  if (!mod) return <><Topbar title="Not found" sub="" user={dash.user} /><div className="content"><p>Page not found.</p></div></>;

  const submit = (e) => {
    e.preventDefault();
    const row = {};
    mod.columns.forEach((c) => {
      const v = (form[c.key] || "").trim();
      row[c.key] = c.type === "badge" ? { t: v || "New", tone: form[c.key + "_tone"] || "info" } : v;
    });
    setRows([row, ...rows]); addRow(key, row);
    setForm({}); setOpen(false);
  };

  const accent = mod.action.startsWith("+");
  return (
    <>
      <Topbar title={mod.title} sub={mod.subtitle} user={dash.user} query={query} onQuery={onQuery} />
      <div className="content">
        <div className="actions">
          <div className="stack2">
            <p className="greet">{mod.title}</p>
            <p className="card-sub s13">{mod.subtitle}</p>
          </div>
          <div className="spacer" />
          <Button variant={accent ? "accent" : "outline"} onClick={() => accent && setOpen(true)}>{mod.action}</Button>
        </div>
        <div className="kpis kpis-4">{mod.kpis.map((k) => <KpiCard key={k.label} {...k} />)}</div>
        <Card className="gap20">
          <CardHeader title={`All ${mod.title.toLowerCase()}`} sub={`${filtered.length} record${filtered.length === 1 ? "" : "s"}`} />
          <div className="table">
            <div className="thead">{mod.columns.map((c) => <span key={c.key} className="cflex">{c.label.toUpperCase()}</span>)}</div>
            {filtered.map((r, i) => (
              <div className="trow" key={i}>
                {mod.columns.map((c) => (
                  <span key={c.key} className={`cflex ${c.type === "person" ? "person" : ""} ${c.type === "id" ? "t-muted m" : ""}`}>
                    {c.type === "person" ? <><Avatar name={r[c.key]} /><b>{r[c.key]}</b></>
                      : c.type === "badge" ? <Badge tone={r[c.key].tone}>{r[c.key].t}</Badge> : r[c.key]}
                  </span>
                ))}
              </div>
            ))}
            {!filtered.length && <p className="empty">No records match your search.</p>}
          </div>
        </Card>
      </div>
      {open && (
        <div className="overlay" onClick={() => setOpen(false)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
            <p className="card-title">{mod.action.replace("+ ", "")}</p>
            {mod.columns.map((c) => (
              <label key={c.key} className="field"><span>{c.label}</span>
                <input value={form[c.key] || ""} onChange={(e) => setForm({ ...form, [c.key]: e.target.value })} required={c.type !== "badge"} />
                {c.type === "badge" && (
                  <select value={form[c.key + "_tone"] || "info"} onChange={(e) => setForm({ ...form, [c.key + "_tone"]: e.target.value })}>
                    {TONES.map((t) => <option key={t}>{t}</option>)}
                  </select>)}
              </label>
            ))}
            <div className="modal-actions"><Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit" variant="accent">Save</Button></div>
          </form>
        </div>
      )}
    </>
  );
}
