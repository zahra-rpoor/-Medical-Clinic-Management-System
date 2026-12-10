import { getAllPatients } from "../patients/patientService.js";
import { getAllDoctors, getAllServices } from "../doctors/doctors.js";
import { getAllAppointments } from "../appointments/appointmentService.js";
import { getAllBills } from "../billing/billingServices.js";

import {
    getAppointmentReport,
    getDoctorReport,
    getServiceReport,
    getPatientReport,
    getBillingReport,
    getDoctorDailyWorkload,
    getDoctorWeeklyWorkload,
    getMostRequestedServices,
    getBusiestDays,
    getPatientsWithHighestDebt,
    getDoctorDailySchedule,
    getInactivePatientsWithoutRecentVisits
} from "./reportService.js";







async function showReportMenu(rl) {

    while (true) {

        console.log("\n======= Reports and Analytics ======");
        console.log("1. General Statistics");
        console.log("2. Doctor Workload");
        console.log("3. Most Requested Services and Busiest Days");
        console.log("4. Revenue and Outstanding Payments");
        console.log("5. Patients with Highest Outstanding Balances");
        console.log("6. Doctor Daily Schedule");
        console.log("7. Inactive Patients Without Recent Visits");
        console.log("0. Back to Main Menu");

        const choice = await rl.question("Choose a report: ");

        // Get the latest data from each module
        const patients = getAllPatients();
        const doctors = getAllDoctors();
        const services = getAllServices();
        const appointments = getAllAppointments();
        const bills = getAllBills();

        switch (choice) {

            // General Statistics
            case "1": {
                console.log("\n--- General Statistics ---");

                console.log("\nPatients:");
                console.table(getPatientReport(patients));

                console.log("\nDoctors:");
                console.table(getDoctorReport(doctors));

                console.log("\nServices:");
                console.table(getServiceReport(services));

                console.log("\nAppointments:");
                console.table(getAppointmentReport(appointments));

                break;
            }

            // Doctor Workload
            case "2": {
                console.log("\n--- Doctor Workload ---");
                console.log("1. Daily Workload");
                console.log("2. Weekly Workload");

                const workloadChoice = await rl.question(
                    "Choose workload type: "
                );

                if (workloadChoice === "1") {

                    const date = await rl.question(
                        "Enter date (YYYY-MM-DD): "
                    );

                    const workload = getDoctorDailyWorkload(
                        appointments,
                        date
                    );

                    console.log("\n--- Daily Doctor Workload ---");
                    console.table(workload);

                } else if (workloadChoice === "2") {

                    const startDate = await rl.question(
                        "Enter the starting date (YYYY-MM-DD): "
                    );

                    const workload = getDoctorWeeklyWorkload(
                        appointments,
                        startDate
                    );

                    console.log("\n--- Weekly Doctor Workload ---");
                    console.table(workload);

                } else {
                    console.log("Invalid choice.");
                }

                break;
            }

            // Most Requested Services and Busiest Days
            case "3": {
                console.log("\n--- Most Requested Services ---");

                const requestedServices = getMostRequestedServices(
                    appointments,
                    services
                );

                console.table(requestedServices);

                console.log("\n--- Busiest Days ---");

                const busiestDays = getBusiestDays(appointments);

                console.table(busiestDays);

                break;
            }

            // Revenue and Outstanding Payments
            case "4": {
                console.log("\n--- Billing Report ---");

                const billingReport = getBillingReport(bills);

                console.table(billingReport);

                break;
            }

            // Patients with Highest Outstanding Balances
  // Patients with Highest Outstanding Balances
case "5": {
    console.log("\n--- Patients with Highest Outstanding Balances ---");

    const highestDebtPatients = getPatientsWithHighestDebt(bills);

    const debtReport = highestDebtPatients.map(patientDebt => {
        const patient = patients.find(
            patient => patient.id === patientDebt.patientId
        );

        return {
            patientId: patientDebt.patientId,
            patientName: patient ? patient.fullName : "Unknown",
            outstandingBalance: patientDebt.balance
        };
    });

    console.table(debtReport);

    break;
}

            // Doctor Daily Schedule
            case "6": {
                console.log("\n--- Available Doctors ---");

                console.table(
                    doctors.map(doctor => ({
                        id: doctor.id,
                        name: doctor.name,
                        specialty: doctor.specialty
                    }))
                );

                const doctorId = Number(
                    await rl.question("Enter doctor ID: ")
                );

                const date = await rl.question(
                    "Enter date (YYYY-MM-DD): "
                );

                const dailySchedule = getDoctorDailySchedule(
                    doctorId,
                    date,
                    appointments,
                    doctors
                );

                console.log("\n--- Doctor Daily Schedule ---");
                console.table(dailySchedule);

                break;
            }

            // Inactive Patients
            case "7": {
                console.log("\n--- Inactive Patients Without Recent Visits ---");

                const monthsInput = await rl.question(
                    "Enter the number of months (default: 6): "
                );

                const months = monthsInput.trim() === ""
                    ? 6
                    : Number(monthsInput);

                if (!Number.isInteger(months) || months < 0) {
                    console.log("Please enter a valid number of months.");
                    break;
                }

                const inactivePatients =
                    getInactivePatientsWithoutRecentVisits(
                        patients,
                        appointments,
                        months
                    );

                console.table(inactivePatients);

                break;
            }

            case "0":
                return;

            default:
                console.log("Invalid choice. Please try again.");
        }
    }
}

export { showReportMenu };