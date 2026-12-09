/*

Schedule Helper
Medical Clinic Management System

Shared utility for:

Today's date

Date validation and formatting

Date calculations

Time calculations

Generating appointment slots

Checking doctor's working days and hours

Detecting appointment conflicts

Finding available appointment slots


Doctor structure:
{
id: "DOC-0001",
name: "Dr. Ahmad",
status: "active",
workingDays: ["Monday", "Tuesday", "Wednesday"],
workingHours: {
start: "08:00",
end: "16:00"
}
}

Service structure:
{
id: "SRV-0001",
name: "General Consultation",
duration: 30,
status: "active"
}

Appointment structure:
{
id: "APT-0001",
patientId: "PAT-0001",
doctorId: "DOC-0001",
serviceId: "SRV-0001",
date: "2026-12-03",
time: "10:00",
status: "scheduled"
}
*/

// =======================================================
// 1. DATE FUNCTIONS
// =======================================================

// Get today's date in YYYY-MM-DD format
export function getTodayDate() {

const today = new Date();  

return formatDate(today);

};

// Validate a date in YYYY-MM-DD format
export function isValidDate(date) {

if (typeof date !== "string") {  
    return false;  
}  

const datePattern = /^\d{4}-\d{2}-\d{2}$/;  

if (!datePattern.test(date)) {  
    return false;  
}  

const [year, month, day] = date.split("-").map(Number);  

const parsedDate = new Date(year, month - 1, day);  

return (  
    parsedDate.getFullYear() === year &&  
    parsedDate.getMonth() === month - 1 &&  
    parsedDate.getDate() === day  
);

};

// Format a date as YYYY-MM-DD
export function formatDate(date) {

const dateObject =  
    date instanceof Date ? date : new Date(date);  

if (Number.isNaN(dateObject.getTime())) {  
    throw new Error("Invalid date.");  
}  

const year = dateObject.getFullYear();  

const month = String(  
    dateObject.getMonth() + 1  
).padStart(2, "0");  

const day = String(  
    dateObject.getDate()  
).padStart(2, "0");  

return `${year}-${month}-${day}`;

};

// Format a date for displaying in menus and reports
// Output example: 03/12/2026
export function formatDateForDisplay(date) {

if (!isValidDate(date)) {  
    throw new Error("Invalid date. Use YYYY-MM-DD.");  
}  

const [year, month, day] = date.split("-");  

return `${day}/${month}/${year}`;

};

// Get the weekday name of a date
export function getDayName(date) {

if (!isValidDate(date)) {  
    throw new Error("Invalid date. Use YYYY-MM-DD.");  
}  

const [year, month, day] = date.split("-").map(Number);  

const dateObject = new Date(year, month - 1, day);  

return dateObject.toLocaleDateString("en-US", {  
    weekday: "long"  
});

};

// Add or subtract days from a date
export function addDays(date, numberOfDays) {

if (!isValidDate(date)) {  
    throw new Error("Invalid date. Use YYYY-MM-DD.");  
}  

if (!Number.isInteger(numberOfDays)) {  
    throw new Error("Number of days must be an integer.");  
}  

const [year, month, day] = date.split("-").map(Number);  

const dateObject = new Date(year, month - 1, day);  

dateObject.setDate(dateObject.getDate() + numberOfDays);  

return formatDate(dateObject);

};

// Get the Monday and Sunday of a date's week
export function getWeekRange(date) {

if (!isValidDate(date)) {  
    throw new Error("Invalid date. Use YYYY-MM-DD.");  
}  

const [year, month, day] = date.split("-").map(Number);  

const dateObject = new Date(year, month - 1, day);  

const dayOfWeek = dateObject.getDay();  

// Convert Sunday (0) to 7  
const differenceToMonday =  
    dayOfWeek === 0 ? -6 : 1 - dayOfWeek;  

const monday = addDays(date, differenceToMonday);  
const sunday = addDays(monday, 6);  

return {  
    startDate: monday,  
    endDate: sunday  
};

};

// Check whether a date falls inside a date range
export function isDateInRange(date, startDate, endDate) {

if (  
    !isValidDate(date) ||  
    !isValidDate(startDate) ||  
    !isValidDate(endDate)  
) {  
    return false;  
}  

if (startDate > endDate) {  
    return false;  
}  

return date >= startDate && date <= endDate;

};

// =======================================================
// 2. TIME FUNCTIONS
// =======================================================

// Validate time in 24-hour HH:mm format
export function isValidTime(time) {

if (typeof time !== "string") {  
    return false;  
}  

const timePattern = /^([01]\d|2[0-3]):([0-5]\d)$/;  

return timePattern.test(time);

};

// Convert HH:mm into total minutes
// Example: 09:30 becomes 570
export function timeToMinutes(time) {

if (!isValidTime(time)) {  
    throw new Error("Invalid time. Use HH:mm.");  
}  

const [hours, minutes] = time.split(":").map(Number);  

return hours * 60 + minutes;

};

