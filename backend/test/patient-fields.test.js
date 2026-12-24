import assert from 'node:assert/strict';
import { test } from 'node:test';
import { admissionDate, nonnegativeNumber, patientData } from '../patient-fields.js';

test('UK CSV dates and ISO form dates resolve to the same UTC day', () => {
  assert.equal(admissionDate('03/11/2026').toISOString(), '2026-11-03T00:00:00.000Z');
  assert.deepEqual(admissionDate('03/11/2026'), admissionDate('2026-11-03'));
  assert.throws(() => admissionDate('31/02/2026'), /valid date/);
});

test('numeric fields reject blanks, negatives and fractional days', () => {
  assert.equal(nonnegativeNumber('0', 'Minimum days', true), 0);
  assert.equal(nonnegativeNumber('15.25', 'TreatmentCost'), 15.25);
  for (const invalid of ['', '  ', -1, 1.5, null, true, ['4']]) {
    assert.throws(() => nonnegativeNumber(invalid, 'Minimum days', true), /whole number/);
  }
});

test('a partial update accepts known fields and keeps PatientID immutable', () => {
  assert.deepEqual(patientData({ LengthOfStay: '7' }, { update: true }), { LengthOfStay: 7 });
  assert.throws(() => patientData({ PatientID: 'P2' }, { update: true }), /Unexpected patient field/);
  assert.throws(() => patientData({}, { update: true }), /at least one field/);
});
