// ================================================
// Medical Clinic Management System
// Reports & Analytics - Developer 6
// ================================================


// ================================================
// SHARED VALIDATION HELPERS
// ================================================

// Check whether the provided value is an array
function isValidArray(data) {
    return Array.isArray(data);
};


// Check whether a date follows YYYY-MM-DD format
function isValidDate(date) {
    if (typeof date !== "string") {
        return false;
    };

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return false;
    };

    const parsedDate = new Date(`${date}T00:00:00Z`);

    return !Number.isNaN(parsedDate.getTime()) &&
        parsedDate.toISOString().slice(0, 10) === date;
};


// Get the beginning of a date in UTC
function getDateValue(date) {
    return new Date(`${date}T00:00:00Z`).getTime();
};


// Get the amount of a bill
function getBillTotal(bill) {
    return Number(bill.totalAmount ?? bill.total ?? 0);
};


// Get the amount already paid
function getAmountPaid(bill) {
    return Number(bill.amountPaid ?? 0);
};


// Calculate the remaining amount of a bill
function getRemainingAmount(bill) {
    return Math.max(0, getBillTotal(bill) - getAmountPaid(bill));
};


// ================================================
// PART 1: APPOINTMENT REPORTS
// ================================================


// Get general appointment statistics
export function getAppointmentReport(appointments = []) {

    if (!isValidArray(appointments)) {
        return null;
    };

    const scheduledAppointments = appointments.filter(appointment => {
        return appointment.status === "scheduled";
    });

    const completedAppointments = appointments.filter(appointment => {
        return appointment.status === "completed";
    });

    const cancelledAppointments = appointments.filter(appointment => {
        return appointment.status === "cancelled";
    });

    return {
        totalAppointments: appointments.length,
        scheduledAppointments: scheduledAppointments.length,
        completedAppointments: completedAppointments.length,
        cancelledAppointments: cancelledAppointments.length
    };
};


// Get appointments by status
export function getAppointmentsByStatus(appointments = [], status) {

    const validStatuses = ["scheduled", "completed", "cancelled"];

    if (!isValidArray(appointments) || !validStatuses.includes(status)) {
        return [];
    };

    return appointments.filter(appointment => {
        return appointment.status === status;
    });
};


// Get appointments of a specific date
export function getDailyAppointments(appointments = [], date) {

    if (!isValidArray(appointments) || !isValidDate(date)) {
        return [];
    };

    const dailyAppointments = appointments.filter(appointment => {
        return appointment.date === date;
    });

    return dailyAppointments.sort((a, b) => {
        return a.time.localeCompare(b.time);
    });
};


// Get appointments between two dates
export function getAppointmentsByDateRange(
    appointments = [],
    startDate,
    endDate
) {

    if (
        !isValidArray(appointments) ||
        !isValidDate(startDate) ||
        !isValidDate(endDate) ||
        startDate > endDate
    ) {
        return [];
    }

    return appointments.filter(appointment => {
        return (
            isValidDate(appointment.date) &&
            appointment.date >= startDate &&
            appointment.date <= endDate
        );
    });
};


// Get the most recent appointments
export function getRecentAppointments(appointments = [], limit = 4) {

    if (
        !isValidArray(appointments) ||
        !Number.isInteger(limit) ||
        limit < 0
    ) {
        return [];
    };

    const sortedAppointments = [...appointments];

    sortedAppointments.sort((a, b) => {
        const dateComparison = b.date.localeCompare(a.date);

        if (dateComparison !== 0) {
            return dateComparison;
        };

        return b.time.localeCompare(a.time);
    });

    return sortedAppointments.slice(0, limit);
};


// Get appointments by patient ID
export function getAppointmentsByPatient(appointments = [], patientId) {

    if (!isValidArray(appointments) || !patientId) {
        return [];
    };

    return appointments.filter(appointment => {
        return appointment.patientId === patientId;
    });
};


// Get appointments by doctor ID
export function getAppointmentsByDoctor(appointments = [], doctorId) {

    if (!isValidArray(appointments) || !doctorId) {
        return [];
    }

    return appointments.filter(appointment => {
        return appointment.doctorId === doctorId;
    });
};


// ================================================
// PART 2: DOCTOR REPORTS
// ================================================


// Get general doctor statistics
export function getDoctorReport(doctors = []) {

    if (!isValidArray(doctors)) {
        return null;
    };

    const activeDoctors = doctors.filter(doctor => {
        return doctor.status === "active";
    });

    const inactiveDoctors = doctors.filter(doctor => {
        return doctor.status === "inactive";
    });

    return {
        totalDoctors: doctors.length,
        activeDoctors: activeDoctors.length,
        inactiveDoctors: inactiveDoctors.length
    };
};


// Get doctors by specialty
export function getDoctorsBySpecialty(doctors = [], specialty) {

    if (!isValidArray(doctors) || !specialty) {
        return [];
    }

    return doctors.filter(doctor => {
        return doctor.specialty?.toLowerCase() === specialty.toLowerCase();
    });
};


