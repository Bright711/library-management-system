
export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  if (
    !(dueDate instanceof Date) ||
    !(returnDate instanceof Date) ||
    Number.isNaN(dueDate.getTime()) ||
    Number.isNaN(returnDate.getTime())
  ) {
    throw new Error("Invalid due date or return date.");
  }

  if (!Number.isFinite(ratePerDay) || ratePerDay < 0) {
    throw new Error("Rate per day must be a non-negative number.");
  }

  const millisecondsPerDay = 24 * 60 * 60 * 1000;
  const overdueMilliseconds = returnDate.getTime() - dueDate.getTime();

  if (overdueMilliseconds <= 0) {
    return 0;
  }

  const overdueDays = Math.ceil(
    overdueMilliseconds / millisecondsPerDay,
  );

  return Number((overdueDays * ratePerDay).toFixed(2));
}
