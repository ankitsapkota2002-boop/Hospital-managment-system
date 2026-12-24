import { useEffect, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import Topbar from "../components/Topbar.jsx";
import { Button, Card, CardHeader } from "../components/ui.jsx";
import { Feedback, Field, PatientTable, SectionLinks, useRequest } from "../components/CourseworkUi.jsx";
import { addPatient, deletePatient, getPatient, getPatients, updatePatient } from "../patient-api.js";
import { fields, patientForm, statuses } from "../patient-fields.js";

const links = [
  ["/patients", "Directory"],
  ["/patients/add", "Add patient"],
  ["/patients/update", "Update patient"],
  ["/patients/delete", "Delete patient"],
];

export default function Patients({ user }) {
  const { mode = "directory" } = useParams();
  if (!["directory", "add", "update", "delete"].includes(mode)) return <Navigate to="/patients" replace />;

  return <>
    <Topbar title="Patients" sub="PatientData collection" user={user} />
    <div className="content workflow">
      <SectionLinks label="Patient actions" links={links} />
      {mode === "directory" && <Directory />}
      {mode === "add" && <AddPatient />}
      {mode === "update" && <UpdatePatient />}
      {mode === "delete" && <DeletePatient />}
    </div>
  </>;
}

function Directory() {
  const [input, setInput] = useState("");
  const [query, setQuery] = useState({ page: 1 });
  const { run, pending, error, result } = useRequest();

  useEffect(() => { run((signal) => getPatients(query, signal)); }, [query, run]);

  function search(event) {
    event.preventDefault();
    const patientId = input.trim();
    setQuery(patientId ? { page: 1, patientId } : { page: 1 });
  }

  function goTo(page) {
    setQuery((current) => ({ ...current, page }));
  }

  return <Card className="gap20">
    <CardHeader title="Patient directory" sub={result ? `${result.total} records` : undefined} />
    <form className="workflow-controls" onSubmit={search}>
      <Field label="Search by patient ID" value={input} onChange={(event) => setInput(event.target.value)} />
      <Button type="submit" disabled={pending}>Search</Button>
      {query.patientId && <Button type="button" onClick={() => { setInput(""); setQuery({ page: 1 }); }}>Clear</Button>}
    </form>
    <Feedback pending={pending} error={error} />
    {result && <>
      <PatientTable records={result.records} />
      {result.total > result.pageSize && <div className="workflow-controls workflow-paging">
        <Button disabled={result.page <= 1} onClick={() => goTo(result.page - 1)}>Previous</Button>
        <span>Page {result.page} of {Math.ceil(result.total / result.pageSize)}</span>
        <Button disabled={result.page * result.pageSize >= result.total} onClick={() => goTo(result.page + 1)}>Next</Button>
      </div>}
    </>}
  </Card>;
}

function PatientInputs({ form, setForm, editing = false }) {
  return <div className="workflow-grid">
    {fields.map(({ id, ...props }) => <Field key={id} {...props}
      name={id} value={form[id]} readOnly={editing && id === "PatientID"} required
      onChange={(event) => setForm({ ...form, [id]: event.target.value })} />)}
  </div>;
}

function AddPatient() {
  const [form, setForm] = useState(() => patientForm());
  const { run, pending, error, result } = useRequest();

  function submit(event) {
    event.preventDefault();
    run((signal) => addPatient(form, signal));
  }

  return <Card className="gap20">
    <CardHeader title="Add patient" />
    <form className="workflow-form" onSubmit={submit}>
      <PatientInputs form={form} setForm={setForm} />
      <div><Button variant="accent" type="submit" disabled={pending}>Add patient</Button></div>
    </form>
    <Feedback pending={pending} error={error} success={result && `Patient ${result.PatientID} added to MongoDB.`} />
    {result && <PatientTable records={[result]} allFields caption="Saved patient record" />}
  </Card>;
}

function UpdatePatient() {
  const [id, setId] = useState("");
  const [form, setForm] = useState(null);
  const lookup = useRequest();
  const save = useRequest();

  async function load(event) {
    event.preventDefault();
    save.reset();
    setForm(null);
    const patient = await lookup.run((signal) => getPatient(id.trim(), signal));
    if (patient) setForm(patientForm(patient));
  }

  function submit(event) {
    event.preventDefault();
    const { PatientID, ...updatedFields } = form;
    save.run((signal) => updatePatient(PatientID, updatedFields, signal));
  }

  return <Card className="gap20">
    <CardHeader title="Update patient" />
    <form className="workflow-controls" onSubmit={load}>
      <Field label="Patient ID to look up" value={id} onChange={(event) => setId(event.target.value)} required />
      <Button type="submit" disabled={lookup.pending || save.pending}>Find patient</Button>
    </form>
    <Feedback pending={lookup.pending} error={lookup.error} />
    {form && <form className="workflow-form" onSubmit={submit}>
      <PatientInputs form={form} setForm={setForm} editing />
      <div><Button variant="accent" type="submit" disabled={save.pending}>Save changes</Button></div>
    </form>}
    <Feedback pending={save.pending} error={save.error} success={save.result && `Patient ${save.result.PatientID} updated in MongoDB.`} />
    {save.result && <PatientTable records={[save.result]} allFields caption="Updated patient record" />}
  </Card>;
}

function DeletePatient() {
  const [city, setCity] = useState("");
  const [status, setStatus] = useState("");
  const [criteria, setCriteria] = useState(null);
  const { run, reset, pending, error, result } = useRequest();

  function review(event) {
    event.preventDefault();
    reset();
    setCriteria({ City: city.trim(), Status: status });
  }

  async function confirm() {
    const deleted = await run((signal) => deletePatient(criteria, signal));
    if (deleted) setCriteria(null);
  }

  return <Card className="gap20">
    <CardHeader title="Delete patient by city and status" />
    <form className="workflow-controls" onSubmit={review}>
      <Field label="City" value={city} disabled={pending} onChange={(event) => { setCity(event.target.value); setCriteria(null); }} required />
      <Field label="Status" value={status} disabled={pending} options={statuses} onChange={(event) => { setStatus(event.target.value); setCriteria(null); }} required />
      <Button type="submit" disabled={pending}>Review deletion</Button>
    </form>
    {criteria && <section className="workflow-review" aria-label="Review deletion">
      <p>Delete one record with city <strong>{criteria.City}</strong> and status <strong>{criteria.Status}</strong>?</p>
      <div className="workflow-controls">
        <Button type="button" disabled={pending} onClick={() => setCriteria(null)}>Cancel</Button>
        <Button type="button" variant="danger" disabled={pending} onClick={confirm}>Confirm deletion</Button>
      </div>
    </section>}
    <Feedback pending={pending} error={error} success={result && `Patient ${result.PatientID} deleted from MongoDB.`} />
  </Card>;
}
