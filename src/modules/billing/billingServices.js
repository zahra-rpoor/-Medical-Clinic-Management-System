// Developer 5 - Billing Module

//import file manager
import{
   readJSON,
   writeJSON,
} from "../../utils/filemanager.js";

// ID generator
import{ generateId, } from"../../utils/idGenerator.js";

// validators
import{
   validateRequiredFields,
   validatePositiveNumber,
   validatePercentage,
} from "../../utils/validator.js";

//developer 2 Doctor & Services
import { getServiceById } from "../doctors/doctors.js";

//developer 3
import {getAllAppointments } from "../appointments/appointmentService.js";

//developer 1
import {getPatientById } from "../patients/patientService.js";

//Rond money to 2 decimal places
function roundMoney(amount) {
   return Math.round((amount + Number.EPSILON) * 100) /100;
}

// 1. Bills Data

const bills = readJSON("src/data/bills.json", []);


// Bills

function createBill (patientId, patientName,appointmentId, serviceName, serviceFee, discountPercent = 0) {

   // valid Patient Information
   if (!validateRequiredFields([
      patientId,
      patientName,
      appointmentId,
      serviceName
   ])) {
      console.log("Missing patient or appointment information.");
      return;
   }

   //Validate Service Fee
   if (!validatePositiveNumber(serviceFee)) {
      console.log("Invalid service fee.");
      return;
   }

   //validate discount percentage
   if (!validatePercentage(discountPercent)) {
      console.log("Invalid discount percentage.");
      return;
   }

   // Check Duplicate Bill
   const existingBill = bills.find(bill => {
      return bill.appointmentId === appointmentId;
   });
   if (existingBill) {
      console.log("A bill already exists for this appointment.")
      return;
   }

   const discountAmount = roundMoney(serviceFee * (discountPercent / 100));
   const total = roundMoney(serviceFee - discountAmount);

   const newBill = {
      id: generateId("BIL", bills),
      patientId: patientId,
      patientName: patientName,
      appointmentId: appointmentId,
      serviceName: serviceName,
      serviceFee: serviceFee,
      discountPercent: discountPercent,
      discountAmount: discountAmount,
      total: total,
      amountPaid: 0,
      remainingBalance: total, 
      paymentStatus: "unpaid",
   };

   bills.push(newBill);

   //save bills to JSON file
   writeJSON("src/data/bills.json", bills);

   console.log("Bill created successfully.");
   return newBill;
}

// creat bill form completed appointment
function createBillFromAppointment(appointmentId, discountPercent = 0) {
   // get all appointments
   const appoinments = getAllAppointments();

   //find the requested appointment
   const appoinment = appoinments.find(appointment => appoinment.id === appointmentId);

   if (!appoinment) {
      return "Appointment not found!";
   }
   //check appointment status
   if (appoinment.status !== "completed") {
      return "Bill can only be created for completed appointments!";
   }

   //check if a bill already exists for the appointment
   const existingBill = bills.find( bill => bill.appointmentId === appointmentId);
   if (existingBill) {
      return "A bill already exists for thes appointment!";
   }


   //get services information 
   const service = getServiceById(appoinment.serviceId);

   if (!service) {
      return "Service not found!"
   }
   if (service.status !== "active") {
      return "This service is not active!";
   }

//get patient information
const patient = getPatientById(appoinment.patientId);
if (!patient) {
   return "Patient not found!";
}

//get service fee
const serviceFee = service.fee;

//creat the bill
return createBill(
   appoinment.patientId,
   patient.fullName,
   appoinment.id,
   service.name,
   serviceFee,
   discountPercent
);
}

// Display Bill

function displayBill(billId) {
   const bill = bills.find(bill => {
      return bill.id === billId;
   });

   if (!bill) {
      console.log("Bill not found.");
      return;
   }

   console.log("================================");
   console.log("        PATIENT BILL            ");
   console.log("=================================");

   console.log("Patient:", bill.patientName);
   console.log("Patient ID:", bill.patientId);
   console.log("Appointment ID:", bill.appointmentId);
   console.log("Service:", bill.serviceName);
   console.log("Service Fee:", bill.serviceFee);
   console.log("Discount Percentage:", bill.discountPercent + "%");
   console.log("Discount Amount:", bill.discountAmount);
   console.log("Total:", bill.total);
   console.log("Amount Paid:", bill.amountPaid);
   console.log("Remaining Balance:", bill.remainingBalance);
   console.log("Payment Status:", bill.paymentStatus);

   console.log("===================================");
}

// Record Payment

function recordPayment(billId, amount) {
   const bill = bills.find(bill => {
      return bill.id === billId;
   });
   if (!bill) {
      console.log("Bill not found.");
      return;
   }
   if (!validatePositiveNumber(amount)) {
      console.log("Invalid payment amount.");
      return;
   }
   if (bill.paymentStatus === "paid") {
      console.log("Bill is already paid.");
      return;
   }
   if (amount > bill.remainingBalance) {
      console.log("Payment exceeds remaining balance.");
      return;
   }

   bill.amountPaid = roundMoney(bill.amountPaid + amount);

   bill.remainingBalance = roundMoney(bill.total - bill.amountPaid);

   if (bill.remainingBalance === 0) {
      bill.paymentStatus = "paid";
   }
   else if (bill.amountPaid > 0) {
      bill.paymentStatus = "partially paid";
   }
   else {
      bill.paymentStatus = "unpaid";
   }
   writeJSON("src/data/bills.json", bills)
   console.log("Payment recorded successfully.");
   return bill;
}

// Get Bill By ID

function getBillById(billId) {
   const bill = bills.find(bill => {
      return bill.id === billId;
   });
   return bill;
}

// Get bills By Patients ID

function getBillsByPatientId(patientId) {
   const patientBills = bills.filter(bill => {
      return bill.patientId === patientId;
   });
   return patientBills;
}


// Check Outstanding Debt

function hasOutstandingDebt (patientId) {
   const patientBills = bills.filter(bill =>{
      return bill.patientId === patientId;
   });

   const outstandingBills = patientBills.filter(bill => {
      return bill.remainingBalance > 0;
   });

   return outstandingBills.length > 0;
}
// Get Unpaid Bills

function getUnpaidBills() {
   const unpaidBills = bills.filter(bill => {
      return bill.paymentStatus !== "paid";
   });
   return unpaidBills;
}

// Calculate Total Outstanding Debt

function getTotalOutstandingDebt () {
   let totalDebt = 0;
   for (const bill of bills) {
      totalDebt += bill.remainingBalance; 
   }
   return roundMoney(totalDebt);
}

// Git All Bills

function getAllBills() {
   return [...bills];
}

// Export Functions

export  {
   displayBill,
   recordPayment,
   getBillById,
   getBillsByPatientId,
   hasOutstandingDebt,
   getUnpaidBills,
   getTotalOutstandingDebt,
   getAllBills,
   createBillFromAppointment,
};