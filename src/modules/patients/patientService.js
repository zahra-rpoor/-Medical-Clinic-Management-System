import path from "node:path";
import { fileURLToPath } from "node:url";

import { readJSON, writeJSON } from "../../utils/filemanager.js";
import { generateId } from "../../utils/idGenerator.js";

// =====================================
// File paths and data
// =====================================

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const patientsFilePath = path.join(
    __dirname,
    "../../data/patients.json"
);

let patients = readJSON(patientsFilePath);

// =====================================
// Save patients
// =====================================

function savePatients() {
    writeJSON(patientsFilePath, patients);
}

// =====================================
// Get all patients
// =====================================

export function getAllPatients() {
    return [...patients];
}

// =====================================
// Get patient by ID
// =====================================

export function getPatientById(patientId) {
    return patients.find(patient => {
        return patient.id === patientId;
    });
}

// =====================================
// Get active patients
// =====================================

export function getActivePatients() {
    return patients.filter(patient => {
        return patient.status === "active";
    });
}

// =====================================
// Validate patient information
// =====================================

function validatePatient(patient) {

    if (!patient.fullName || !patient.fullName.trim()) {
        throw new Error("Patient name is required.");
    }

    if (
        !Number.isInteger(Number(patient.age)) ||
        Number(patient.age) <= 0
    ) {
        throw new Error("Age must be a positive integer.");
    }

    if (!patient.phone || !patient.phone.trim()) {
        throw new Error("Phone number is required.");
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(patient.email)) {
        throw new Error("Invalid email address.");
    }
}

// =====================================
// Check duplicate information
// =====================================

function hasDuplicatePatient(phone, email, excludedId = null) {

    return patients.some(patient => {

        if (patient.id === excludedId) {
            return false;
        }

        return (
            patient.phone === phone ||
            patient.email.toLowerCase() === email.toLowerCase()
        );
    });
}

// =====================================
// Add new patient
// =====================================

export function addPatient(patientData) {

    const newPatientData = {
        fullName: patientData.fullName.trim(),
        age: Number(patientData.age),
        phone: patientData.phone.trim(),
        email: patientData.email.trim()
    };

    validatePatient(newPatientData);

    if (
        hasDuplicatePatient(
            newPatientData.phone,
            newPatientData.email
        )
    ) {
        throw new Error("Phone number or email already exists.");
    }

    const newPatient = {
        id: generateId("PAT", patients),
        ...newPatientData,
        status: "active"
    };

    patients.push(newPatient);

    savePatients();

    return newPatient;
}

// =====================================
// Update patient
// =====================================

export function updatePatient(patientId, updateData) {

    const patient = getPatientById(patientId);

    if (!patient) {
        throw new Error("Patient not found.");
    }

    const allowedFields = [
        "fullName",
        "age",
        "phone",
        "email"
    ];

    const updatedData = {};

    allowedFields.forEach(field => {

        if (updateData[field] !== undefined) {
            updatedData[field] = updateData[field];
        }
    });

    const updatedPatient = {
        ...patient,
        ...updatedData
    };

    updatedPatient.fullName =
        updatedPatient.fullName.trim();

    updatedPatient.phone =
        updatedPatient.phone.trim();

    updatedPatient.email =
        updatedPatient.email.trim();

    updatedPatient.age = Number(updatedPatient.age);

    validatePatient(updatedPatient);

    if (
        hasDuplicatePatient(
            updatedPatient.phone,
            updatedPatient.email,
            patientId
        )
    ) {
        throw new Error("Phone number or email already exists.");
    }

    Object.assign(patient, updatedData);

    patient.fullName = updatedPatient.fullName;
    patient.phone = updatedPatient.phone;
    patient.email = updatedPatient.email;
    patient.age = updatedPatient.age;

    savePatients();

    return patient;
}

// =====================================
// Deactivate patient
// =====================================

export function deactivatePatient(patientId) {

    const patient = getPatientById(patientId);

    if (!patient) {
        throw new Error("Patient not found.");
    }

    if (patient.status === "inactive") {
        throw new Error("Patient is already inactive.");
    }

    patient.status = "inactive";

    savePatients();

    return patient;
}

// =====================================
// Search patient by name
// =====================================

export function searchPatientByName(name) {

    return patients.filter(patient => {

        return patient.fullName
            .toLowerCase()
            .includes(name.toLowerCase());
    });
}

// =====================================
// Search patient by phone
// =====================================

export function searchPatientByPhone(phone) {

    return patients.filter(patient => {

        return patient.phone.includes(phone);
    });
}

// =====================================
// Filter patients by status
// =====================================

export function searchPatientByStatus(status) {

    return patients.filter(patient => {
        return patient.status === status;
    });
}

// =====================================
// Pagination
// =====================================

