
// ==========================================
// Appointment Management Service
// Medical Clinic Management System
// ==========================================

// Import required modules
import path from "node:path";
import { fileURLToPath } from "node:url";

// Import shared utilities
import { readJSON, writeJSON } from "../../utils/filemanager.js";
import { generateId } from "../../utils/idGenerator.js";

import {
    validateRequiredFields
} from "../../utils/validator.js";

// Import patient functions
import {
    getPatientById
} from "../patients/patientService.js";

// Import doctor and service functions
import {
    getDoctorById,
    getServiceById,
    getAllServices
} from "../doctors/doctors.js";

// Import shared schedule helper functions
import {
    isValidDate,
    isValidTime,
    isWithinDoctorWorkingHours,
    hasAppointmentConflict
} from "../../utils/dulHelper.js";


// ==========================================
// FILE PATH AND DATA
// ==========================================

// Get current file directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Appointment JSON file path
const appointmentsFilePath = path.join(
    __dirname,
    "../../data/appointments.json"
);

// Load appointments
const appointments = readJSON(appointmentsFilePath);


// ==========================================
// HELPER: SAVE APPOINTMENTS
// ==========================================

function saveAppointments() {
    writeJSON(appointmentsFilePath, appointments);
}


// ==========================================
// HELPER: CHECK APPOINTMENT CONFLICT
// ==========================================

function checkConflict(newAppointment, excludeAppointmentId = null) {

    try {
        const services = getAllServices();

        return hasAppointmentConflict(
            newAppointment,
            appointments,
            services,
            excludeAppointmentId
        );

    } catch (error) {
        console.error("Could not check appointment conflicts:", error.message);
        return null;
    }
}


// ==========================================
// 1. BOOK APPOINTMENT
// ==========================================

function bookAppointment(patientId, doctorId, serviceId, date, time) {

    // Check required fields
    if (!validateRequiredFields([
        patientId,
        doctorId,
        serviceId,
        date,
        time
    ])) {
        console.log("All appointment fields are required.");
        return null;
    }

    // Validate date
    if (!isValidDate(date)) {
        console.log("Invalid date. Use YYYY-MM-DD format.");
        return null;
    }

    // Validate time
    if (!isValidTime(time)) {
        console.log("Invalid time. Use HH:MM format.");
        return null;
    }

    // Check patient
    const patient = getPatientById(patientId);

    if (!patient) {
        console.log("Patient not found.");
        return null;
    }

    if (patient.status !== "active") {
        console.log("Patient is inactive. Appointment cannot be booked.");
        return null;
    }

    // Check doctor
    const doctor = getDoctorById(doctorId);

    if (!doctor) {
        console.log("Doctor not found.");
        return null;
    }

    if (doctor.status !== "active") {
        console.log("Doctor is inactive.");
        return null;
    }

    // Check service
    const service = getServiceById(serviceId);

    if (!service || service.status !== "active") {
        console.log("Service not found or inactive.");
        return null;
    }

    // Validate service duration
    if (!Number.isInteger(service.duration) || service.duration <= 0) {
        console.log("Service duration is invalid.");
        return null;
    }

    // Check doctor's working day and working hours
    const withinWorkingHours = isWithinDoctorWorkingHours(
        doctor,
        date,
        time,
        service.duration
    );

    if (!withinWorkingHours) {
        console.log("Doctor does not work at this date or time.");
        return null;
    }

    // Prepare appointment data for conflict checking
    const newAppointment = {
        id: generateId("APT", appointments),
        patientId,
        doctorId,
        serviceId,
        date,
        time,
        status: "scheduled"
    };

    // Check overlapping appointments
    const conflict = checkConflict(newAppointment);

    if (conflict === null) {
        console.log("Appointment could not be booked because conflict checking failed.");
        return null;
    }

    if (conflict) {
        console.log("Appointment conflict detected. Doctor or patient already has an overlapping appointment.");
        return null;
    }

    // Save appointment
    appointments.push(newAppointment);
    saveAppointments();

    console.log("Appointment booked successfully!");
    console.log(newAppointment);

    return newAppointment;
}


// ==========================================
// 2. CANCEL APPOINTMENT
// ==========================================

