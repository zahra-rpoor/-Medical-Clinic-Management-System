// filemanager(ESModule)
import path from "node:path";
import { fileURLToPath } from "node:url";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
// Shared file manager 
import { readJSON, writeJson } from "../../utils/filemanager.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Patients JSON file path 
const patientsFilePath = path.join(
    __dirname,
    "../../data/patients.json"
);
const rl = readline.createInterface({
    input,
    output
});

// Array of patients objects
const patients = [
    {
        id: "PAT-0001",
        fullName: "Sara Mustamendi",
        age: 22,
        phone: "0789900300",
        email: "sara.m@gmail.com",
        status: "active"
    },
    {
        id: "PAT-0002",
        fullName: "Zahra Razaee",
        age: 42,
        phone: "0785500440",
        email: "zahra.r@gmail.com",
        status: "active"
    },
    {
        id: "PAT-0003",
        fullName: "Qasim Naeme",
        age: 32,
        phone: "0789700354",
        email: "qasim.n@gmail.com",
        status: "active"
    },
    {
        id: "PAT-0004",
        fullName: "Qasim Naeme",
        age: 32,
        phone: "0789700354",
        email: "qasim.n@gmail.com",
        status: "active"
    },
    {
        id: "PAT-0005",
        fullName: "Qasim Naeme",
        age: 32,
        phone: "0789700354",
        email: "qasim.n@gmail.com",
        status: "active"
    },
    {
        id: "PAT-0006",
        fullName: "Qasim Naeme",
        age: 32,
        phone: "0789700354",
        email: "qasim.n@gmail.com",
        status: "active"
    },
    {
        id: "PAT-0007",
        fullName: "Qasim Naeme",
        age: 32,
        phone: "0789700354",
        email: "qasim.n@gmail.com",
        status: "active"
    },
    {
        id: "PAT-0008",
        fullName: "Qasim Naeme",
        age: 32,
        phone: "0789700354",
        email: "qasim.n@gmail.com",
        status: "active"
    },
    {
        id: "PAT-0009",
        fullName: "Qasim Naeme",
        age: 32,
        phone: "0789700354",
        email: "qasim.n@gmail.com",
        status: "active"
    },
    {
        id: "PAT-0010",
        fullName: "Qasim Naeme",
        age: 32,
        phone: "0789700354",
        email: "qasim.n@gmail.com",
        status: "active"
    }
];
// The result of how object works 
console.log(patients[0].fullName);
console.log(patients.length);

// finding patient by id 
let patientId = "PAT-0001"
function getPatientById(patientId) {
    const patient = patients.find(patient => {
        return patient.id === patientId
    });
    return patient;
}

console.log(getPatientById(patientId))


// filtering active patients 
function getActivePatients() {
    return patients.filter(patient => patient.status === "active");
}
console.log(getActivePatients());

// function for adding new patient to the array 
const newItem = {
    id: "PAT-0050",
    fullName: "Yalda Ameri",
    age: 45,
    phone: "0788900300",
    email: "yalde.a@gmail.com",
    status: "active"
};

function addPatient(newPatient) {
    return patients.push(newPatient);
}
console.log(addPatient(newItem));
console.log(patients);

// Deactivating inactive patients 
function deactivatePatient(patientId) {
    const findPatient = patients.find(patient => patient.id === patientId);
    if (!findPatient) {
        console.log("Patient not found!");
        return null;
    }
    findPatient.status = "inactive";
    return findPatient;
}

console.log(deactivatePatient("PAT-0004"));
console.log(deactivatePatient("PAT-9999"));

// Assigning a new phone number for patient 
let newPhone = { phone: "0789900900" };

function updatePatient(patientId, updateData) {
    const findPatient = patients.find(patient => patient.id === patientId);
    if (!findPatient) {
        console.log("Patient not found!");
        return null;
    }
    Object.assign(findPatient, updateData);
    return findPatient;
}

console.log(updatePatient("PAT-0001", newPhone));

// getting all patients data 
function getAllPatients() {
    return patients;
}

console.log(getAllPatients());

// Pagination style with usage of startIndex = (page - 1) * limit
function getPatientPaginated(page, limit) {
    const startIndex = (page - 1) * limit;
    return patients.slice(startIndex, startIndex + limit);
}
console.log(getPatientPaginated(1, 5));
console.log(getPatientPaginated(2, 5));