// Convert total minutes into HH:mm
// Example: 570 becomes 09:30
export function minutesToTime(totalMinutes) {

if (  
    !Number.isInteger(totalMinutes) ||  
    totalMinutes < 0 ||  
    totalMinutes > 1439  
) {  
    throw new Error("Invalid total minutes.");  
}  

const hours = Math.floor(totalMinutes / 60);  
const minutes = totalMinutes % 60;  

return (  
    String(hours).padStart(2, "0") +  
    ":" +  
    String(minutes).padStart(2, "0")  
);

};

// Add minutes to a time
export function addMinutesToTime(time, durationMinutes) {

if (!isValidTime(time)) {  
    throw new Error("Invalid time. Use HH:mm.");  
}  

if (  
    !Number.isInteger(durationMinutes) ||  
    durationMinutes <= 0  
) {  
    throw new Error("Duration must be a positive integer.");  
}  

const result = timeToMinutes(time) + durationMinutes;  

if (result > 1440) {  
    throw new Error("The resulting time exceeds the day.");  
}  

// 24:00 is not a valid HH:mm time  
if (result === 1440) {  
    return "24:00";  
}  

return minutesToTime(result);

};

// Check whether two time intervals overlap
export function hasTimeOverlap(
firstStart,
firstDuration,
secondStart,
secondDuration
) {

if (  
    !isValidTime(firstStart) ||  
    !isValidTime(secondStart)  
) {  
    throw new Error("Invalid appointment time.");  
}  

if (  
    !Number.isInteger(firstDuration) ||  
    firstDuration <= 0 ||  
    !Number.isInteger(secondDuration) ||  
    secondDuration <= 0  
) {  
    throw new Error("Durations must be positive integers.");  
}  

const firstStartMinutes = timeToMinutes(firstStart);  
const secondStartMinutes = timeToMinutes(secondStart);  

const firstEndMinutes =  
    firstStartMinutes + firstDuration;  

const secondEndMinutes =  
    secondStartMinutes + secondDuration;  

return (  
    firstStartMinutes < secondEndMinutes &&  
    secondStartMinutes < firstEndMinutes  
);

};

// =======================================================
// 3. TIME SLOT GENERATION
// =======================================================

// Generate appointment slots between working hours
//
// Example:
// generateTimeSlots("08:00", "10:00", 30)
//
// Result:
// ["08:00", "08:30", "09:00", "09:30"]
//
export function generateTimeSlots(
startTime,
endTime,
durationMinutes
) {

if (  
    !isValidTime(startTime) ||  
    !isValidTime(endTime)  
) {  
    throw new Error("Invalid working hours.");  
}  

if (  
    !Number.isInteger(durationMinutes) ||  
    durationMinutes <= 0  
) {  
    throw new Error("Duration must be a positive integer.");  
}  

const startMinutes = timeToMinutes(startTime);  
const endMinutes = timeToMinutes(endTime);  

if (startMinutes >= endMinutes) {  
    throw new Error("End time must be after start time.");  
}  

const slots = [];  

for (  
    let currentTime = startMinutes;  
    currentTime + durationMinutes <= endMinutes;  
    currentTime += durationMinutes  
) {  

    slots.push(minutesToTime(currentTime));  
}  

return slots;

};

// =======================================================
// 4. DOCTOR WORKING SCHEDULE
// =======================================================

// Check whether a doctor works on a given date
export function isDoctorWorkingOnDate(doctor, date) {

if (!doctor || !isValidDate(date)) {  
    return false;  
}  

if (doctor.status && doctor.status !== "active") {  
    return false;  
}  

if (!Array.isArray(doctor.workingDays)) {  
    return false;  
}  

const dayName = getDayName(date).toLowerCase();  

return doctor.workingDays.some(day => {  
    return (  
        typeof day === "string" &&  
        day.toLowerCase() === dayName  
    );  
});

};

// Check whether a time falls inside a doctor's working hours
export function isWithinDoctorWorkingHours(
doctor,
date,
time,
durationMinutes
) {

if (  
    !doctor ||  
    !doctor.workingHours ||  
    !isValidTime(time) ||  
    !Number.isInteger(durationMinutes) ||  
    durationMinutes <= 0  
) {  
    return false;  
}  

if (!isDoctorWorkingOnDate(doctor, date)) {  
    return false;  
}  

const { start, end } = doctor.workingHours;  

if (!isValidTime(start) || !isValidTime(end)) {  
    return false;  
}  

const appointmentStart = timeToMinutes(time);  
const appointmentEnd = appointmentStart + durationMinutes;  

const workingStart = timeToMinutes(start);  
const workingEnd = timeToMinutes(end);  

return (  
    appointmentStart >= workingStart &&  
    appointmentEnd <= workingEnd  
);

};

