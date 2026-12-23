import { useNavigate } from "react-router-dom";
import { Button, Badge, Card, CardHeader, KpiCard, Avatar } from "../components/ui.jsx";
import { Icon } from "../components/icons.jsx";

const W = 704, H = 200, X0 = 8, STEP = 62.5;
const yOf = (v) => (600 - v) / 1.6;
const pts = (arr) => arr.map((v, i) => `${X0 + i * STEP},${yOf(v)}`).join(" ");

function AdmissionsChart({ admissions, discharges }) {
  const last = { x: X0 + 11 * STEP, y: yOf(admissions[11]) };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label="Admissions vs discharges">
      {[16, 58, 100, 142, 184].map((y) => <line key={y} x1="0" x2={W} y1={y} y2={y} stroke="#e3eaef" />)}
      <polygon points={`${pts(admissions)} ${last.x},${H} ${X0},${H}`} fill="#12b8a6" fillOpacity="0.1" />
      <polyline points={pts(discharges)} fill="none" stroke="#0b2638" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      <polyline points={pts(admissions)} fill="none" stroke="#12b8a6" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={last.x} cy={last.y} r="5" fill="#fff" stroke="#12b8a6" strokeWidth="2.5" />
    </svg>
  );
}

function Donut({ beds }) {
  const R = 74, C = 2 * Math.PI * R, T = beds.occupied + beds.available + beds.reserved;
  // clockwise from 12 o'clock: reserved, occupied, available
  const segs = [["reserved", "#f59e0b"], ["occupied", "#0b2638"], ["available", "#12b8a6"]];
  let off = 0;
  return (
    <div className="donut">
      <svg width="168" height="168" viewBox="0 0 168 168">
        <g transform="rotate(-90 84 84)">
          {segs.map(([k, c]) => {
            const len = (beds[k] / T) * C; const el = (
              <circle key={k} cx="84" cy="84" r={R} fill="none" stroke={c} strokeWidth="20"
                strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-off} />); off += len; return el;
          })}
        </g>
      </svg>
      <div className="donut-center">
        <p className="donut-pct">{Math.round((beds.occupied / beds.total) * 100)}%</p>
        <p className="donut-lbl">Occupied</p>
      </div>
    </div>
  );
}

const Row = ({ label, value, strong }) => (
  <div className="info-row"><span className={strong ? "t-text" : "t-muted"}>{label}</span><span className="spacer" /><b>{value}</b></div>
);

