// Validate required fields

export function
validateRequiredFields(fields) {
    return fields.every(field => {
        if (field === undefined || field === null)
            return false;
        if (typeof field === "string") {
            return field.trim().length > 0;
        }
        return true;
    });
    
}

// Validate email
export function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

//Validated phone number
export function validatePhone(phone) {
    return /^[0-9]{10,15}$/.test(phone);
}

//Validate positive number
export function validatePositiveNumber(number) {
    return typeof number === "number" && Number.isFinite(number) && number > 0;
}

//Validate percentage (0-100)
export function validatePercentage(value) {
    return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 100;
}

//validate date
export function validateDate(date) {
    if (typeof date !== "string") {
        return false;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return false;
    }

    const [year, month, day] = date.split("-").map(Number);

    if (year < 1 || month < 1 || month > 12) {
        return false;
    }

    const isLeapYear =
        year % 400 === 0 ||
        (year % 4 === 0 && year % 100 !== 0);

    const daysInMonth = [
        31,
        isLeapYear ? 29 : 28,
        31, 30, 31, 30,
        31, 31, 30, 31, 30, 31
    ];

    return day >= 1 && day <= daysInMonth[month - 1];
}


//Validate tiem (HH: MM)
export function validateTime(time) {
    return /^([01]\d|2[0-3]):([0-5]\d)$/.test(time);
}
