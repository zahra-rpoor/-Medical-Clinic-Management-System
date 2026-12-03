import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

import { showPatientMenu } from "./modules/patients/patientService.js";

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

                console.log("Doctors Management is not integrated yet.");

                break;

            case "3":

                console.log("Appointments Management is not integrated yet.");

                break;

            case "4":

                console.log("Medical Records Management is not integrated yet.");

                break;

            case "5":

                console.log("Billing Management is not integrated yet.");

                break;

            case "6":

                console.log("Reports Management is not integrated yet.");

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

