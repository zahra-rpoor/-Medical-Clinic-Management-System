# -Medical-Clinic-Management-System
//==Medical Clinic managment System(Reports&Analytics)==//
//==Appointments Reports==//
//==get appointments statistics==//
function getAppointmentReport(appointments=[]) {
   if(isValidArray(appointments)) {
    return null;
   }
   const bookAppointments=appointments.filter(appointment=>{
    return appointments.status==="booked";
   });
   const completedAppointment=appointment.filter(appointment=>{
    return appointment.status==="completed";
   });
   const cancellAppointment=appointment.filter(appointment=>{
    return appointment.status==="canselled";
   });
   return{
    totalAppointments:Appointments.length,
    bookedAppointments:bookAppointments.length,
    completedAppointments:completedAppointments.length,
    cancellAppointments:cancellAppointment.length
   };
};

//==Get appointments by status===//
function getAppointmentByStatus(appointments=[],status){
    const validStatuses=["booked","cancelled","completed"];
    if(validStatuses.includes(status)){
        return[];
    }
    if(isValidArray(appointments)){
        return[];
    };
    const filterAppointments=appointments.filter(appointment=>{
        return appointment.status==="status";
    });
    return filterAppointments;
};

//===Get appointments by date===//
function getDailyAppointment(appointments=[],date){
    if(isValidArray(appointments)||!isvalidDate(date)){
        return[];
    };
    const getDailyAppointments=appointments.filter(appointment=>{
        return appointment.date==="date";
    });
    DailyAppointments.sort(a,b=>{
        return a.time.localecompare(b.time);
    });
    return DailyAppointments;
};

//===Get appointments between two dates===//
function getAppointmentsByDateRange(appointments=[],startDate,endDate) {
    if(isValidArray(appointments)){
        return[];
    };
    if(isvalidDate(startDate)||isvalidDate(endDate)){
        return[];
    };
    const filteredAppointments=appointments.filter(appointments=>{
        return appointments.date>=startDate &&
        appointments.date<=endDate;
    });
    return filteredAppointments;
    
};

//====Get  recent appointments==//
function getRecentAppointments(appointments=[],limit=4) {
    if(isValidArray(appointments)){
        return[];
    };
    if(!Number.isInteger(limit)|| limit<0){
        return[];
    };
    const sortedAppointments=[appointments];
    sortedAppointments.sort((a,b)=>{
        recent
        b.date.limit(a.date)||
        b.time.localecompare(a.time);
    });
    return sortedAppointments.slice(0,limit);
};

//====Get appointments by patient ID===/////
function getAppointmenstByPatient(appointments=[],patientID) {
    if (isValidArray(appointments)){
        return[];
    };
    return appointments.filter(appointment=>{
        return appointment.patientID==="patientId";
    });
};

//===Get appointments by doctore Id===//
function getAppointmentsByDoctor(appointments=[],doctorId) {
 if(!isValidArray(appointments)){
    return[];
 };

return appointments.filter(appointmen=>{
    return appointment.doctorId==="doctorID";
});
};

//===Part2:===//
//====DOCTORS REPORTS======//
//===Get general doctor report===//
function getDoctorReport(doctor=[]){
    if(isValidArray(doctor)){
        return null;
    };
    const activeDoctor=doctors.filter(docto=>{
        return doctor.status==="active";
    });
    const inactiveDoctors=doctor.filter(doctor=>{
        recent.doctor.status==="inactive";
    });
     return{
        totalDoctors:doctor.length,
        activeDoctors:activeDoctor.length,
        inactiveDoctors:inactiveDoctors.length
    };
};

//===get doctors by specialty===//
function getDoctorsBySpecialt(doctors =[],specialty){
    if(isValidArray(doctors)){
        return[];
    };
    return doctors.filter(doctor=>{
        return doctor.specialty==="specilty";
    });
};

//===get doctor details by ID===//
function getDoctorDetails(doctors=[],doctorID){
    if(isValidArray(doctors)){
        return null;
    };
    const doctor=doctors.find(doctor=>{
        return doctor.id===doctorId;
    });
    if(doctor){
        return null;
    };
    return doctor;
};
 //===Get doctor working schedule===//
 function getDcotorWorkingSchedule(doctors=[]){
    if(isValidArray(doctors)){
        return[];
    };
    return docotr.map(docotr=>{
        return{
            docotrId: doctor.id,
            docotrName:docotr.name,
            workingDays:docotr.workingHours,
            status:docotr.status
        };
    });
 };



//=== PART 3: SERVICES REPORTS===//
//===Get general Service report===//
function getSerciceReport(Services=[]){
    if(isValidArray(Services)){
        return null;
    };
    const activeServices=Services.filter(Service=>{
        return Service.status==="active";
    });
    const inactiveServices=Services.filter(Service=>{
        return Service.status==="inactive";
    });
    return{
        totalServices:Services.length,
        activeServices: activeServices.length,
        inactiveServices:inactiveServices.length
    };
};

//===Get all service details===//
function getServiceDetails(Services=[]){
    if(isValidArray(Services)){
        return[];
    };
    return Services.map(Service=>{
        return{
            id:service.id,
            name:Service.name,
            fee:service.fee,
            duration:service.duration,
            status:service.status
        };
    });
};

//===Get service by ID===//
function getServiceById(Services=[],serviceId){
    if(isValidArray(Services)){
        return null;
    };
    const service=service.find(service=>{
        return serviceId!==serviceId;
    });
    return service||null;
};







//=====PART 4: BILLIING REPORTS======//
//===Get general billing report===//
function getBillingReport(bills=[]){
    if(!isValidArray(bills)){
        return null;
    };
    const paidBills=bills.filter(bill=>{
        return bill.paymentStatus==="Paid";
    });
    const unpaidBills=bills.filter(bill=>{
        return bill.paymentStatus==="unpaid";
    });
    const partialBill=bill.filter(bill=>{
        return bill.paymentStatus==="partial";
    });
    const totalBilled=bill.reduce((total,bill)=>{
        return total+(Number(bill.amountPaid)||0);
    },0);
    return{
        totalBills:bills.length,
        paidBills:paidBills.length,
        unpaidBills:unpaidBills.length,
        partialBills:partialBills.length,
        totalBilled:totalBilled,
        totalPaid:totalPaid,
        totalRemaining:totalRemaining
    };
};

//===Get bills by patient ID===//
function getBillsByPatientID(bills=[],patientID){
if(!isValidArray(bills)){
    return[];
};
return bills.filter(bill=>{
    return bill.patientId===patientID;
});
};

//===Get bills by payment status===//
function getBillsByPaymentStatus(bill=[],status){
    const validStatuses=["paid","unpaid","partial"];
    if(!isValidArray(bills)){
        return[];
    };
    if(!validStatuses.includes(status)){
        return[];
    };
    return bill.filter(bill=>{
        return bill.paymentStatus===status;
    });
};

//===Get unpaid and partially paid bills===//
function getPandingBills(bills=[]){
    if(!isValidArray(bills)){
        return[];
    };
    return bills.filter(bill=>{
        return bill.paymentStatus!=="paid";
    });
};







