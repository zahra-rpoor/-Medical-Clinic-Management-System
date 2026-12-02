//Main application entry point
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

const rl = readline.createInterface({
    input,
    output
});

async function showMainMenu() {
    while (true) {
        console.log("\n======= Medical Clinic Management System ======");
        console.log("Main Menu");
        console.log("1. Patients Management");
        console.log("2. Doctors Management");
        console.log("3. Appointments Management");
        console.log("4. Medical records and prescription");
        console.log("5. Billing");
        console.log("6. Reports");
        console.log("7. Exit");
        const choice = await rl.question("Please choose an option: ");

        switch (choice) {
            case "1":
                console.log(`========== Patient Management ========
                    1. Register New Patient
                    2. View All Patients
                    3. Search Patient by ID
                    4. Search Patient by Name
                    5. Search Patient by Phone
                    6. Update Patient
                    7. Deactivate Patient
                    8. View Patient Profile
                    9. Back to Main Menu`);
                break;
            case "2":
                console.log("Doctors Management");
                break;
            case "3":
                console.log("Appointments Management");
                break;
            case "4":
                console.log("Medical records and prescription");
                break;
            case "5":
                console.log("Billing");
                break;
            case "6":
                console.log("Reports")
                break;
            case "7":
                console.log("Thank you for using our system!");
                rl.close();
                return;
            default:
                console.log("Invalid choice! Please try again.");
                break;
        }
    };

    }

showMainMenu();

