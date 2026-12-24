export const patientFields = Object.freeze([
  'PatientID', 'PatientName', 'Age', 'Gender', 'City', 'Department',
  'AdmissionDate', 'Diagnosis', 'DoctorAssigned', 'Status', 'LengthOfStay',
  'TreatmentCost',
]);

export const patientStatuses = Object.freeze(['Admitted', 'Discharged', 'Under Treatment']);
export const patientGenders = Object.freeze(['Male', 'Female']);
const numericFields = new Set(['Age', 'LengthOfStay', 'TreatmentCost']);

export class InputError extends Error {
  constructor(message) {
    super(message);
    this.name = 'InputError';
  }
}

export function requiredText(value, field) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new InputError(`${field} is required and must be text.`);
  }
  return value.trim();
}

export function nonnegativeNumber(value, field, integer = false) {
  const number = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  if (!Number.isFinite(number) || number < 0 || (integer && !Number.isInteger(number))) {
    const type = integer ? 'a nonnegative whole number' : 'a nonnegative number';
    throw new InputError(`${field} must be ${type}.`);
  }
  return number;
}

export function admissionDate(value) {
  const text = requiredText(value, 'AdmissionDate');
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  const uk = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
  const calendarDate = iso ? text : uk && `${uk[3]}-${uk[2]}-${uk[1]}`;
  const date = calendarDate && new Date(`${calendarDate}T00:00:00.000Z`);
  if (!date || Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== calendarDate) {
    throw new InputError('AdmissionDate must be a valid date in YYYY-MM-DD or DD/MM/YYYY format.');
  }
  return date;
}

export function patientData(body, { update = false } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new InputError('A patient record must be an object.');
  }
  const fields = update ? patientFields.slice(1) : patientFields;
  const data = {};

  for (const key of Object.keys(body)) {
    if (!fields.includes(key)) throw new InputError(`Unexpected patient field: ${key}.`);
  }
  for (const field of fields) {
    if (update && !Object.hasOwn(body, field)) continue;
    const value = body[field];
    if (field === 'AdmissionDate') {
      data[field] = admissionDate(value);
    } else if (numericFields.has(field)) {
      data[field] = nonnegativeNumber(value, field, field !== 'TreatmentCost');
    } else {
      data[field] = requiredText(value, field);
    }
  }

  if (Object.keys(data).length === 0) throw new InputError('Provide at least one field to update.');
  return data;
}