// Get doctor details by ID
export function getDoctorDetails(doctors = [], doctorId) {

    if (!isValidArray(doctors) || !doctorId) {
        return null;
    }

    return doctors.find(doctor => {
        return doctor.id === doctorId;
    }) || null;
};


// Get doctors' working schedules
export function getDoctorWorkingSchedules(doctors = []) {

    if (!isValidArray(doctors)) {
        return [];
    }

    return doctors.map(doctor => {
        return {
            doctorId: doctor.id,
            doctorName: doctor.name,
            workingDays: doctor.workingDays,
            workingHours: doctor.workingHours,
            status: doctor.status
        };
    });
};


// Get appointment workload of each doctor for a specific date
export function getDoctorDailyWorkload(appointments = [], date) {

    if (!isValidArray(appointments) || !isValidDate(date)) {
        return [];
    }

    const dailyAppointments = getDailyAppointments(appointments, date);

    const workload = {};

    dailyAppointments.forEach(appointment => {

        if (appointment.status === "cancelled") {
            return;
        }

        if (!workload[appointment.doctorId]) {
            workload[appointment.doctorId] = 0;
        }

        workload[appointment.doctorId]++;
    });

    return Object.entries(workload).map(([doctorId, totalAppointments]) => {
        return {
            doctorId,
            totalAppointments
        };
    });
};


// Get appointment workload of each doctor for a specific week
export function getDoctorWeeklyWorkload(appointments = [], startDate) {

    if (!isValidArray(appointments) || !isValidDate(startDate)) {
        return [];
    }

    const start = getDateValue(startDate);
    const end = start + (6 * 24 * 60 * 60 * 1000);

    const weeklyAppointments = appointments.filter(appointment => {

        if (!isValidDate(appointment.date)) {
            return false;
        }

        const appointmentDate = getDateValue(appointment.date);

        return (
            appointmentDate >= start &&
            appointmentDate <= end &&
            appointment.status !== "cancelled"
        );
    });

    const workload = {};

    weeklyAppointments.forEach(appointment => {

        if (!workload[appointment.doctorId]) {
            workload[appointment.doctorId] = 0;
        }

        workload[appointment.doctorId]++;
    });

    return Object.entries(workload).map(([doctorId, totalAppointments]) => {
        return {
            doctorId,
            totalAppointments
        };
    });
};


// ================================================
// PART 3: SERVICE REPORTS
// ================================================


// Get general service statistics
export function getServiceReport(services = []) {

    if (!isValidArray(services)) {
        return null;
    }

    const activeServices = services.filter(service => {
        return service.status === "active";
    });

    const inactiveServices = services.filter(service => {
        return service.status === "inactive";
    });

    return {
        totalServices: services.length,
        activeServices: activeServices.length,
        inactiveServices: inactiveServices.length
    };
};


// Get all service details
export function getServiceDetails(services = []) {

    if (!isValidArray(services)) {
        return [];
    }

    return services.map(service => {
        return {
            id: service.id,
            name: service.name,
            fee: service.fee,
            duration: service.duration,
            status: service.status
        };
    });
};


// Get service by ID
export function getServiceById(services = [], serviceId) {

    if (!isValidArray(services) || !serviceId) {
        return null;
    }

    return services.find(service => {
        return service.id === serviceId;
    }) || null;
};


// Get the most requested services
export function getMostRequestedServices(
    appointments = [],
    services = []
) {

    if (!isValidArray(appointments) || !isValidArray(services)) {
        return [];
    }

    const serviceCounts = {};

    appointments.forEach(appointment => {

        if (
            appointment.status === "cancelled" ||
            !appointment.serviceId
        ) {
            return;
        }

        serviceCounts[appointment.serviceId] =
            (serviceCounts[appointment.serviceId] || 0) + 1;
    });

    return services.map(service => {
        return {
            serviceId: service.id,
            serviceName: service.name,
            totalAppointments: serviceCounts[service.id] || 0
        };
    }).sort((a, b) => {
        return b.totalAppointments - a.totalAppointments;
    });
};


// ================================================
// PART 4: BILLING REPORTS
// ================================================


// Get general billing statistics
export function getBillingReport(bills = []) {

    if (!isValidArray(bills)) {
        return null;
    }

    const paidBills = bills.filter(bill => {
        return bill.paymentStatus === "paid";
    });

    const unpaidBills = bills.filter(bill => {
        return bill.paymentStatus === "unpaid";
    });

    const partialBills = bills.filter(bill => {
        return bill.paymentStatus === "partially paid"
    });

    const totalBilled = bills.reduce((total, bill) => {
        return total + getBillTotal(bill);
    }, 0);

    const totalPaid = bills.reduce((total, bill) => {
        return total + getAmountPaid(bill);
    }, 0);

    const totalRemaining = bills.reduce((total, bill) => {
        return total + getRemainingAmount(bill);
    }, 0);

    return {
        totalBills: bills.length,
        paidBills: paidBills.length,
        unpaidBills: unpaidBills.length,
        partialBills: partialBills.length,
        totalBilled,
        totalPaid,
        totalRemaining
    };
};