function cancelAppointment(appointmentId) {

    if (!validateRequiredFields([appointmentId])) {
        console.log("Appointment ID is required.");
        return false;
    }

    const appointment = getAppointmentById(appointmentId);

    if (!appointment) {
        console.log("Appointment not found.");
        return false;
    }

    if (appointment.status === "cancelled") {
        console.log("This appointment is already cancelled.");
        return false;
    }

    if (appointment.status === "completed") {
        console.log("A completed appointment cannot be cancelled.");
        return false;
    }

    if (appointment.status !== "scheduled") {
        console.log("Invalid appointment status.");
        return false;
    }

    appointment.status = "cancelled";

    saveAppointments();

    console.log("Appointment cancelled successfully!");

    return true;
}


// ==========================================
// 3. COMPLETE APPOINTMENT
// ==========================================

function completeAppointment(appointmentId) {

    if (!validateRequiredFields([appointmentId])) {
        console.log("Appointment ID is required.");
        return false;
    }

    const appointment = getAppointmentById(appointmentId);

    if (!appointment) {
        console.log("Appointment not found.");
        return false;
    }

    if (appointment.status === "cancelled") {
        console.log("Cannot complete a cancelled appointment.");
        return false;
    }

    if (appointment.status === "completed") {
        console.log("This appointment is already completed.");
        return false;
    }

    if (appointment.status !== "scheduled") {
        console.log("Invalid appointment status.");
        return false;
    }

    appointment.status = "completed";

    saveAppointments();

    console.log("Appointment completed successfully!");

    return true;
}


// ==========================================
// 4. GET ALL APPOINTMENTS
// ==========================================

function getAllAppointments() {
    return appointments;
}


// ==========================================
// 5. GET APPOINTMENT BY ID
// ==========================================

function getAppointmentById(appointmentId) {

    return appointments.find(appointment => {
        return appointment.id === appointmentId;
    });
}


// ==========================================
// 6. GET APPOINTMENTS BY PATIENT
// ==========================================

function getAppointmentsByPatient(patientId) {

    return appointments.filter(appointment => {
        return appointment.patientId === patientId;
    });
}


// ==========================================
// 7. GET APPOINTMENTS BY DOCTOR
// ==========================================

function getAppointmentsByDoctor(doctorId) {

    return appointments.filter(appointment => {
        return appointment.doctorId === doctorId;
    });
}


// ==========================================
// 8. GET APPOINTMENTS OF PATIENT
// ==========================================

function getAppointmentsOfPatient(patientId) {
    return getAppointmentsByPatient(patientId);
}


// ==========================================
// 9. GET APPOINTMENTS OF DOCTOR
// ==========================================

function getAppointmentsOfDoctor(doctorId) {
    return getAppointmentsByDoctor(doctorId);
}


// ==========================================
// 10. GET APPOINTMENTS BY DATE
// ==========================================

function getAppointmentsByDate(date) {

    if (!isValidDate(date)) {
        console.log("Invalid date. Use YYYY-MM-DD format.");
        return [];
    }

    return appointments.filter(appointment => {
        return appointment.date === date;
    });
}


// ==========================================
// 11. VALIDATE APPOINTMENT STATUS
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
// 12. GET APPOINTMENTS BY STATUS
// ==========================================

function getAppointmentsByStatus(status) {

    if (!isValidStatus(status)) {
        console.log("Invalid appointment status.");
        return [];
    }

    return appointments.filter(appointment => {
        return appointment.status === status;
    });
}


// ==========================================
// 13. RESCHEDULE APPOINTMENT
// ==========================================

