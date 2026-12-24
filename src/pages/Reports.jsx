import { useEffect, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import Topbar from "../components/Topbar.jsx";
import { Button, Card, CardHeader } from "../components/ui.jsx";
import { Feedback, Field, PatientTable, SectionLinks, useRequest } from "../components/CourseworkUi.jsx";
import { getAllDepartmentReports, getDepartmentReport, getDepartments, getLongStays, getTreatmentCost } from "../patient-api.js";
import { formatDays, formatMoney } from "../patient-fields.js";

const links = [
  ["/reports-analytics", "All departments"],
  ["/reports-analytics/department", "One department"],
  ["/reports-analytics/long-stays", "Long stays"],
  ["/reports-analytics/treatment-cost", "Treatment cost threshold"],
];

export default function Reports({ user }) {
  const { mode = "all" } = useParams();
  if (!["all", "department", "long-stays", "treatment-cost"].includes(mode)) {
    return <Navigate to="/reports-analytics" replace />;
  }

  return <>
    <Topbar title="Reports & Analytics" sub="Reports from PatientData" user={user} />
    <div className="content workflow">
      <SectionLinks label="Department reports" links={links} />
      {mode === "all" ? <AllDepartments /> : <DepartmentQuery key={mode} mode={mode} />}
    </div>
  </>;
}

function DepartmentTable({ records }) {
  if (records.length === 0) return <p className="empty">There are no department records to summarise.</p>;
  return <div className="workflow-table-wrap" tabIndex={0} aria-label="Department statistics">
    <table className="workflow-table">
      <caption className="workflow-sr-only">Department statistics</caption>
      <thead><tr>
        <th scope="col">Department</th><th scope="col">Patients</th>
        <th scope="col">Average stay (days)</th><th scope="col">Total treatment cost</th>
      </tr></thead>
      <tbody>{records.map((row) => <tr key={row.department}>
        <th scope="row">{row.department}</th><td>{row.patientCount}</td>
        <td>{formatDays(row.averageLengthOfStay)}</td><td>{formatMoney(row.totalTreatmentCost)}</td>
      </tr>)}</tbody>
    </table>
  </div>;
}

function AllDepartments() {
  const { run, pending, error, result } = useRequest();
  useEffect(() => { run(getAllDepartmentReports); }, [run]);
  return <Card className="gap20">
    <CardHeader title="All department summaries" sub={result ? `${result.length} departments` : undefined} />
    <Feedback pending={pending} error={error} />
    {error && <div><Button onClick={() => run(getAllDepartmentReports)}>Retry</Button></div>}
    {result && <DepartmentTable records={result} />}
  </Card>;
}

const queries = {
  department: { title: "Department summary", request: getDepartmentReport },
  "long-stays": {
    title: "Patients staying longer than a minimum",
    key: "minimumDays", label: "Minimum days", step: 1, request: getLongStays,
  },
  "treatment-cost": {
    title: "Department average cost above a threshold",
    key: "threshold", label: "Treatment cost threshold (£)", step: "0.01", request: getTreatmentCost,
  },
};

function DepartmentQuery({ mode }) {
  const [department, setDepartment] = useState("");
  const [threshold, setThreshold] = useState("");
  const [searched, setSearched] = useState(null);
  const departments = useRequest();
  const query = useRequest();
  const settings = queries[mode];
  const loadDepartments = departments.run;
  useEffect(() => { loadDepartments(getDepartments); }, [loadDepartments]);

  function submit(event) {
    event.preventDefault();
    const criteria = settings.key ? { department, [settings.key]: threshold } : { department };
    setSearched(criteria);
    query.run((signal) => settings.request(criteria, signal));
  }

  return <Card className="gap20">
    <CardHeader title={settings.title} />
    <Feedback pending={departments.pending} error={departments.error} />
    {departments.error && <div><Button onClick={() => loadDepartments(getDepartments)}>Retry departments</Button></div>}
    {departments.result?.length === 0 && <p className="empty">No departments are available.</p>}
    <form className="workflow-controls" onSubmit={submit}>
      <Field label="Department" options={departments.result || []} value={department}
        onChange={(event) => setDepartment(event.target.value)} required />
      {settings.key && <Field label={settings.label} type="number" min={0} step={settings.step}
        value={threshold} onChange={(event) => setThreshold(event.target.value)} required />}
      <Button variant="accent" type="submit" disabled={!departments.result?.length || query.pending}>Run report</Button>
    </form>
    <Feedback pending={query.pending} error={query.error} />
    {query.result && <ReportOutput mode={mode} result={query.result} searched={searched} />}
  </Card>;
}

function ReportOutput({ mode, result, searched }) {
  if (mode === "department") return <DepartmentTable records={[result]} />;

  if (mode === "long-stays") return <>
    <p role="status" className="workflow-result">{result.length} records in {searched.department} with stays greater than {searched.minimumDays} days. First ten shown.</p>
    <PatientTable records={result} allFields caption="Long stay results" />
  </>;

  const passed = result.averageTreatmentCost > Number(searched.threshold);
  return <>
    <p role="status" className="workflow-result">
      {result.department} average treatment cost is {formatMoney(result.averageTreatmentCost)}.
      {" "}{passed ? `The average exceeds ${formatMoney(searched.threshold)}. Showing all ${result.records.length} department records.`
        : `The average does not exceed ${formatMoney(searched.threshold)}.`}
    </p>
    {passed && <PatientTable records={result.records} allFields caption="Treatment cost results" />}
  </>;
}
