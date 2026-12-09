import { generateId } from "../../utils/idGenerator.js";
import { readJSON, writeJSON } from "../../utils/filemanager.js";
import { validateRequiredFields, validateTime } from "../../utils/validator.js";
          // Doctor Data
const doctors = readJSON("src/data/doctors.json", []);
// Validate doctor's working days
function isValidWorkingDays(workingDays) {
    const validDays = [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday"
    ];

    if (!Array.isArray(workingDays) || workingDays.length === 0) {
        return false;
    }

    const allDaysAreValid = workingDays.every(day =>
        validDays.includes(day)
    );

    const hasDuplicates = new Set(workingDays).size !== workingDays.length;

    return allDaysAreValid && !hasDuplicates;
}


// Validate doctor's information
function isValidDoctorData(doctorData) {
    if (!doctorData || typeof doctorData !== "object") {
        return false;
    }

    const requiredFieldsAreValid = validateRequiredFields([
        doctorData.name,
        doctorData.specialty
    ]);

    if (!requiredFieldsAreValid) {
        return false;
    }

    if (!isValidWorkingDays(doctorData.workingDays)) {
        return false;
    }

    if (!doctorData.workingHours) {
        return false;
    }

    const { start, end } = doctorData.workingHours;

    if (!validateTime(start) || !validateTime(end)) {
        return false;
    }

    return start < end;
}
  

      // Get All Doctors
export function getAllDoctors() {
    return doctors;
}

       //Search Doctor by id
export function getDoctorById(doctorId){
    return doctors.find(doctor => doctor.id === doctorId);
}

// Search Doctors by Name or specialty
export function searchDoctors(searchTerm) {
    const term = searchTerm.toLowerCase();

    return doctors.filter(doctor =>
        doctor.name.toLowerCase().includes(term) ||
        doctor.specialty.toLowerCase().includes(term)
    );
}

      // Update Doctor 

export function updateDoctor(doctorId, updatedData) {
    const doctor = doctors.find(doctor => doctor.id === doctorId);

    if (!doctor) {
        return false;
    }

    const updatedDoctor = {
        ...doctor,
        ...updatedData
    };

    if (!isValidDoctorData(updatedDoctor)) {
        return false;
    }

    Object.assign(doctor, updatedData);

    writeJSON("src/data/doctors.json", doctors);

    return true;
}



// Update Doctor Working Hours

export function setDoctorWorkingHours(doctorId, workingDays, start, end) {
    const doctor = doctors.find(doctor => doctor.id === doctorId);

    if (!doctor) {
        return false;
    }

    if (
        !isValidWorkingDays(workingDays) ||
        !validateTime(start) ||
        !validateTime(end) ||
        start >= end
    ) {
        return false;
    }

    doctor.workingDays = workingDays;

    doctor.workingHours = {
        start,
        end
    };

    writeJSON("src/data/doctors.json", doctors);

    return true;
}



// Get Doctor Weekly Schedule
export function getDoctorWeeklySchedule(doctorId) {
    const doctor = doctors.find(doctor => doctor.id === doctorId);

    if (!doctor) {
        return null;
    }

    return {
        doctorName: doctor.name,
        workingDays: doctor.workingDays,
        workingHours: doctor.workingHours
    };
}

// Check Doctor Availability
export function isDoctorAvailable(doctorId, date, time) {
    const doctor = doctors.find(doctor => doctor.id === doctorId);

    if (!doctor || doctor.status !== "active") {
        return false;
    }

    const appointmentDate = new Date(date);

    if (Number.isNaN(appointmentDate.getTime())) {
        return false;
    }

    const days = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday"
    ];

    const dayName = days[appointmentDate.getUTCDay()];

    if (!doctor.workingDays.includes(dayName)) {
        return false;
    }

    const startTime = doctor.workingHours.start;
    const endTime = doctor.workingHours.end;

    return time >= startTime && time < endTime;
}


        // Deactive Doctor
export function deactivateDoctor(doctorId) {
    const doctor = doctors.find(doctor => doctor.id === doctorId);

    if (!doctor) {
        return false;
    }

    doctor.status = "inactive"; 
    writeJSON("src/data/doctors.json", doctors);
    return true;
}

         // Service Data
