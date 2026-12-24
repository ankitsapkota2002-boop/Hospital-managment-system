import { useCallback, useEffect, useRef, useState } from "react";
import { NavLink } from "react-router-dom";
import { requestError } from "../patient-api.js";
import { dateField, fields, formatMoney } from "../patient-fields.js";

const initial = { pending: false, error: "", result: null };

export function useRequest() {
  const [state, setState] = useState(initial);
  const active = useRef(null);

  const reset = useCallback(() => {
    active.current?.abort();
    active.current = null;
    setState(initial);
  }, []);

  useEffect(() => () => active.current?.abort(), []);

  const run = useCallback(async (operation) => {
    active.current?.abort();
    const controller = new AbortController();
    active.current = controller;
    setState({ ...initial, pending: true });
    try {
      const result = await operation(controller.signal);
      if (controller.signal.aborted) return undefined;
      setState({ ...initial, result });
      return result;
    } catch (error) {
      if (!controller.signal.aborted) setState({ ...initial, error: requestError(error) });
      return undefined;
    } finally {
      if (active.current === controller) active.current = null;
    }
  }, []);

  return { ...state, run, reset };
}

export function Feedback({ pending, error, success }) {
  return <>
    {pending && <p role="status" className="workflow-feedback">Working…</p>}
    {error && <p role="alert" className="workflow-feedback workflow-error">{error}</p>}
    {success && <p role="status" className="workflow-feedback workflow-success">{success}</p>}
  </>;
}

export function SectionLinks({ label, links }) {
  return <nav className="workflow-tabs" aria-label={label}>
    {links.map(([path, title]) => <NavLink key={path} to={path} end>{title}</NavLink>)}
  </nav>;
}

export function Field({ label, options, type = "text", ...props }) {
  return <label className="field workflow-field">
    <span>{label}</span>
    {options
      ? <select {...props}>
          <option value="">Select {label.toLowerCase()}</option>
          {options.map((option) => <option key={option}>{option}</option>)}
        </select>
      : <input type={type} {...props} />}
  </label>;
}

const directoryColumns = ["PatientID", "PatientName", "Department", "City", "Status"];

export function PatientTable({ records, allFields = false, caption = "Patient records" }) {
  if (records.length === 0) return <p className="empty">No patient records match these criteria.</p>;
  const columns = allFields ? fields : fields.filter(({ id }) => directoryColumns.includes(id));
  return <div className="workflow-table-wrap" tabIndex={0} aria-label={caption}>
    <table className="workflow-table">
      <caption className="workflow-sr-only">{caption}</caption>
      <thead><tr>{columns.map(({ id, label }) => <th scope="col" key={id}>{label}</th>)}</tr></thead>
      <tbody>{records.map((record) => <tr key={record.PatientID}>
        {columns.map(({ id }) => <td key={id}>{id === "AdmissionDate"
          ? dateField(record[id])
          : id === "TreatmentCost" ? formatMoney(record[id]) : record[id]}</td>)}
      </tr>)}</tbody>
    </table>
  </div>;
}
