 
import path from "node:path";
import { fileURLToPath } from "node:url";

import { readJSON, writeJSON } from "../../utils/filemanager.js";
import { generateId } from "../../utils/idGenerator.js";

// Get the current file directory in ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Patients JSON file path
const patientsFilePath = path.join(
    __dirname,
    "../../data/patients.json"
);

// Load patients from JSON file
let patients = readJSON(patientsFilePath);

// Save patients to JSON file
function savePatients() {
    writeJSON(patientsFilePath, patients);
}


// ==================================
// 1. Patient lookup functions
// ==================================

function getPatientById(patientId) {
    return patients.find(patient => patient.id === patientId);
}

function getActivePatients() {
    return patients.filter(patient => patient.status === "active");
}

function getAllPatients() {
    return [...patients];
}


// ==================================
// 2. Patient validation
// ==================================

function validatePatient(patient) {

    if (!patient.fullName || patient.fullName.trim() === "") {
        return "Patient name is required!";
    }

    const age = Number(patient.age);

    if (!Number.isInteger(age) || age <= 0) {
        return "Please enter a valid age!";
    }

    if (!patient.phone || String(patient.phone).trim() === "") {
        return "Phone number is required!";
    }

    if (!patient.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(patient.email)) {
        return "Please enter a valid email!";
    }

    return true;
}


// ==================================
// 3. Register a new patient
// ==================================

function registerPatient(patient) {

    const validation = validatePatient(patient);

    if (validation !== true) {
        return validation;
    }

    // Check for duplicate phone or email
    const duplicatePatient = patients.some(existingPatient =>
        existingPatient.phone === String(patient.phone).trim() ||
        existingPatient.email.toLowerCase() === patient.email.trim().toLowerCase()
    );

    if (duplicatePatient) {
        return "A patient with this phone number or email already exists!";
    }

    const newPatient = {
        id: generateId("PAT", patients),
        fullName: patient.fullName.trim(),
        age: Number(patient.age),
        phone: String(patient.phone).trim(),
        email: patient.email.trim().toLowerCase(),
        status: "active"
    };

    patients.push(newPatient);
    savePatients();

    return newPatient;
}


// ==================================
// 4. Deactivate a patient
// ==================================

function deactivatePatient(patientId) {

    const patient = getPatientById(patientId);

    if (!patient) {
        return "Patient not found!";
    }

    if (patient.status === "inactive") {
        return "This patient is already inactive!";
    }

    patient.status = "inactive";

    savePatients();

    return patient;
}


// ==================================
// 5. Update patient information
// ==================================

function updatePatient(patientId, updateData) {

    const patient = getPatientById(patientId);

    if (!patient) {
        return "Patient not found!";
    }

    // Only these fields can be updated
    const allowedFields = ["fullName", "age", "phone", "email"];

    const cleanUpdateData = {};

    for (const field of allowedFields) {
        if (updateData[field] !== undefined) {
            cleanUpdateData[field] = updateData[field];
        }
    }

    const updatedPatient = {
        ...patient,
        ...cleanUpdateData
    };

    const validation = validatePatient(updatedPatient);

    if (validation !== true) {
        return validation;
    }

    // Check duplicate phone or email, excluding this patient
    const duplicatePatient = patients.some(existingPatient =>
        existingPatient.id !== patientId &&
        (
            existingPatient.phone === String(updatedPatient.phone).trim() ||
            existingPatient.email.toLowerCase() === updatedPatient.email.trim().toLowerCase()
        )
    );

    if (duplicatePatient) {
        return "Another patient already uses this phone number or email!";
    }

    Object.assign(patient, {
        fullName: updatedPatient.fullName.trim(),
        age: Number(updatedPatient.age),
        phone: String(updatedPatient.phone).trim(),
        email: updatedPatient.email.trim().toLowerCase()
    });

    savePatients();

    return patient;
}


// ==================================
// 6. Patient pagination
// ==================================

let currentPage = 1;
const pageLimit = 5;

function getPatientPaginated(page, limit) {

    if (!Number.isInteger(page) || page < 1 ||
        !Number.isInteger(limit) || limit < 1) {
        return [];
    }

    const totalPages = Math.ceil(patients.length / limit);

    if (page > totalPages) {
        return [];
    }

    const startIndex = (page - 1) * limit;

    return patients.slice(startIndex, startIndex + limit);
}

function showCurrentPage() {

    const totalPages = Math.ceil(patients.length / pageLimit);

    return {
        page: currentPage,
        totalPages,
        patients: getPatientPaginated(currentPage, pageLimit)
    };
}

function nextPage() {

    const totalPages = Math.ceil(patients.length / pageLimit);

    if (currentPage < totalPages) {
        currentPage++;
    }

    return showCurrentPage();
}

function previousPage() {

    if (currentPage > 1) {
        currentPage--;
    }

    return showCurrentPage();
}


// ==================================
// 7. Patient search functions
// ==================================

function searchPatientByName(name) {

    if (!name || typeof name !== "string") {
        return [];
    }

    return patients.filter(patient =>
        patient.fullName.toLowerCase().includes(name.trim().toLowerCase())
    );
}

function searchPatientByPhone(phone) {

    if (!phone) {
        return [];
    }

    return patients.filter(patient =>
        patient.phone.includes(String(phone).trim())
    );
}

function searchPatientByStatus(status) {

    const validStatuses = ["active", "inactive"];

    if (!validStatuses.includes(status)) {
        return [];
    }

    return patients.filter(patient => patient.status === status);
}


// ==================================
// 8. Patient profile
// ==================================

function getPatientProfile(patientId) {

    const patient = getPatientById(patientId);

    if (!patient) {
        return "Patient not found!";
    }

    return {
        patientInfo: patient
    };
}


// ==================================
// 9. Export public functions
// ==================================

export {
    getPatientById,
    getActivePatients,
    getAllPatients,
    validatePatient,
    registerPatient,
    deactivatePatient,
    updatePatient,
    getPatientPaginated,
    showCurrentPage,
    nextPage,
    previousPage,
    searchPatientByName,
    searchPatientByPhone,
    searchPatientByStatus,
    getPatientProfile
};


async function showPatientMenu() {
   switch (patientChoice) {
    case "1":
        promptNewPatient();
        break;
    case "2":
        getAllPatients();
        break;
    case "3":
        const id = await rl.question("Enter patient ID: ");
        const result = getPatientById(id);
        console.log(result);
        break;
    case "4":
        

   }

}