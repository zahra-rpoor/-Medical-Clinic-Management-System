import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { showDoctorMenu } from "./modules/doctors/doctors.js";
import { showPatientMenu } from "./modules/patients/patientService.js";
import { showAppointmentMenu } from "./modules/appointments/appointmentService.js";
import { showRecordMenu } from "./modules/records/recordMenu.js";
import { showReportMenu } from "./modules/reports/reportMenu.js";
import { showBillingMenu } from "./modules/billing/billingMenu.js";
// =====================================
// Readline interface
// =====================================

const rl = readline.createInterface({
    input,
    output
});

// =====================================
// Main menu
// =====================================

async function showMainMenu() {

    while (true) {

        console.log("\n======= Medical Clinic Management System ======");
        console.log("Main Menu");

        console.log("1. Patients Management");
        console.log("2. Doctors Management");
        console.log("3. Appointments Management");
        console.log("4. Medical Records and Prescription");
        console.log("5. Billing");
        console.log("6. Reports");
        console.log("7. Exit");

        const choice = await rl.question(
            "Please choose an option: "
        );

        switch (choice) {

            case "1":

                await showPatientMenu(rl);

                break;

            case "2":
                 await showDoctorMenu(rl);
                
                 break;
            case "3":
                 await showAppointmentMenu(rl);


                break;

            case "4":
                  await showRecordMenu(rl);


                break;

            case "5":
                 await showBillingMenu(rl);

                break;

            case "6":
                 await showReportMenu(rl);

               
                break;

            case "7":

                console.log("Thank you for using our system!");

                rl.close();

                return;

            default:

                console.log("Invalid choice! Please try again.");
        }
    }
}

// =====================================
// Run application
// =====================================

showMainMenu().catch(error => {

    console.error("Application error:", error);

    rl.close();

});