export function getPatientPaginated(page = 1, limit = 5) {

    if (
        !Number.isInteger(page) ||
        !Number.isInteger(limit) ||
        page < 1 ||
        limit < 1
    ) {
        throw new Error("Invalid pagination values.");
    }

    const totalPatients = patients.length;

    const totalPages = Math.ceil(totalPatients / limit);

    const startIndex = (page - 1) * limit;

    const paginatedPatients = patients.slice(
        startIndex,
        startIndex + limit
    );

    return {
        patients: paginatedPatients,
        currentPage: page,
        totalPages,
        totalPatients
    };
}

// =====================================
// Get patient profile
// =====================================

export function getPatientProfile(patientId) {

    const patient = getPatientById(patientId);

    if (!patient) {
        throw new Error("Patient not found.");
    }

    return {
        patientInfo: patient
    };
}

// =====================================
// Patient menu
// =====================================

export async function showPatientMenu(rl) {

    while (true) {

        console.log("\n========== Patient Management ==========");
        console.log("1. Register New Patient");
        console.log("2. View All Patients");
        console.log("3. Search Patient by ID");
        console.log("4. Search Patient by Name");
        console.log("5. Search Patient by Phone");
        console.log("6. Update Patient");
        console.log("7. Deactivate Patient");
        console.log("8. View Patient Profile");
        console.log("9. Back to Main Menu");

        const choice = await rl.question(
            "Please choose an option: "
        );

        try {

            switch (choice) {

                case "1": {

                    const fullName = await rl.question("Full name: ");
                    const age = await rl.question("Age: ");
                    const phone = await rl.question("Phone: ");
                    const email = await rl.question("Email: ");

                    const patient = addPatient({
                        fullName,
                        age,
                        phone,
                        email
                    });

                    console.log("\nPatient registered successfully!");
                    console.table([patient]);

                    break;
                }

                case "2": {

                    let page = 1;
                    const limit = 5;

                    while (true) {

                        const result = getPatientPaginated(page, limit);

                        console.log(
                            `\nPage ${result.currentPage} of ${result.totalPages}`
                        );

                        console.table(result.patients);

                        console.log("N. Next page");
                        console.log("P. Previous page");
                        console.log("B. Back");

                        const pageChoice = await rl.question(
                            "Choose an option: "
                        );

                        if (
                            pageChoice.toLowerCase() === "n" &&
                            page < result.totalPages
                        ) {
                            page++;
                        }
                        else if (
                            pageChoice.toLowerCase() === "p" &&
                            page > 1
                        ) {
                            page--;
                        }
                        else if (pageChoice.toLowerCase() === "b") {
                            break;
                        }
                        else {
                            console.log("Invalid choice.");
                        }
                    }

                    break;
                }

                case "3": {

                    const id = await rl.question("Enter patient ID: ");

                    const patient = getPatientById(id.trim());

                    if (!patient) {
                        console.log("Patient not found.");
                    } else {
                        console.table([patient]);
                    }

                    break;
                }

                case "4": {

                    const name = await rl.question("Enter patient name: ");

                    const results = searchPatientByName(name.trim());

                    console.table(results);

                    break;
                }

                case "5": {

                    const phone = await rl.question("Enter phone number: ");

                    const results = searchPatientByPhone(phone.trim());

                    console.table(results);

                    break;
                }

                case "6": {

                    const id = await rl.question("Enter patient ID: ");

                    const patient = getPatientById(id.trim());

                    if (!patient) {
                        console.log("Patient not found.");
                        break;
                    }

                    console.log("Leave a field empty to keep its current value.");

                    const fullName = await rl.question(
                        `Full name (${patient.fullName}): `
                    );

                    const age = await rl.question(
                        `Age (${patient.age}): `
                    );

                    const phone = await rl.question(
                        `Phone (${patient.phone}): `
                    );

                    const email = await rl.question(
                        `Email (${patient.email}): `
                    );

                    const updatedPatient = updatePatient(patient.id, {

                        fullName: fullName || patient.fullName,
                        age: age || patient.age,
                        phone: phone || patient.phone,
                        email: email || patient.email

                    });

                    console.log("Patient updated successfully.");
                    console.table([updatedPatient]);

                    break;
                }

                case "7": {

                    const id = await rl.question("Enter patient ID: ");

                    const patient = deactivatePatient(id.trim());

                    console.log("Patient deactivated successfully.");
                    console.table([patient]);

                    break;
                }

                case "8": {

                    const id = await rl.question("Enter patient ID: ");

                    const profile = getPatientProfile(id.trim());

                    console.log("\nPatient Profile:");
                    console.table([profile.patientInfo]);

                    break;
                }

                case "9":
                    return;

                default:
                    console.log("Invalid choice. Please try again.");
            }

        } catch (error) {

            console.log(`Error: ${error.message}`);

        }
    }
}
