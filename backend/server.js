import { once } from 'node:events';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { connectDatabase, disconnectDatabase } from './database.js';
import { Patient, patientCollection } from './models/Patient.js';
import {
  InputError, nonnegativeNumber, patientData, patientStatuses, requiredText,
} from './patient-fields.js';

export const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '32kb' }));

const summaryFields = {
  patientCount: { $sum: 1 },
  averageLengthOfStay: { $avg: '$LengthOfStay' },
  totalTreatmentCost: { $sum: '$TreatmentCost' },
};

app.get('/api/health', async (_req, res) => {
  await Patient.db.db.command({ ping: 1 });
  res.json({ status: 'ok', database: Patient.db.name, collection: patientCollection });
});

app.get('/api/departments', async (_req, res) => {
  res.json((await Patient.distinct('Department')).sort());
});

app.get('/api/patients', async (req, res) => {
  const page = nonnegativeNumber(req.query.page ?? 1, 'Page', true);
  if (page < 1 || page > 10000) throw new InputError('Page must be between 1 and 10000.');
  const filter = req.query.patientId === undefined
    ? {}
    : { PatientID: requiredText(req.query.patientId, 'PatientID') };
  const pageSize = 20;
  const [records, total] = await Promise.all([
    Patient.find(filter).sort({ PatientID: 1 }).skip((page - 1) * pageSize)
      .limit(pageSize).select('-_id').lean(),
    Patient.countDocuments(filter),
  ]);
  res.json({ records, total, page, pageSize });
});

app.get('/api/patients/:patientId', async (req, res) => {
  const patient = await Patient.findOne({
    PatientID: requiredText(req.params.patientId, 'PatientID'),
  }).select('-_id').lean();
  if (!patient) return res.status(404).json({ error: 'Patient not found.' });
  res.json(patient);
});

// Task 1.5: Add a record with all 12 coursework fields.
app.post('/api/patients', async (req, res) => {
  const patient = await Patient.create(patientData(req.body));
  res.status(201).json(patient);
});

// Task 1.6: Update one patient by their immutable PatientID.
app.post('/api/patients/:patientId/update', async (req, res) => {
  const patient = await Patient.findOneAndUpdate(
    { PatientID: requiredText(req.params.patientId, 'PatientID') },
    { $set: patientData(req.body, { update: true }) },
    { returnDocument: 'after', runValidators: true },
  );
  if (!patient) return res.status(404).json({ error: 'Patient not found.' });
  res.json(patient);
});

// Task 1.7: Apply both filters and delete one record, as specified in frontend task 2.4.
app.post('/api/patients/delete', async (req, res) => {
  const city = requiredText(req.body?.City, 'City');
  const status = requiredText(req.body?.Status, 'Status');
  if (!patientStatuses.includes(status)) throw new InputError('Choose a valid Status.');

  const deleted = await Patient.findOneAndDelete({ City: city, Status: status })
    .sort({ PatientID: 1 }).select('PatientID -_id').lean();
  if (!deleted) return res.status(404).json({ error: 'No patient matched the city and status.' });
  res.json({ deletedCount: 1, PatientID: deleted.PatientID });
});

// Task 1.8: Total treatment cost and average length of stay for a selected department.
app.get('/api/reports/department', async (req, res) => {
  const department = requiredText(req.query.department, 'Department');
  const [summary] = await Patient.aggregate([
    { $match: { Department: department } },
    { $group: { _id: '$Department', ...summaryFields } },
    { $project: { _id: 0, department: '$_id', patientCount: 1, averageLengthOfStay: 1, totalTreatmentCost: 1 } },
  ]);
  if (!summary) return res.status(404).json({ error: 'No patients found for that department.' });
  res.json(summary);
});

// Task 1.9: At most ten records strictly above the entered length of stay.
app.get('/api/reports/long-stays', async (req, res) => {
  const department = requiredText(req.query.department, 'Department');
  const minimumDays = nonnegativeNumber(req.query.minimumDays, 'Minimum days', true);
  const records = await Patient.find({
    Department: department, LengthOfStay: { $gt: minimumDays },
  }).sort({ PatientID: 1 }).limit(10).select('-_id').lean();
  res.json(records);
});

// Task 1.10: The department average determines whether all its records are displayed.
app.get('/api/reports/treatment-cost', async (req, res) => {
  const department = requiredText(req.query.department, 'Department');
  const threshold = nonnegativeNumber(req.query.threshold, 'Treatment cost threshold');
  const [result] = await Patient.aggregate([
    { $match: { Department: department } },
    { $sort: { PatientID: 1 } },
    { $unset: '_id' },
    { $group: {
      _id: '$Department',
      averageTreatmentCost: { $avg: '$TreatmentCost' },
      records: { $push: '$$ROOT' },
    } },
    { $project: {
      _id: 0,
      department: '$_id',
      averageTreatmentCost: 1,
      records: { $cond: [{ $gt: ['$averageTreatmentCost', threshold] }, '$records', []] },
    } },
  ]);
  if (!result) return res.status(404).json({ error: 'No patients found for that department.' });
  res.json(result);
});

// Task 1.11: One group and summary per department.
app.get('/api/reports/departments', async (_req, res) => {
  const summaries = await Patient.aggregate([
    { $group: { _id: '$Department', ...summaryFields } },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, department: '$_id', patientCount: 1, averageLengthOfStay: 1, totalTreatmentCost: 1 } },
  ]);
  res.json(summaries);
});

const frontendDirectory = fileURLToPath(new URL('../dist/', import.meta.url));
const frontendIndex = join(frontendDirectory, 'index.html');
const notFound = (_req, res) => res.status(404).json({ error: 'Endpoint not found.' });
app.use('/api', notFound);

if (existsSync(frontendIndex)) {
  app.use(express.static(frontendDirectory));
  app.get('/{*path}', (req, res, next) => {
    if (!req.accepts('html')) return next();
    res.sendFile(frontendIndex);
  });
}

app.use(notFound);
app.use((error, _req, res, next) => {
  if (res.headersSent) return next(error);
  if (error instanceof InputError || error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ error: error.message });
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body must be valid JSON.' });
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request body is too large.' });
  }
  if (error.code === 11000) {
    return res.status(409).json({ error: 'A patient with this PatientID already exists.' });
  }
  if (['MongoNetworkError', 'MongoServerSelectionError', 'MongoNotConnectedError'].includes(error.name)) {
    return res.status(503).json({ error: 'MongoDB is temporarily unavailable.' });
  }
  console.error(error.name);
  res.status(500).json({ error: 'An unexpected server error occurred.' });
});

async function start() {
  const port = Number(process.env.PORT || 3001);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new InputError('PORT must be a valid TCP port.');
  }
  const database = await connectDatabase();
  const host = process.env.HOST || '127.0.0.1';
  const server = app.listen(port, host);
  await once(server, 'listening');

  console.log(`Connected to MongoDB: ${database.name}.${patientCollection}`);
  console.log(`UELCARE backend listening at http://127.0.0.1:${port}/api/health`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  start().catch(async (error) => {
    console.error(`Server startup failed (${error.name}). Check the port and MongoDB connection.`);
    process.exitCode = 1;
    await disconnectDatabase();
  });
}
