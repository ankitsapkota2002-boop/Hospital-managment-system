import axios from "axios";

const api = axios.create({ baseURL: "/api", timeout: 10000 });

const data = (request) => request.then((response) => response.data);
const patientPath = (id) => `/patients/${encodeURIComponent(id)}`;

export const getPatients = (params, signal) => data(api.get("/patients", { params, signal }));
export const getPatient = (id, signal) => data(api.get(patientPath(id), { signal }));
export const addPatient = (record, signal) => data(api.post("/patients", record, { signal }));
export const updatePatient = (id, record, signal) => data(api.post(`${patientPath(id)}/update`, record, { signal }));
export const deletePatient = (criteria, signal) => data(api.post("/patients/delete", criteria, { signal }));
export const getDepartments = (signal) => data(api.get("/departments", { signal }));
export const getDepartmentReport = (params, signal) => data(api.get("/reports/department", { params, signal }));
export const getLongStays = (params, signal) => data(api.get("/reports/long-stays", { params, signal }));
export const getTreatmentCost = (params, signal) => data(api.get("/reports/treatment-cost", { params, signal }));
export const getAllDepartmentReports = (signal) => data(api.get("/reports/departments", { signal }));

export function requestError(error) {
  return error.response?.data?.error
    || "The hospital API did not respond. Check that the server is running and try again.";
}
