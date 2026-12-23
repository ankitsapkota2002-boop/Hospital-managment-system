import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { parse } from 'csv-parse/sync';
import { connectDatabase, disconnectDatabase } from '../database.js';
import { Patient, patientCollection } from '../models/Patient.js';
import { patientData, patientFields } from '../patient-fields.js';

async function readPatients(csvPath) {
  const [header, ...records] = parse(await readFile(csvPath), {
    bom: true,
    skip_empty_lines: true,
    trim: true,
  });

  if (!header || header.length !== patientFields.length
    || new Set(header).size !== header.length
    || !patientFields.every((field) => header.includes(field))) {
    throw new Error('The CSV header must contain the 12 patient fields from the coursework brief.');
  }
  if (records.length === 0) throw new Error('The CSV contains no patient records.');

  const ids = new Set();
  return records.map((values, index) => {
    try {
      const raw = Object.fromEntries(header.map((field, column) => [field, values[column]]));
      const patient = patientData(raw);
      if (ids.has(patient.PatientID)) throw new Error('Duplicate PatientID.');
      const validationError = new Patient(patient).validateSync();
      if (validationError) throw validationError;
      ids.add(patient.PatientID);
      return patient;
    } catch (error) {
      throw new Error(`CSV record ${index + 1}: ${error.message}`, { cause: error });
    }
  });
}

async function run() {
  const csvPath = process.argv[2];
  if (!csvPath) throw new Error('Usage: npm run import:patients -- /path/to/UKHospitalData.csv');

  const patients = await readPatients(csvPath);
  console.log(`Validated ${patients.length} records and all ${patientFields.length} fields in ${basename(csvPath)}.`);
  const database = await connectDatabase();

  // Keep records already present so a retry preserves any changes made through the API.
  const result = await Patient.bulkWrite(patients.map((patient) => ({
    updateOne: {
      filter: { PatientID: patient.PatientID },
      update: { $setOnInsert: patient },
      upsert: true,
    },
  })));

  const total = await Patient.countDocuments();
  console.log(`MongoDB ${database.name}.${patientCollection}: ${result.upsertedCount} imported, ${result.matchedCount} already present, ${total} total.`);
}

try {
  await run();
} catch (error) {
  console.error(`Import failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}