// Get bills by patient ID
export function getBillsByPatientId(bills = [], patientId) {

    if (!isValidArray(bills) || !patientId) {
        return [];
    }

    return bills.filter(bill => {
        return bill.patientId === patientId;
    });
};


// Get bills by payment status
export function getBillsByPaymentStatus(bills = [], status) {

    const validStatuses = ["paid", "unpaid", "partially paid"];

    if (!isValidArray(bills) || !validStatuses.includes(status)) {
        return [];
    }

    return bills.filter(bill => {
        return bill.paymentStatus === status;
    });
};


// Get unpaid and partially paid bills
export function getPendingBills(bills = []) {

    if (!isValidArray(bills)) {
        return [];
    }

    return bills.filter(bill => {
        return (
            bill.paymentStatus === "unpaid" ||
            bill.paymentStatus === "partially paid"
        );
    });
};


// Get patients with the highest outstanding balances
export function getPatientsWithHighestDebt(bills = [], limit = 5) {

    if (
        !isValidArray(bills) ||
        !Number.isInteger(limit) ||
        limit < 0
    ) {
        return [];
    }

    const patientDebts = {};

    bills.forEach(bill => {

        if (!bill.patientId) {
            return;
        }

        patientDebts[bill.patientId] =
            (patientDebts[bill.patientId] || 0) +
            getRemainingAmount(bill);
    });

    return Object.entries(patientDebts)
        .map(([patientId, outstandingBalance]) => {
            return {
                patientId,
                outstandingBalance
            };
        })
        .filter(patient => patient.outstandingBalance > 0)
        .sort((a, b) => {
            return b.outstandingBalance - a.outstandingBalance;
        })
        .slice(0, limit);
};


// ================================================
// PART 5: PATIENT REPORTS
// ================================================


// Get general patient statistics
export function getPatientReport(patients = []) {

    if (!isValidArray(patients)) {
        return null;
    }

    const activePatients = patients.filter(patient => {
        return patient.status === "active";
    });

    const inactivePatients = patients.filter(patient => {
        return patient.status === "inactive";
    });

    return {
        totalPatients: patients.length,
        activePatients: activePatients.length,
        inactivePatients: inactivePatients.length
    };
};


// Get inactive patients who have had no completed visits
// within the specified number of months
export function getInactivePatientsWithoutRecentVisits(
    patients = [],
    appointments = [],
    months = 6,
    referenceDate = new Date().toISOString().slice(0, 10)
) {

    if (
        !isValidArray(patients) ||
        !isValidArray(appointments) ||
        !Number.isInteger(months) ||
        months < 0 ||
        !isValidDate(referenceDate)
    ) {
        return [];
    }

    const reference = new Date(`${referenceDate}T00:00:00Z`);
    const cutoffDate = new Date(reference);

    cutoffDate.setUTCMonth(cutoffDate.getUTCMonth() - months);

    const cutoff = cutoffDate.getTime();

    return patients.filter(patient => {

        if (patient.status !== "inactive") {
            return false;
        }

        const completedVisits = appointments.filter(appointment => {

            return (
                appointment.patientId === patient.id &&
                appointment.status === "completed" &&
                isValidDate(appointment.date)
            );
        });

        if (completedVisits.length === 0) {
            return true;
        }

        const latestVisit = completedVisits.reduce((latest, appointment) => {

            return Math.max(
                latest,
                getDateValue(appointment.date)
            );

        }, 0);

        return latest < cutoff;
    });
};


// ================================================
// PART 6: DAILY SCHEDULE REPORT
// ================================================


// Get the daily schedule of a specific doctor
export function getDoctorDailySchedule(
    doctorId,
    date,
    appointments = [],
    doctors = []
) {

    if (
        !doctorId ||
        !isValidDate(date) ||
        !isValidArray(appointments) ||
        !isValidArray(doctors)
    ) {
        return null;
    }

    const doctor = doctors.find(doctor => {
        return doctor.id === doctorId;
    });

    if (!doctor) {
        return null;
    }

    const dailyAppointments = appointments.filter(appointment => {

        return (
            appointment.doctorId === doctorId &&
            appointment.date === date &&
            appointment.status !== "cancelled"
        );

    }).sort((a, b) => {
        return a.time.localeCompare(b.time);
    });

    return {
        doctorId: doctor.id,
        doctorName: doctor.name,
        date,
        totalAppointments: dailyAppointments.length,
        appointments: dailyAppointments
    };
};


// ================================================
// PART 7: BUSIEST DAYS REPORT
// ================================================


// Get the busiest days based on appointment count
export function getBusiestDays(appointments = []) {

    if (!isValidArray(appointments)) {
        return [];
    }

    const dailyCounts = {};

    appointments.forEach(appointment => {

        if (
            appointment.status === "cancelled" ||
            !isValidDate(appointment.date)
        ) {
            return;
        }

        dailyCounts[appointment.date] =
            (dailyCounts[appointment.date] || 0) + 1;
    });

    return Object.entries(dailyCounts)
        .map(([date, totalAppointments]) => {
            return {
                date,
                totalAppointments
            };
        })
        .sort((a, b) => {
            return b.totalAppointments - a.totalAppointments;
        });
};