function rescheduleAppointment(appointmentId, newDate, newTime) {

    // Validate required fields
    if (!validateRequiredFields([
        appointmentId,
        newDate,
        newTime
    ])) {
        console.log("All rescheduling fields are required.");
        return false;
    }

    // Find appointment
    const appointment = getAppointmentById(appointmentId);

    if (!appointment) {
        console.log("Appointment not found.");
        return false;
    }

    // Only scheduled appointments can be rescheduled
    if (appointment.status !== "scheduled") {
        console.log("Only scheduled appointments can be rescheduled.");
        return false;
    }

    // Validate new date
    if (!isValidDate(newDate)) {
        console.log("Invalid date. Use YYYY-MM-DD format.");
        return false;
    }

    // Validate new time
    if (!isValidTime(newTime)) {
        console.log("Invalid time. Use HH:MM format.");
        return false;
    }

    // Check doctor
    const doctor = getDoctorById(appointment.doctorId);

    if (!doctor || doctor.status !== "active") {
        console.log("Doctor not found or inactive.");
        return false;
    }

    // Check service
    const service = getServiceById(appointment.serviceId);

    if (!service || service.status !== "active") {
        console.log("Service not found or inactive.");
        return false;
    }

    // Validate service duration
    if (!Number.isInteger(service.duration) || service.duration <= 0) {
        console.log("Service duration is invalid.");
        return false;
    }

    // Check doctor's working day and hours
    const withinWorkingHours = isWithinDoctorWorkingHours(
        doctor,
        newDate,
        newTime,
        service.duration
    );

    if (!withinWorkingHours) {
        console.log("Doctor does not work at the new date or time.");
        return false;
    }

    // Prepare updated appointment for conflict checking
    const updatedAppointment = {
        ...appointment,
        date: newDate,
        time: newTime
    };

    // Check conflicts, excluding the current appointment
    const conflict = checkConflict(
        updatedAppointment,
        appointmentId
    );

    if (conflict === null) {
        console.log("Appointment could not be rescheduled because conflict checking failed.");
        return false;
    }

    if (conflict) {
        console.log("Appointment conflict detected. Doctor or patient already has an overlapping appointment.");
        return false;
    }

    // Update appointment
    appointment.date = newDate;
    appointment.time = newTime;

    saveAppointments();

    console.log("Appointment rescheduled successfully!");
    console.log("New date:", appointment.date);
    console.log("New time:", appointment.time);

    return true;
}


// ==========================================
// 14. APPOINTMENT MANAGEMENT MENU
// ==========================================

export async function showAppointmentMenu(rl) {

    while (true) {

        console.log("\n======= Appointments Management ======");
        console.log("1. Book Appointment");
        console.log("2. View All Appointments");
        console.log("3. Search Appointment by ID");
        console.log("4. View Appointments by Patient");
        console.log("5. View Appointments by Doctor");
        console.log("6. View Appointments by Date");
        console.log("7. View Appointments by Status");
        console.log("8. Cancel Appointment");
        console.log("9. Complete Appointment");
        console.log("10. Reschedule Appointment");
        console.log("11. Back to Main Menu");

        const choice = await rl.question("Choose an option: ");

        switch (choice) {

            case "1": {
                const patientId = await rl.question("Patient ID: ");
                const doctorId = await rl.question("Doctor ID: ");
                const serviceId = await rl.question("Service ID: ");
                const date = await rl.question("Date (YYYY-MM-DD): ");
                const time = await rl.question("Time (HH:MM): ");

                bookAppointment(
                    patientId.trim(),
                    doctorId.trim(),
                    serviceId.trim(),
                    date.trim(),
                    time.trim()
                );
                break;
            }

            case "2":
                console.table(getAllAppointments());
                break;

            case "3": {
                const id = await rl.question("Appointment ID: ");
                const appointment = getAppointmentById(id.trim());

                if (appointment) {
                    console.table([appointment]);
                } else {
                    console.log("Appointment not found.");
                }
                break;
            }

            case "4": {
                const patientId = await rl.question("Patient ID: ");
                console.table(getAppointmentsByPatient(patientId.trim()));
                break;
            }

            case "5": {
                const doctorId = await rl.question("Doctor ID: ");
                console.table(getAppointmentsByDoctor(doctorId.trim()));
                break;
            }

            case "6": {
                const date = await rl.question("Date (YYYY-MM-DD): ");
                console.table(getAppointmentsByDate(date.trim()));
                break;
            }

            case "7": {
                const status = await rl.question(
                    "Status (scheduled / cancelled / completed): "
                );
                console.table(getAppointmentsByStatus(status.trim()));
                break;
            }

            case "8": {
                const id = await rl.question("Appointment ID to cancel: ");
                cancelAppointment(id.trim());
                break;
            }

            case "9": {
                const id = await rl.question("Appointment ID to complete: ");
                completeAppointment(id.trim());
                break;
            }

            case "10": {
                const id = await rl.question("Appointment ID: ");
                const date = await rl.question("New date (YYYY-MM-DD): ");
                const time = await rl.question("New time (HH:MM): ");

                rescheduleAppointment(
                    id.trim(),
                    date.trim(),
                    time.trim()
                );
                break;
            }

            case "11":
                return;

            default:
                console.log("Invalid choice. Please try again.");
        }
    }
}



// ==========================================
// EXPORT FUNCTIONS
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
