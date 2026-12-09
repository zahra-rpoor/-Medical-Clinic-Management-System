
import {
    createBillFromAppointment,
    displayBill,
    recordPayment,
    getBillById,
    getBillsByPatientId,
    getUnpaidBills,
    getTotalOutstandingDebt,
    getAllBills
} from "./billingServices.js";


async function showBillingMenu(rl) {

    while (true) {

        console.log("\n======= Billing Management ======");
        console.log("1. Create Bill from Appointment");
        console.log("2. Record Payment");
        console.log("3. View Bill by ID");
        console.log("4. View Bills by Patient ID");
        console.log("5. View All Bills");
        console.log("6. View Outstanding Bills");
        console.log("7. View Total Outstanding Debt");
        console.log("0. Back to Main Menu");

        const choice = await rl.question("Choose an option: ");

        switch (choice) {

            // Create Bill
            case "1": {
                const appointmentId = await rl.question(
                    "Enter appointment ID: "
                );

                const discountInput = await rl.question(
                    "Enter discount percentage (default 0): "
                );

                const discountPercent = discountInput.trim() === ""
                    ? 0
                    : Number(discountInput);

                const result = createBillFromAppointment(
                    appointmentId,
                    discountPercent
                );

                if (typeof result === "string") {
                    console.log(result);
                } else if (result) {
                    console.log("Bill created successfully!");
                    displayBill(result.id);
                }

                break;
            }

            // Record Payment
            case "2": {
                const billId = await rl.question("Enter bill ID: ");

                const amount = Number(
                    await rl.question("Enter payment amount: ")
                );

                recordPayment(billId, amount);

                break;
            }

            // View Bill by ID
            case "3": {
                const billId = await rl.question("Enter bill ID: ");

                const bill = getBillById(billId);

                if (bill) {
                    displayBill(billId);
                } else {
                    console.log("Bill not found.");
                }

                break;
            }

            // View Bills by Patient ID
            case "4": {
                const patientId = Number(
                    await rl.question("Enter patient ID: ")
                );

                const patientBills = getBillsByPatientId(patientId);

                if (patientBills.length === 0) {
                    console.log("No bills found for this patient.");
                } else {
                    console.table(patientBills);
                }

                break;
            }

            // View All Bills
            case "5": {
                console.log("\n--- All Bills ---");

                console.table(getAllBills());

                break;
            }

            // View Outstanding Bills
            case "6": {
                console.log("\n--- Outstanding Bills ---");

                const outstandingBills = getUnpaidBills();

                console.table(outstandingBills);

                break;
            }

            // Total Outstanding Debt
            case "7": {
                const totalDebt = getTotalOutstandingDebt();

                console.log(
                    `Total Outstanding Debt: ${totalDebt}`
                );

                break;
            }

            case "0":
                return;

            default:
                console.log("Invalid choice. Please try again.");
        }
    }
}

export { showBillingMenu };
