import mongoose from 'mongoose';
import { patientGenders, patientStatuses } from '../patient-fields.js';

export const patientCollection = 'PatientData';

const requiredText = { type: String, required: true, trim: true };
const wholeNumber = {
  type: Number,
  required: true,
  min: 0,
  validate: { validator: Number.isInteger, message: '{PATH} must be a whole number.' },
};

const patientSchema = new mongoose.Schema({
  PatientID: { ...requiredText, unique: true, immutable: true },
  PatientName: requiredText,
  Age: { ...wholeNumber, max: 130 },
  Gender: { ...requiredText, enum: patientGenders },
  City: requiredText,
  Department: requiredText,
  AdmissionDate: { type: Date, required: true },
  Diagnosis: requiredText,
  DoctorAssigned: requiredText,
  Status: { ...requiredText, enum: patientStatuses },
  LengthOfStay: wholeNumber,
  TreatmentCost: { type: Number, required: true, min: 0 },
}, {
  collection: patientCollection,
  versionKey: false,
  strict: 'throw',
});

export const Patient = mongoose.model('Patient', patientSchema);
