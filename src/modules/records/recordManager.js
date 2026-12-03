import path from "node:path";
import { fileURLToPath } from "node:url";
import { readJSON, writeJSON } from "../../utils/fileManager.js";
import { generateId } from "../../utils/idGenerator.js";

const __filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

const recordsFilePath = path.join(__dirname, "../../data/records.json");
const appointmentsFilePath = path.join(__dirname, "../../data/appointments.json");

// 1. Record a medical visit (only for valid and completed appointments)
export function recordVisit(appointmentId, diagnosis, notes = "") {
  const appointments = readJSON(appointmentsFilePath);
  const records = readJSON(recordsFilePath);

  const appointment = appointments.find((apt) => apt.id === appointmentId);
  if (!appointment) {
    throw new Error(Appointment with ID ${appointmentId} not found.);
  }

  if (appointment.status !== "completed") {
    throw new Error("Medical record can only be created for completed appointments.");
  }

  const alreadyRecorded = records.find((rec) => rec.appointmentId === appointmentId);
  if (alreadyRecorded) {
    throw new Error(A medical record already exists for appointment ${appointmentId}.);
  }

  if (!diagnosis || diagnosis.trim() === "") {
    throw new Error("Diagnosis is required.");
  }

  const newRecord = {
    id: generateId("REC", records),
    appointmentId: appointment.id,
    patientId: appointment.patientId,
    doctorId: appointment.doctorId,
    visitDate: appointment.date || new Date().toISOString().split("T")[0],
    diagnosis: diagnosis.trim(),
    notes: notes.trim(),
    prescriptions: []
  };

  records.push(newRecord);
  writeJSON(recordsFilePath, records);

  return newRecord;
}

// 2. Add a prescription to an existing medical record
export function addPrescription(recordId, medication, dosage, durationDays) {
  const records = readJSON(recordsFilePath);
  const record = records.find((rec) => rec.id === recordId);

  if (!record) {
    throw new Error(Medical record with ID ${recordId} not found.);
  }

  if (!medication  !dosage  !durationDays) {
    throw new Error("Medication, dosage, and durationDays are required.");
  }

  const newPrescription = {
    medication: medication.trim(),
    dosage: dosage.trim(),
    durationDays: Number(durationDays)
  };

  record.prescriptions.push(newPrescription);
  writeJSON(recordsFilePath, records);

  return record;
}

// 3. Get all medical records for a specific patient
export function getRecordsOfPatient(patientId) {
  const records = readJSON(recordsFilePath);
  return records.filter((rec) => rec.patientId === patientId);
}

// 4. Search medical records by diagnosis keyword (case-insensitive)
export function searchRecordsByDiagnosis(keyword) {
  if (!keyword || keyword.trim() === "") {
    return [];
  }
  const records = readJSON(recordsFilePath);
  const lowerKeyword = keyword.trim().toLowerCase();

  return records.filter((rec) =>
    rec.diagnosis.toLowerCase().includes(lowerKeyword)
  );
}