export default function Dashboard({ dash }) {
  const nav = useNavigate();
  const { beds, emergency: em } = dash;
  return (
    <div className="content">
      <div className="actions">
        <div className="stack2">
          <p className="greet">Good morning, {dash.user.first}</p>
          <p className="card-sub s13">Sample dashboard. Open Patients or Reports to see the coursework database.</p>
        </div>
        <div className="spacer" />
        <Button variant="outline" onClick={() => nav("/reports-analytics")}>Department reports</Button>
        <Button variant="accent" onClick={() => nav("/patients/add")}>+ New admission</Button>
      </div>

      <div className="kpis">{dash.kpis.map((k) => <KpiCard key={k.label} {...k} />)}</div>

      <div className="row row-top">
        <Card className="grow gap20">
          <CardHeader title="Patient admission statistics" sub="Admissions vs discharges · last 12 months"
            right={<div className="legend">
              <span><i style={{ background: "#12b8a6" }} />Admissions</span>
              <span><i style={{ background: "#0b2638" }} />Discharges</span></div>} />
          <AdmissionsChart admissions={dash.admissions} discharges={dash.discharges} />
          <div className="months">{dash.months.map((m) => <span key={m}>{m}</span>)}</div>
        </Card>
        <Card className="side gap20 stretch">
          <CardHeader title="Bed occupancy" sub={`${beds.total} beds across ${beds.wards} wards`} />
          <div className="center"><Donut beds={beds} /></div>
          {[["Occupied", beds.occupied, "#0b2638"], ["Available", beds.available, "#12b8a6"], ["Reserved", beds.reserved, "#f59e0b"]].map(([l, v, c]) => (
            <div className="legend-row" key={l}><i style={{ background: c }} /><span>{l}</span><span className="spacer" /><b>{v}</b></div>
          ))}
        </Card>
      </div>

      <div className="row row-top">
        <Card className="grow gap20">
          <CardHeader title="Department performance" sub="Performance score · outcomes, throughput and satisfaction" />
          {dash.departments.map(([name, pct, pts], i) => (
            <div className="dept" key={name}>
              <span className="dept-name">{name}</span>
              <div className="bar"><div style={{ width: `${pct * 3.8}px`, background: i < 3 ? "var(--teal)" : "var(--info)" }} /></div>
              <b>{pct}%</b><span className="spacer" /><span className="t-muted s12">{pts} pts</span>
            </div>
          ))}
        </Card>
        <Card className="side gap20 stretch">
          <CardHeader title="Emergency overview" sub="A&E · live" right={<Badge tone="danger">● Live</Badge>} />
          <div className="triage">
            <div className="tri danger"><b>{em.critical}</b><span>Critical</span></div>
            <div className="tri warning"><b>{em.urgent}</b><span>Urgent</span></div>
            <div className="tri success"><b>{em.stable}</b><span>Stable</span></div>
          </div>
          <div className="stack8 w100">
            <div className="info-row"><span className="t-text">A&E capacity</span><span className="spacer" /><b>{em.capacity}%</b></div>
            <div className="bar full"><div style={{ width: `${em.capacity}%`, background: "var(--warning)" }} /></div>
          </div>
          <Row label="Avg. triage time" value={em.triage} />
          <Row label="Ambulances en route" value={em.ambulances} />
          <Row label="Admitted from A&E today" value={em.admitted} />
        </Card>
      </div>

      <div className="row row-top">
        <Card className="grow gap20">
          <CardHeader title="Sample patient registrations" link="Open live patient directory" onLink={() => nav("/patients")} />
          <div className="table">
            <div className="thead"><span className="c100">PATIENT ID</span><span className="c190">PATIENT</span><span className="c130">DEPARTMENT</span><span className="c80">ADMITTED</span><span>STATUS</span></div>
            {dash.registrations.map(([id, name, dept, date, status, tone]) => (
              <div className="trow" key={id}>
                <span className="c100 t-muted m">{id}</span>
                <span className="c190 person"><Avatar name={name} /><b>{name}</b></span>
                <span className="c130">{dept}</span>
                <span className="c80 t-muted">{date}</span>
                <Badge tone={tone}>{status}</Badge>
              </div>
            ))}
          </div>
        </Card>
        <Card className="side gap20 stretch">
          <CardHeader title="Upcoming appointments" sub="Today" link="Calendar" onLink={() => nav("/appointments")} />
          {dash.appointments.map(([t, name, doc]) => (
            <div className="appt" key={name}>
              <span className="appt-time">{t}</span>
              <div className="stack1"><p className="appt-name">{name}</p><p className="card-sub">{doc}</p></div>
            </div>
          ))}
        </Card>
      </div>

      <div className="stack16">
        <CardHeader title="Notifications & alerts" sub="Needs attention" link="View all notifications" onLink={() => nav("/notifications")} />
        <div className="alerts">
          {dash.alerts.map((a) => (
            <Card key={a.title} className="alert">
              <div className="icon-box lg" style={{ background: `var(--${a.bg})` }}>
                <Icon name={a.icon} size={20} color={a.icon === "alert" ? "var(--danger)" : a.icon === "clock" ? "var(--warning)" : "var(--info)"} />
              </div>
              <div className="stack3">
                <p className="alert-title">{a.title}</p>
                <p className="card-sub alert-text">{a.text}</p>
                <p className="alert-time">{a.time}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
