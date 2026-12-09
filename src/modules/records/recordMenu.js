import {
    recordVisit,
    addPrescription,
    getRecordsOfPatient,
    searchRecordsByDiagnosis,
    getVisitSummary,
} from "./recordManager.js";

export async function showRecordMenu(rl) {
    while (true) {
        console.log("\n=== Medical Records & Prescriptions Menu ===");
        console.log("1. Record a new visit");
        console.log("2. Add prescription");
        console.log("3. View patient medical history");
        console.log("4. Search records by diagnosis");
        console.log("5. Display visit summary");
        console.log("0. Back to main menu");

        const choice = await rl.question("Choose an option: ");

        try {
            switch (choice) {
                case "1": {
                    const appointmentId = await rl.question("Appointment ID: ");
                    const diagnosis = await rl.question("Diagnosis: ");
                    const notes = await rl.question("Notes: ");

                    const record = recordVisit(
                        appointmentId,
                        diagnosis,
                        notes
                    );

                    console.log("Visit recorded successfully!");
                    console.log(record);
                    break;
                }

                case "2": {
                    const recordId = await rl.question("Record ID: ");
                    const medication = await rl.question("Medication: ");
                    const dosage = await rl.question("Dosage: ");
                    const durationDays = await rl.question("Duration (days): ");

                    const record = addPrescription(
                        recordId,
                        medication,
                        dosage,
                        durationDays
                    );

                    console.log("Prescription added successfully!");
                    console.log(record);
                    break;
                }

                case "3": {
                    const patientId = await rl.question("Patient ID: ");
                    const records = getRecordsOfPatient(patientId);

                    console.log(records);
                    break;
                }

                case "4": {
                    const keyword = await rl.question("Diagnosis keyword: ");
                    const results = searchRecordsByDiagnosis(keyword);

                    console.log(results);
                    break;
                }

                case "5": {
                    const recordId = await rl.question("Record ID: ");
                    const summary = getVisitSummary(recordId);

                    console.log(summary);
                    break;
                }

                case "0":
                    return;

                default:
                    console.log("Invalid option. Please try again.");
            }
        } catch (error) {
            console.log("Error:", error.message);
        }
    }
}