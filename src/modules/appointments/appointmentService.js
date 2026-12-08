
// ==========================================
// Appointment Management Service
// ==========================================

// Import required modules and utilities
import path from "node:path";
import { fileURLToPath } from "node:url";

import { readJSON, writeJSON } from "../../utils/filemanager.js";
import { getPatientById } from "../patients/patientService.js";

import {
    validateDate,
    validateTime,
    validateRequiredFields
} from "../../utils/validator.js";

import {
    getAllDoctors,
    getDoctorById,
    getAllServices,
    getServiceById,
    isDoctorAvailable
} from "../doctors/doctors.js";

import { generateId } from "../../utils/idGenerator.js";

// Get current file directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Appointment JSON file path
const appointmentsFilePath = path.join(
    __dirname,
    "../../data/appointments.json"
);

// Load appointments from JSON file
const appointments = readJSON(appointmentsFilePath);


// ==========================================
// Book Appointment
// ==========================================

function bookAppointment(patientId, doctorId, serviceId, date, time) {

    // Check required fields
    if (!validateRequiredFields([patientId, doctorId, serviceId, date, time])) {
        console.log("All appointment fields are required.");
        return;
    }

    // Check whether patient exists
    const patient = getPatientById(patientId);

    if (!patient) {
        console.log("Patient not found.");
        return;
    }

    // Check whether patient is active
    if (patient.status !== "active") {
        console.log("Patient is inactive. Appointment cannot be booked.");
        return;
    }

    // Validate date
    if (!validateDate(date)) {
        console.log("Invalid date.");
        return;
    }

    // Validate time
    if (!validateTime(time)) {
        console.log("Invalid time format. Use HH:MM.");
        return;
    }

    // Check doctor's availability
    const isAvailable = isDoctorAvailable(doctorId, date, time);

    if (!isAvailable) {
        console.log("Doctor is not available at this date or time.");
        return;
    }

    // Check whether doctor already has an appointment
    const existingAppointment = appointments.find(appointment => {
        return appointment.doctorId === doctorId &&
            appointment.date === date &&
            appointment.time === time &&
            appointment.status === "scheduled";
    });

    if (existingAppointment) {
        console.log("Doctor is already booked at this time.");
        return;
    }

    // Check whether patient already has an appointment
    const existingPatientAppointment = appointments.find(appointment => {
        return appointment.patientId === patientId &&
            appointment.date === date &&
            appointment.time === time &&
            appointment.status === "scheduled";
    });

    if (existingPatientAppointment) {
        console.log("Patient already has an appointment at this time.");
        return;
    }

    // Check service
    const service = getServiceById(serviceId);

    if (!service || service.status !== "active") {
        console.log("Service not found or inactive.");
        return;
    }

    // Create new appointment
    const newAppointment = {
        id: generateId("APT", appointments),
        patientId: patientId,
        doctorId: doctorId,
        serviceId: serviceId,
        date: date,
        time: time,
        status: "scheduled"
    };

    // Save appointment
    appointments.push(newAppointment);
    writeJSON(appointmentsFilePath, appointments);

    console.log("Appointment booked successfully!");
    console.log(newAppointment);
}


// ==========================================
// Cancel Appointment
// ==========================================

function cancelAppointment(appointmentId) {

    const appointment = appointments.find(appointment => {
        return appointment.id === appointmentId;
    });

    if (!appointment) {
        console.log("Appointment not found.");
        return;
    }

    if (appointment.status === "cancelled") {
        console.log("This appointment is already cancelled.");
        return;
    }

    appointment.status = "cancelled";

    writeJSON(appointmentsFilePath, appointments);

    console.log("Appointment cancelled successfully!");
}


// ==========================================
// Complete Appointment
// ==========================================

function completeAppointment(appointmentId) {

    const appointment = appointments.find(appointment => {
        return appointment.id === appointmentId;
    });

    if (!appointment) {
        console.log("Appointment not found.");
        return;
    }

    if (appointment.status === "cancelled") {
        console.log("Cannot complete a cancelled appointment.");
        return;
    }

    if (appointment.status === "completed") {
        console.log("This appointment is already completed.");
        return;
    }

    appointment.status = "completed";

    writeJSON(appointmentsFilePath, appointments);

    console.log("Appointment completed successfully!");
}


// ==========================================
// Get All Appointments
// ==========================================

function getAllAppointments() {
    return appointments;
}


