import readline from "node:readline";
import {
  recordVisit,
  addPrescription,
  getRecordsOfPatient,
  searchRecordsByDiagnosis,
  getVisitSummary,
} from "./recordManager.js";

export function showRecordMenu(callback) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  console.log("\n=== Medical Records & Prescriptions Menu ===");
  console.log("1. Record a new visit");
  console.log("2. Add prescription");
  console.log("3. View patient medical history");
  console.log("4. Search records by diagnosis");
  console.log("5. Display visit summary");
  console.log("0. Back to main menu");

  rl.question("Choose an option: ", (choice) => {
    try {
      if (choice === "1") {
        rl.question("Appointment ID (e.g. APT-0001): ", (appointmentId) => {
          rl.question("Diagnosis: ", (diagnosis) => {
            rl.question("Notes (optional): ", (notes) => {
              try {
                const record = recordVisit(appointmentId, diagnosis, notes);
                console.log("\nMedical record created:", record);
              } catch (err) {
                console.log("\nError:", err.message);
              }
              rl.close();
              if (callback) callback();
            });
          });
        });
      } else if (choice === "2") {
        rl.question("Record ID (e.g. REC-0001): ", (recordId) => {
          rl.question("Medication name: ", (medication) => {
            rl.question("Dosage (e.g. 500mg): ", (dosage) => {
              rl.question("Duration in days: ", (days) => {
                try {
                  const updated = addPrescription(recordId, medication, dosage, days);
                  console.log("\nPrescription added:", updated);
                } catch (err) {
                  console.log("\nError:", err.message);
                }
                rl.close();
                if (callback) callback();
              });
            });
          });
        });
      } else if (choice === "3") {
        rl.question("Patient ID (e.g. PAT-0001): ", (patientId) => {
          const history = getRecordsOfPatient(patientId);
          console.log("\nPatient Medical History:", history);
          rl.close();
          if (callback) callback();
        });
      } else if (choice === "4") {
        rl.question("Enter diagnosis keyword: ", (keyword) => {
          const results = searchRecordsByDiagnosis(keyword);
          console.log("\nSearch Results:", results);
          rl.close();
          if (callback) callback();
        });
      } else if (choice === "5") {
        rl.question("Record ID (e.g. REC-0001): ", (recordId) => {
          try {
            const summary = getVisitSummary(recordId);
            console.log("\n=== Visit Summary ===");
            console.log(`Record ID: ${summary.recordId} | Date: ${summary.visitDate}`);
            console.log(`Patient: ${summary.patient.name} (${summary.patient.id})`);
            console.log(`Doctor: ${summary.doctor.name} (${summary.doctor.id})`);
            console.log(`Diagnosis: ${summary.diagnosis}`);
            console.log(`Notes: ${summary.notes || "None"}`);
            console.log("Prescriptions:", summary.prescriptions);
          } catch (err) {
            console.log("\nError:", err.message);
          }
          rl.close();
          if (callback) callback();
        });
      } else {
        rl.close();
        if (callback) callback();
      }
    } catch (error) {
      console.log("\nError:", error.message);
      rl.close();
      if (callback) callback();
    }
  });
}