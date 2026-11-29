// Developer 5 - Billing Module

// 1. Bills Data

const bills = [];


// Bills

function creatBill (patientId, patientName,appointmentId, serviceName, serviceFee, discountPercent = 0) {

   // valid Patient Information
   if (!patientId || !patientName || !appointmentId || !serviceName) {
      console.log("Missing patient or appointment information.");
      return;
   }

   //invalid 
   if (typeof serviceFee !== "number" || !Number.isFinite(serviceFee) || serviceFee <= 0) {
      console.log("Invalid service fee.");
      return;
   }

   //valid
   if (typeof discountPercent !== "number" || !Number.isFinite (discountPercent) || discountPercent <0 || discountPercent > 100) {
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

   const discountAmount = serviceFee * (discountPercent / 100);
   const total = serviceFee - discountAmount;

   const newBill = {
      id: bills.length + 1,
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

   console.log("Bill created successfully.");
   return newBill;
}

// Display Bill

function displayBill(billId) {
   const bill = bills.find(billId => {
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
   if (typeof amount !== "number" || !Number.isFinite(amount) ||amount <= 0) {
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

   bill.amountPaid += amount;

   bill.remainingBalance = bill.total - bill.amountPaid;

   if (bill.remainingBalance === 0) {
      bill.paymentStatus = "paid";
   }
   else if (bill.amountPaid > 0) {
      bill.paymentStatus = "partial";
   }
   else {
      bill.paymentStatus = "unpaid";
   }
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

function getunpaidBills() {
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
   return totalDebt;
}

// Git All Bills

function getAllBills() {
   return bills;
}

// Export Functions

module.exports = {
   creatBill,
   displayBill,
   recordPayment,
   getBillById,
   getBillsByPatientId,
   hasOutstandingDebt,
   getunpaidBills,
   getTotalOutstandingDebt,
   getAllBills,
};