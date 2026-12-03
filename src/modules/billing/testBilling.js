const billing = require("./billingService");

//Creat a bill with 20% discount

const bill = billing.creatBill(
    "PAT-001",
    "Zahra",
    "APT-001",
    "Consultation",
    1000,
    20
);
console.log(bill);