// ==========================================
// Get Appointment By ID
// ==========================================

function getAppointmentById(appointmentId) {

    return appointments.find(appointment => {
        return appointment.id === appointmentId;
    });
}


// ==========================================
// Get Appointments By Patient
// ==========================================

function getAppointmentsByPatient(patientId) {

    const patientAppointments = appointments.filter(appointment => {
        return appointment.patientId === patientId;
    });

    return patientAppointments;
}


// ==========================================
// Get Appointments By Doctor
// ==========================================

function getAppointmentsByDoctor(doctorId) {

    const doctorAppointments = appointments.filter(appointment => {
        return appointment.doctorId === doctorId;
    });

    return doctorAppointments;
}


// ==========================================
// Get Appointments Of Patient
// ==========================================

function getAppointmentsOfPatient(patientId) {
    return getAppointmentsByPatient(patientId);
}


// ==========================================
// Get Appointments Of Doctor
// ==========================================

function getAppointmentsOfDoctor(doctorId) {
    return getAppointmentsByDoctor(doctorId);
}


// ==========================================
// Get Appointments By Date
// ==========================================

function getAppointmentsByDate(date) {

    const dailyAppointments = appointments.filter(appointment => {
        return appointment.date === date;
    });

    return dailyAppointments;
}


// ==========================================
// Validate Appointment Status
// ==========================================

function isValidStatus(status) {

    const validStatuses = [
        "scheduled",
        "cancelled",
        "completed"
    ];

    return validStatuses.includes(status);
}


// ==========================================
// Get Appointments By Status
// ==========================================

function getAppointmentsByStatus(status) {

    if (!isValidStatus(status)) {
        console.log("Invalid appointment status.");
        return [];
    }

    const filteredAppointments = appointments.filter(appointment => {
        return appointment.status === status;
    });

    return filteredAppointments;
}


// ==========================================
// Reschedule Appointment
// ==========================================

function rescheduleAppointment(appointmentId, newDate, newTime) {

    // Validate required fields
    if (!validateRequiredFields([appointmentId, newDate, newTime])) {
        console.log("All rescheduling fields are required.");
        return;
    }

    // Find appointment
    const appointment = appointments.find(appointment => {
        return appointment.id === appointmentId;
    });

    if (!appointment) {
        console.log("Appointment not found.");
        return;
    }

    // Check appointment status
    if (appointment.status === "cancelled") {
        console.log("Cannot reschedule a cancelled appointment.");
        return;
    }

    // Validate new time
    if (!validateTime(newTime)) {
        console.log("Invalid time format. Use HH:MM.");
        return;
    }

    // Validate new date
    if (!validateDate(newDate)) {
        console.log("Invalid date.");
        return;
    }

    // Check doctor's availability
    const isAvailable = isDoctorAvailable(
        appointment.doctorId,
        newDate,
        newTime
    );

    if (!isAvailable) {
        console.log("Doctor is not available at the new date or time.");
        return;
    }

    // Check doctor conflict
    const doctorConflict = appointments.find(existing => {
        return existing.doctorId === appointment.doctorId &&
            existing.date === newDate &&
            existing.time === newTime &&
            existing.status === "scheduled" &&
            existing.id !== appointmentId;
    });

    if (doctorConflict) {
        console.log("Doctor is already booked at the new time.");
        return;
    }

    // Check patient conflict
    const patientConflict = appointments.find(existing => {
        return existing.patientId === appointment.patientId &&
            existing.date === newDate &&
            existing.time === newTime &&
            existing.status === "scheduled" &&
            existing.id !== appointmentId;
    });

    if (patientConflict) {
        console.log("Patient already has an appointment at the new time.");
        return;
    }

    // Update appointment date and time
    appointment.date = newDate;
    appointment.time = newTime;

    // Save changes
    writeJSON(appointmentsFilePath, appointments);

    console.log("Appointment rescheduled successfully!");
    console.log("New date:", appointment.date);
    console.log("New time:", appointment.time);
}


// ==========================================
// Export Functions
// ==========================================

export {
    bookAppointment,
    cancelAppointment,
    completeAppointment,
    rescheduleAppointment,
    getAllAppointments,
    getAppointmentById,
    getAppointmentsByPatient,
    getAppointmentsByDoctor,
    getAppointmentsOfPatient,
    getAppointmentsOfDoctor,
    getAppointmentsByDate,
    getAppointmentsByStatus
};
