import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { connectDatabase, disconnectDatabase } from '../database.js';
import { Patient, patientCollection } from '../models/Patient.js';
import { patientFields } from '../patient-fields.js';
import { app } from '../server.js';

const suffix = randomUUID();
const city = `API verification ${suffix}`;
const department = `API verification ${suffix}`;
const patientID = `TEST-${suffix}`;
let server;

async function request(base, route, status, payload) {
  const response = payload === undefined
    ? await fetch(base + route)
    : await fetch(base + route, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  const result = await response.json();
  assert.equal(response.status, status, `${route} returned HTTP ${response.status}.`);
  return result;
}

async function verify() {
  const database = await connectDatabase();
  const sourceCount = await Patient.countDocuments();
  assert(sourceCount > 0, 'Import the coursework CSV before running verification.');

  const [types] = await Patient.aggregate([
    {
      $project: {
        _id: 0,
        PatientID: { $type: '$PatientID' },
        AdmissionDate: { $type: '$AdmissionDate' },
        Age: { $type: '$Age' },
        LengthOfStay: { $type: '$LengthOfStay' },
        TreatmentCost: { $type: '$TreatmentCost' },
      },
    },
    { $limit: 1 },
  ]);
  assert.equal(types.PatientID, 'string');
  assert.equal(types.AdmissionDate, 'date');
  for (const field of ['Age', 'LengthOfStay', 'TreatmentCost']) {
    assert(['int', 'long', 'double', 'decimal'].includes(types[field]), `${field} must be numeric.`);
  }
  const uniqueIndex = (await Patient.listIndexes()).some(
    (index) => index.unique && index.key.PatientID === 1,
  );
  assert(uniqueIndex, 'The unique PatientID index should exist.');
  console.log(`Database: ${database.name}.${patientCollection}`);
  console.log(`Starting records: ${sourceCount}`);
  console.log('Stored BSON field types:', types);
  console.log('Unique PatientID index: verified');

  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;
  const health = await request(base, '/api/health', 200);
  assert.equal(health.collection, patientCollection);
  const baseline = await request(base, '/api/reports/departments', 200);
  assert.equal(baseline.reduce((count, group) => count + group.patientCount, 0), sourceCount);
  console.log(`Baseline: ${baseline.length} department summaries account for ${sourceCount} records.`);

  const patient = {
    PatientID: patientID,
    PatientName: 'Coursework Test Patient',
    Age: 42,
    Gender: 'Female',
    City: city,
    Department: department,
    AdmissionDate: '03/11/2026',
    Diagnosis: 'Coursework test',
    DoctorAssigned: 'Coursework Test Doctor',
    Status: 'Admitted',
    LengthOfStay: 8,
    TreatmentCost: 1525,
  };
  const created = await request(base, '/api/patients', 201, patient);
  assert.equal(created.PatientID, patientID);
  assert.equal(created.AdmissionDate, '2026-11-03T00:00:00.000Z');
  await request(base, '/api/patients', 409, patient);
  await request(base, '/api/patients', 400, { ...patient, Age: -1 });
  console.log('1.5  Add: valid record saved, duplicate rejected, invalid age rejected.');

  const updateRoute = `/api/patients/${patientID}/update`;
  await request(base, updateRoute, 400, { Status: 'Invalid status' });
  const updated = await request(base, updateRoute, 200, { LengthOfStay: 12 });
  assert.equal(updated.LengthOfStay, 12);
  assert.equal(updated.TreatmentCost, 1525);
  console.log('1.6  Update: length of stay changed to 12, invalid status rejected.');

  const selected = `department=${encodeURIComponent(department)}`;
  const summary = await request(base, `/api/reports/department?${selected}`, 200);
  assert.equal(summary.totalTreatmentCost, 1525);
  assert.equal(summary.averageLengthOfStay, 12);
  console.log('1.8  Department: total treatment cost £1,525, average stay 12 days.');

  const records = await request(base, `/api/reports/long-stays?${selected}&minimumDays=11`, 200);
  assert.equal(records.length, 1);
  const staysAtThreshold = await request(base, `/api/reports/long-stays?${selected}&minimumDays=12`, 200);
  assert.equal(staysAtThreshold.length, 0);
  console.log('1.9  Long stays: 12 days matches a threshold of 11 and excludes a threshold of 12.');

  const belowAverage = await request(base, `/api/reports/treatment-cost?${selected}&threshold=1524`, 200);
  assert.equal(belowAverage.averageTreatmentCost, 1525);
  assert.equal(belowAverage.records.length, 1);
  assert.deepEqual(Object.keys(belowAverage.records[0]).sort(), [...patientFields].sort());
  const atAverage = await request(base, `/api/reports/treatment-cost?${selected}&threshold=1525`, 200);
  assert.equal(atAverage.records.length, 0);
  console.log('1.10 Cost report: the qualifying record contains every field, and equality returns no records.');

  const summaries = await request(base, '/api/reports/departments', 200);
  assert.deepEqual(summaries.find((entry) => entry.department === department), summary);
  console.log('1.11 Department summaries: verified the test department and its three metrics.');

  await request(base, '/api/patients/delete', 404, { City: city, Status: 'Discharged' });
  const deleted = await request(base, '/api/patients/delete', 200, { City: city, Status: 'Admitted' });
  assert.deepEqual(deleted, { deletedCount: 1, PatientID: patientID });
  assert.equal(await Patient.exists({ PatientID: patientID }), null);
  assert.equal(await Patient.countDocuments(), sourceCount);
  console.log('1.7  Delete: both filters applied, test record removed, coursework count restored.');
}

try {
  await verify();
} catch (error) {
  console.error(`Backend verification failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  if (server) {
    try {
      await Patient.deleteOne({ PatientID: patientID, City: city });
    } finally {
      server.close();
      await disconnectDatabase();
    }
  } else {
    await disconnectDatabase();
  }
}
