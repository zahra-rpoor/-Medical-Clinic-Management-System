import path from "node:path";
import { fileURLToPath } from "node:url";
import { readJSON, writeJSON } from "../../utils/fileManager.js";
import { generateId } from "../../utils/idGenerator.js";
import { getAllAppointments } from "../appointments/appointmentService.js";
import { getPatientById } from "../patients/patientService.js";
import { getDoctorById } from "../doctors/doctors.js";

const __filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

const recordsFilePath = path.join(__dirname, "../../data/records.json");

// 1. Record a medical visit (only for valid and completed appointments)
export function recordVisit(appointmentId, diagnosis, notes = "") {
  const appointments = getAllAppointments();
  const records = readJSON(recordsFilePath, []);

  // Check for availability of appointment via Appointments module
  const appointment = appointments.find((apt) => apt.id === appointmentId);
  if (!appointment) {
    throw new Error(Appointment with ID ${appointmentId} not found.);
  }

  // Check whether the appointment is completed
  if (appointment.status !== "completed") {
    throw new Error("Medical record can only be created for completed appointments.");
  }

  // Avoid creating duplicate medical records for the same appointment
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
    notes: notes ? notes.trim() : "",
    prescriptions: []
  };

  records.push(newRecord);
  writeJSON(recordsFilePath, records);

  return newRecord;
}

// 2. Add a prescription to an existing medical record
export function addPrescription(recordId, medication, dosage, durationDays) {
  const records = readJSON(recordsFilePath, []);
  const record = records.find((rec) => rec.id === recordId);

  if (!record) {
    throw new Error(Medical record with ID ${recordId} not found.);
  }

  if (!medication  medication.trim() === ""  !dosage || dosage.trim() === "") {
    throw new Error("Medication and dosage are required.");
  }

  const days = Number(durationDays);
  if (Number.isNaN(days) || days <= 0) {
    throw new Error("Duration days must be a valid number greater than 0.");
  }

  const newPrescription = {
    medication: medication.trim(),
    dosage: dosage.trim(),
    durationDays: days
  };

  record.prescriptions.push(newPrescription);
  writeJSON(recordsFilePath, records);

  return record;
}

// 3. Get all medical records for a specific patient (sorted oldest to newest without mutating JSON order)
export function getRecordsOfPatient(patientId) {
  const records = readJSON(recordsFilePath, []);
  const patientRecords = records.filter((rec) => rec.patientId === patientId);

  return [...patientRecords].sort(
    (a, b) => new Date(a.visitDate) - new Date(b.visitDate)
  );
}

// 4. Search medical records by diagnosis keyword (case-insensitive)
export function searchRecordsByDiagnosis(keyword) {
  if (!keyword || keyword.trim() === "") {
    return [];
  }

  const records = readJSON(recordsFilePath, []);
  const lowerKeyword = keyword.trim().toLowerCase();

  return records.filter((rec) =>
    rec.diagnosis.toLowerCase().includes(lowerKeyword)
  );
}

// 5. Display full visit summary including Patient, Doctor, Diagnosis, and Prescriptions
export function getVisitSummary(recordId) {
  const records = readJSON(recordsFilePath, []);
  const record = records.find((rec) => rec.id === recordId);

  if (!record) {
    throw new Error(Medical record with ID ${recordId} not found.);
  }const patient = getPatientById(record.patientId);
  const doctor = getDoctorById(record.doctorId);

  return {
    recordId: record.id,
    appointmentId: record.appointmentId,
    visitDate: record.visitDate,
    patient: patient
      ? { id: patient.id, name: patient.name }
      : { id: record.patientId, name: "Unknown Patient" },
    doctor: doctor
      ? { id: doctor.id, name: doctor.name, specialty: doctor.specialty }
      : { id: record.doctorId, name: "Unknown Doctor" },
    diagnosis: record.diagnosis,
    notes: record.notes,
    prescriptions: record.prescriptions
  };
}