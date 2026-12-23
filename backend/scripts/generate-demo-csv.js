import { patientFields, patientGenders, patientStatuses } from '../patient-fields.js';

const departments = [
  'Cardiology', 'Dermatology', 'Emergency', 'Endocrinology', 'Gastroenterology',
  'General Medicine', 'Geriatrics', 'Haematology', 'Nephrology', 'Neurology',
  'Oncology', 'Orthopaedics', 'Paediatrics', 'Respiratory Medicine', 'Urology',
];
const cities = ['Birmingham', 'Bristol', 'Leeds', 'London', 'Manchester', 'Newcastle'];

console.log(patientFields.join(','));
for (let index = 0; index < 500; index += 1) {
  const id = String(index + 1).padStart(3, '0');
  const departmentIndex = index % departments.length;
  const day = String(index % 28 + 1).padStart(2, '0');
  const month = String(Math.floor(index / 28) % 12 + 1).padStart(2, '0');
  const record = {
    PatientID: `DEMO-${id}`,
    PatientName: `Demo Patient ${id}`,
    Age: departments[departmentIndex] === 'Paediatrics' ? index % 17 : 18 + (index * 7) % 75,
    Gender: patientGenders[index % patientGenders.length],
    City: cities[Math.floor(index / departments.length) % cities.length],
    Department: departments[departmentIndex],
    AdmissionDate: `2026-${month}-${day}`,
    Diagnosis: 'Synthetic training case',
    DoctorAssigned: `Demo Clinician ${departmentIndex + 1}`,
    Status: patientStatuses[(index + Math.floor(index / departments.length)) % patientStatuses.length],
    LengthOfStay: 1 + (index * 11) % 29,
    TreatmentCost: 400 + (index * 73) % 8400,
  };
  console.log(patientFields.map((field) => record[field]).join(','));
}