const services = readJSON("src/data/services.json", []);
// Validate service information
function isValidServiceData(serviceData) {
    if (!serviceData || typeof serviceData !== "object") {
        return false;
    }

    const requiredFieldsAreValid = validateRequiredFields([
        serviceData.name
    ]);

    if (!requiredFieldsAreValid) {
        return false;
    }

    if (
        typeof serviceData.fee !== "number" ||
        !Number.isFinite(serviceData.fee) ||
        serviceData.fee <= 0
    ) {
        return false;
    }

    if (
        typeof serviceData.duration !== "number" ||
        !Number.isInteger(serviceData.duration) ||
        serviceData.duration <= 0
    ) {
        return false;
    }

    return true;
}



     // Add Service
     // Add Service
export function addService(serviceData) {

    if (!isValidServiceData(serviceData)) {
        return {
            success: false,
            message: "Invalid service information."
        };
    }

    const newService = {
        ...serviceData,
        id: generateId("SRV", services),
        status: "active"
    };

    services.push(newService);

    writeJSON("src/data/services.json", services);

    return {
        success: true,
        message: "Service added successfully.",
        service: newService
    };
}


     //Get All Services
export function getAllServices(){
    return services;
}
     // Search Service by Id
export function getServiceById(serviceId){
    return services.find(service => service.id === serviceId);
}

   // Update Service
export function updateService(serviceId, updatedData) {
    const service = services.find(service => service.id === serviceId);

    if (!service) return false;

    const updatedService = { ...service, ...updatedData };

    if (!isValidServiceData(updatedService)) return false;

    Object.assign(service, updatedData);

    writeJSON("src/data/services.json", services);

    return true;
}

// Deactivate Service
export function deactivateService(serviceId) {
    const service = services.find(service => service.id === serviceId);

    if (!service) {
        return false;
    }

    service.status = "inactive";
    writeJSON("src/data/services.json", services);
    return true;
}

        // Doctor Registration - Add Doctor 
// Doctor Registration - Add Doctor
export function addDoctor(doctorData) {

    if (!isValidDoctorData(doctorData)) {
        return {
            success: false,
            message: "Invalid doctor information."
        };
    }

    const newDoctor = {
        ...doctorData,
        id: generateId("DOC", doctors),
        status: "active"
    };

    doctors.push(newDoctor);

    writeJSON("src/data/doctors.json", doctors);

    return {
        success: true,
        message: "Doctor registered successfully.",
        doctor: newDoctor
    };
}


