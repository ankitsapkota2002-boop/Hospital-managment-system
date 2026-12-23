export const statuses = ["Admitted", "Discharged", "Under Treatment"];

export const fields = [
  { id: "PatientID", label: "Patient ID" },
  { id: "PatientName", label: "Patient name" },
  { id: "Age", label: "Age", type: "number", min: 0, max: 130, step: 1 },
  { id: "Gender", label: "Gender", options: ["Male", "Female"] },
  { id: "City", label: "City" },
  { id: "Department", label: "Department" },
  { id: "AdmissionDate", label: "Admission date", type: "date" },
  { id: "Diagnosis", label: "Diagnosis" },
  { id: "DoctorAssigned", label: "Doctor assigned" },
  { id: "Status", label: "Status", options: statuses },
  { id: "LengthOfStay", label: "Length of stay (days)", type: "number", min: 0, step: 1 },
  { id: "TreatmentCost", label: "Treatment cost (£)", type: "number", min: 0, step: "0.01" },
];

export const formatMoney = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format;
export const formatDays = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 2 }).format;
export const dateField = (value) => typeof value === "string" ? value.slice(0, 10) : "";

export function patientForm(record = {}) {
  return Object.fromEntries(fields.map(({ id }) => [
    id,
    id === "AdmissionDate" ? dateField(record[id]) : String(record[id] ?? ""),
  ]));
}