let currentPage = 1;
const pageLimit = 5;

// paginated pages 
function showCurrentPage() {
    console.log(`Page ${currentPage}`);
    console.log(getPatientPaginated(currentPage, pageLimit));
}

function nextPage() {
    const totalPages = Math.ceil(patients.length / pageLimit);
    if (currentPage < totalPages) {
        currentPage++;
        showCurrentPage();
    } else {
        console.log("You are already on the last page!");
    }
}

function previousPage() {
    if (currentPage > 1) {
        currentPage--;
        showCurrentPage();
    } else {
        console.log("You are already on the first page!");
    }
}

showCurrentPage();
nextPage();
nextPage();
nextPage();
previousPage();

function searchPatientByName(name) {
    return patients.filter(patient =>
        patient.fullName.toLowerCase().includes(name.toLowerCase())
    );
}

function searchPatientByPhone(phone) {
    return patients.filter(patient =>
        String(patient.phone).includes(String(phone))
    );
}

console.log(searchPatientByName("zahra"));
console.log(searchPatientByPhone("078"));

function generateId (prefix, records){
    const existingNumbers  = records.map(record => {
        const number = Number(record.id.split("-")[1]);
        return number;
    })
    const maxNumber = Math.max(0, ...existingNumbers);
    const nextId = maxNumber + 1;
    return `${prefix}-${String(nextId).padStart(4, "0")}`;
}

// validation 
function validatePatient(patient) {
    if (!patient.fullName || patient.fullName.trim() === "") {
        return "Patient name is required!";
    }

    if (!patient.age || Number(patient.age) <= 0 || !Number.isFinite(Number(patient.age))) {
        return "Please enter a valid age!";
    }

    if (!patient.phone || String(patient.phone).trim() === "") {
        return "Phone number is required!";
    }

    if (!patient.email || !patient.email.includes("@")) {
        return "Please enter a valid email!";
    }

    return true;
}

// registering new patient 
function registerPatient(patient) {
    const validation = validatePatient(patient);

    if (validation !== true) {
        return validation;
    }

    const newPatient = {
        id: generateId(),
        fullName: patient.fullName.trim(),
        age: Number(patient.age),
        phone: patient.phone.trim(),
        email: patient.email.trim(),
        status: "active"
    };
    patients.push(newPatient);
    return newPatient;
}

async function promptNewPatient() {
    try {
        let patientName = await rl.question("Enter your full name: ");
        let patientAge = await rl.question("Enter your age: ");
        let patientPhone = await rl.question("Enter your phone: ");
        let patientEmail = await rl.question("Enter your email: ");

        const patient = {
            fullName: patientName,
            age: patientAge,
            phone: patientPhone,
            email: patientEmail
        };

        console.log(registerPatient(patient));
    } finally {
        rl.close();
    }
}

// promptNewPatient();


function getPatientProfile(patientId, appointments, bills) {
    const patient = patients.find(
        patient => patient.id === patientId
    );

    if (!patient) {
        return "Patient not found";
    }

    const today = new
    Date().toLocaleDateString("en-CA");

    const upcomingAppointments = 
    appointments.filter(appointment => appointment.patientId === patientId &&
        appointment.date >= today && appointment.status === "scheduled"
    );

    const patientsBills = bills.filter(
        bill => bill.patientId === patientId
    );

    const totalBill = patientsBills.reduce(
        (sum, bill) => sum + Number(bill.total), 0
    );

    const amountPaid = patientsBills.reduce(
        (sum, bill) => sum + Number(bill.amountPaid), 0
    );

    const remainingBalance = patientsBills.reduce(
        (sum, bill) => sum + Number(bill.remainingBalance), 0
    );

    // Returning complete patient profile 
    return {
        patientInfo: patient,
        upcomingAppointments,
        billingSummary: {
            totalBill,
            amountPaid,
            remainingBalance
        }
    };
}

export {
    getPatientById,
    getActivePatients,
    addPatient,
    deactivatePatient,
    updatePatient,
    getAllPatients,
    getPatientPaginated,
    showCurrentPage,
    nextPage,
    previousPage,
    searchPatientByName,
    searchPatientByPhone,
    generateId,
    validatePatient,
    registerPatient,
    promptNewPatient,
    getPatientProfile
}