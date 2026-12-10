
export function generateId(prefix, existingRecords = []) {
    // Validate prefix
    if (typeof prefix !== "string" || prefix.trim() === "") {
        throw new Error("A valid ID prefix is required.");
    }

    // Find the highest existing ID number for this prefix
    const maxNumber = existingRecords.reduce((max, record) => {
        if (!record || typeof record.id !== "string") {
            return max;
        }

        const pattern = new RegExp(`^${prefix}-\\d+$`);

        if (!pattern.test(record.id)) {
            return max;
        }

        const number = Number(record.id.split("-")[1]);

        return number > max ? number : max;
    }, 0);

    // Generate the next ID
    const nextNumber = String(maxNumber + 1).padStart(4, "0");

    return `${prefix}-${nextNumber}`;
}
