 export function generateId(prefix, existingRecords) {
  if (!existingRecords || existingRecords.length === 0) {
    return `${prefix}-0001`;
  }

  const maxNumber = existingRecords.reduce((max, item) => {
    if (!item.id) return max;
    const parts = item.id.split("-");
    const num = parseInt(parts[1], 10);
    return !isNaN(num) && num > max ? num : max;
  }, 0);

  const nextNumber = String(maxNumber + 1).padStart(4, "0");
  return `${prefix}-${nextNumber}`;
}