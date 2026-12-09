
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readJSON, writeJSON } from "../../utils/filemanager.js";
import { generateId } from "../../utils/idGenerator.js";
import { getAllAppointments } from "../appointments/appointmentService.js";
import { getPatientById } from "../patients/patientService.js";
import { getDoctorById } from "../doctors/doctors.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const recordsFilePath = path.join(__dirname, "../../data/records.json");

// 1. Record a medical visit (only for valid and completed appointments)
export function recordVisit(appointmentId, diagnosis, notes = "") {
    if (typeof appointmentId !== "string" || appointmentId.trim() === "") {
        throw new Error("A valid appointment ID is required.");
    }

    if (typeof diagnosis !== "string" || diagnosis.trim() === "") {
        throw new Error("Diagnosis is required.");
    }

    if (typeof notes !== "string") {
        throw new Error("Notes must be a valid string.");
    }

    const appointments = getAllAppointments();
    const records = readJSON(recordsFilePath, []);

    const appointment = appointments.find(
        (apt) => apt.id === appointmentId.trim()
    );

    if (!appointment) {
        throw new Error(`Appointment with ID ${appointmentId} not found.`);
    }

    if (appointment.status !== "completed") {
        throw new Error(
            "Medical record can only be created for completed appointments."
        );
    }

    const alreadyRecorded = records.find(
        (rec) => rec.appointmentId === appointmentId.trim()
    );

    if (alreadyRecorded) {
        throw new Error(
            `A medical record already exists for appointment ${appointmentId}.`
        );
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
    if (typeof recordId !== "string" || recordId.trim() === "") {
        throw new Error("A valid record ID is required.");
    }

    if (typeof medication !== "string" || medication.trim() === "") {
        throw new Error("Medication name is required.");
    }

    if (typeof dosage !== "string" || dosage.trim() === "") {
        throw new Error("Dosage is required.");
    }

    const days = Number(durationDays);

    if (!Number.isInteger(days) || days <= 0) {
        throw new Error("Duration days must be a positive integer.");
    }

    const records = readJSON(recordsFilePath, []);

    const record = records.find((rec) => rec.id === recordId.trim());

    if (!record) {
        throw new Error(`Medical record with ID ${recordId} not found.`);
    }

    // Ensure prescriptions is an array
    if (!Array.isArray(record.prescriptions)) {
        record.prescriptions = [];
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

// 3. Get all medical records for a specific patient (oldest to newest)
export function getRecordsOfPatient(patientId) {
    if (typeof patientId !== "string" || patientId.trim() === "") {
        return [];
    }

    const records = readJSON(recordsFilePath, []);

    const patientRecords = records.filter(
        (rec) => rec.patientId === patientId.trim()
    );

    return [...patientRecords].sort(
        (a, b) => new Date(a.visitDate) - new Date(b.visitDate)
    );
}

// 4. Search medical records by diagnosis keyword (case-insensitive)
export function searchRecordsByDiagnosis(keyword) {
    if (typeof keyword !== "string" || keyword.trim() === "") {
        return [];
    }

    const records = readJSON(recordsFilePath, []);
    const lowerKeyword = keyword.trim().toLowerCase();

    return records.filter(
        (rec) =>
            typeof rec.diagnosis === "string" &&
            rec.diagnosis.toLowerCase().includes(lowerKeyword)
    );
}

// 5. Display full visit summary
export function getVisitSummary(recordId) {
    if (typeof recordId !== "string" || recordId.trim() === "") {
        throw new Error("A valid record ID is required.");
    }

    const records = readJSON(recordsFilePath, []);

    const record = records.find((rec) => rec.id === recordId.trim());

    if (!record) {
        throw new Error(`Medical record with ID ${recordId} not found.`);
    }

    const patient = getPatientById(record.patientId);
    const doctor = getDoctorById(record.doctorId);

    return {
        recordId: record.id,
        appointmentId: record.appointmentId,
        visitDate: record.visitDate,

        patient: patient
            ? { id: patient.id, name: patient.fullName }
            : { id: record.patientId, name: "Unknown Patient" },

        doctor: doctor
            ? {
                id: doctor.id,
                name: doctor.fullName,
                specialty: doctor.specialty
            }
            : { id: record.doctorId, name: "Unknown Doctor" },

        diagnosis: record.diagnosis,
        notes: record.notes || "",
        prescriptions: Array.isArray(record.prescriptions)
            ? record.prescriptions
            : []
    };
}