// =======================================================
// 5. APPOINTMENT DURATION
// =======================================================

// Find the duration of an appointment using its service
export function getAppointmentDuration(appointment, services) {

if (!appointment || !Array.isArray(services)) {  
    throw new Error("Invalid appointment or services data.");  
}  

const service = services.find(item => {  
    return item.id === appointment.serviceId;  
});  

if (!service) {  
    throw new Error("Service for this appointment was not found.");  
}  

if (  
    !Number.isInteger(service.duration) ||  
    service.duration <= 0  
) {  
    throw new Error("Service duration is invalid.");  
}  

return service.duration;

};

// =======================================================
// 6. APPOINTMENT CONFLICT DETECTION
// =======================================================

// Check whether a new appointment conflicts with existing ones
//
// Checks:
// - Same doctor
// - Same patient
// - Same date
// - Scheduled appointments only
// - Overlapping time intervals
//
// excludeAppointmentId is useful when rescheduling an appointment.
export function hasAppointmentConflict(
newAppointment,
appointments,
services,
excludeAppointmentId = null
) {

if (  
    !newAppointment ||  
    !Array.isArray(appointments) ||  
    !Array.isArray(services)  
) {  
    throw new Error("Invalid appointment data.");  
}  

if (  
    !isValidDate(newAppointment.date) ||  
    !isValidTime(newAppointment.time)  
) {  
    throw new Error("Invalid appointment date or time.");  
}  

const newDuration =  
    Number.isInteger(newAppointment.durationMinutes)  
        ? newAppointment.durationMinutes  
        : getAppointmentDuration(newAppointment, services);  

if (newDuration <= 0) {  
    throw new Error("Invalid appointment duration.");  
}  

const conflictingAppointment = appointments.find(existing => {  

    // Ignore the appointment currently being rescheduled  
    if (existing.id === excludeAppointmentId) {  
        return false;  
    } ; 

    // Only scheduled appointments occupy a time slot  
    if (existing.status !== "scheduled") {  
        return false;  
    };  

    // Appointments on different dates cannot conflict  
    if (existing.date !== newAppointment.date) {  
        return false;  
    }  

    // Appointments conflict if they belong to the same doctor  
    // OR the same patient  
    const sameDoctor =  
        existing.doctorId === newAppointment.doctorId;  

    const samePatient =  
        existing.patientId === newAppointment.patientId;  

    if (!sameDoctor && !samePatient) {  
        return false;  
    }  

    const existingDuration =  
        getAppointmentDuration(existing, services);  

    return hasTimeOverlap(  
        newAppointment.time,  
        newDuration,  
        existing.time,  
        existingDuration  
    );  
});  

return Boolean(conflictingAppointment);

};

// =======================================================
// 7. SLOT AVAILABILITY
// =======================================================

// Check whether a doctor and patient can use a particular slot
export function isSlotAvailable(
newAppointment,
doctor,
appointments,
services,
excludeAppointmentId = null
) {

if (!newAppointment || !doctor) {  
    return false;  
}  

if (doctor.id !== newAppointment.doctorId) {  
    return false;  
}  

const duration =  
    Number.isInteger(newAppointment.durationMinutes)  
        ? newAppointment.durationMinutes  
        : getAppointmentDuration(newAppointment, services);  

// Check doctor's working day and hours  
if (  
    !isWithinDoctorWorkingHours(  
        doctor,  
        newAppointment.date,  
        newAppointment.time,  
        duration  
    )  
) {  
    return false;  
}  

// Check doctor and patient conflicts  
return !hasAppointmentConflict(  
    {  
        ...newAppointment,  
        durationMinutes: duration  
    },  
    appointments,  
    services,  
    excludeAppointmentId  
);

};

// Get all available slots for a doctor on a given date
export function getAvailableTimeSlots(
doctor,
date,
serviceId,
appointments,
services
) {

if (  
    !doctor ||  
    !isValidDate(date) ||  
    !Array.isArray(appointments) ||  
    !Array.isArray(services)  
) {  
    throw new Error("Invalid data for generating available slots.");  
}  

const service = services.find(item => {  
    return (  
        item.id === serviceId &&  
        item.status === "active"  
    );  
});  

if (!service) {  
    throw new Error("Active service was not found.");  
}  

if (!isDoctorWorkingOnDate(doctor, date)) {  
    return [];  
}  

const duration = service.duration;  

const possibleSlots = generateTimeSlots(  
    doctor.workingHours.start,  
    doctor.workingHours.end,  
    duration  
);  

return possibleSlots.filter(time => {  

    const appointment = {  
        doctorId: doctor.id,  
        patientId: null,  
        serviceId: serviceId,  
        date: date,  
        time: time,  
        durationMinutes: duration  
    };  

    return isSlotAvailable(  
        appointment,  
        doctor,  
        appointments,  
        services  
    );  
});

};