export async function showDoctorMenu(rl) {
    while (true) {
        console.log("\n===== Doctors Management =====");
        console.log("1. Register Doctor");
        console.log("2. View All Doctors");
        console.log("3. Search Doctor");
        console.log("4. Update Doctor");
        console.log("5. Set Doctor Working Hours");
        console.log("6. View Doctor Weekly Schedule");
        console.log("7. Deactivate Doctor");
        console.log("8. Service Management");
        console.log("9. Back to Main Menu");

        const choice = await rl.question("Choose an option: ");

        switch (choice) {
            case "1": {
                const name = await rl.question("Doctor name: ");
                const specialty = await rl.question("Specialty: ");
                const daysInput = await rl.question(
                    "Working days (separate with commas): "
                );
                const start = await rl.question("Start time (HH:MM): ");
                const end = await rl.question("End time (HH:MM): ");

                const workingDays = daysInput
                    .split(",")
                    .map(day => day.trim());

                const result = addDoctor({
                    name,
                    specialty,
                    workingDays,
                    workingHours: { start, end }
                });

                console.log(result.message);
                break;
            }

            case "2":
                console.table(getAllDoctors());
                break;

            case "3": {
                const term = await rl.question(
                    "Enter doctor name or specialty: "
                );

                const results = searchDoctors(term);

                if (results.length === 0) {
                    console.log("No doctors found.");
                } else {
                    console.table(results);
                }
                break;
            }

            case "4": {
                const id = await rl.question("Doctor ID: ");
                const doctor = getDoctorById(id);

                if (!doctor) {
                    console.log("Doctor not found.");
                    break;
                }

                const name = await rl.question(
                    `New name (${doctor.name}): `
                );
                const specialty = await rl.question(
                    `New specialty (${doctor.specialty}): `
                );

                const updatedData = {};

                if (name.trim()) updatedData.name = name;
                if (specialty.trim()) updatedData.specialty = specialty;

                if (Object.keys(updatedData).length === 0) {
                    console.log("No changes provided.");
                    break;
                }

                const success = updateDoctor(id, updatedData);

                console.log(
                    success
                        ? "Doctor updated successfully."
                        : "Invalid information. Update failed."
                );
                break;
            }

            case "5": {
                const id = await rl.question("Doctor ID: ");
                const daysInput = await rl.question(
                    "Working days (separate with commas): "
                );
                const start = await rl.question("New start time (HH:MM): ");
                const end = await rl.question("New end time (HH:MM): ");

                const workingDays = daysInput
                    .split(",")
                    .map(day => day.trim());

                const success = setDoctorWorkingHours(
                    id,
                    workingDays,
                    start,
                    end
                );

                console.log(
                    success
                        ? "Working hours updated successfully."
                        : "Invalid information or doctor not found."
                );
                break;
            }

            case "6": {
                const id = await rl.question("Doctor ID: ");
                const schedule = getDoctorWeeklySchedule(id);

                if (!schedule) {
                    console.log("Doctor not found.");
                } else {
                    console.log("\nWeekly Schedule:");
                    console.log("Doctor:", schedule.doctorName);
                    console.log("Working Days:", schedule.workingDays.join(", "));
                    console.log(
                        "Working Hours:",
                        `${schedule.workingHours.start} - ${schedule.workingHours.end}`
                    );
                }
                break;
            }

            case "7": {
                const id = await rl.question("Doctor ID: ");
                const success = deactivateDoctor(id);

                console.log(
                    success
                        ? "Doctor deactivated successfully."
                        : "Doctor not found."
                );
                break;
            }

            case "8":
                await showServiceMenu(rl);
                break;

            case "9":
                return;

            default:
                console.log("Invalid choice. Please try again.");
        }
    }
}

async function showServiceMenu(rl) {
    while (true) {
        console.log("\n===== Service Management =====");
        console.log("1. Add Service");
        console.log("2. View All Services");
        console.log("3. Update Service");
        console.log("4. Deactivate Service");
        console.log("5. Back to Doctors Menu");

        const choice = await rl.question("Choose an option: ");

        switch (choice) {
            case "1": {
                const name = await rl.question("Service name: ");
                const fee = Number(await rl.question("Service fee: "));
                const duration = Number(
                    await rl.question("Duration in minutes: ")
                );

                const result = addService({ name, fee, duration });
                console.log(result.message);
                break;
            }

            case "2":
                console.table(getAllServices());
                break;

            case "3": {
                const id = await rl.question("Service ID: ");
                const service = getServiceById(id);

                if (!service) {
                    console.log("Service not found.");
                    break;
                }

                const name = await rl.question(
                    `New name (${service.name}): `
                );
                const feeInput = await rl.question(
                    `New fee (${service.fee}): `
                );
                const durationInput = await rl.question(
                    `New duration (${service.duration}): `
                );

                const updatedData = {};

                if (name.trim()) updatedData.name = name;
                if (feeInput.trim()) updatedData.fee = Number(feeInput);
                if (durationInput.trim()) {
                    updatedData.duration = Number(durationInput);
                }

                if (Object.keys(updatedData).length === 0) {
                    console.log("No changes provided.");
                    break;
                }

                const success = updateService(id, updatedData);

                console.log(
                    success
                        ? "Service updated successfully."
                        : "Invalid information. Update failed."
                );
                break;
            }

            case "4": {
                const id = await rl.question("Service ID: ");
                const success = deactivateService(id);

                console.log(
                    success
                        ? "Service deactivated successfully."
                        : "Service not found."
                );
                break;
            }

            case "5":
                return;

            default:
                console.log("Invalid choice. Please try again.");
        }
    }
}



