
import { calculateFine } from "./fine-calculator";

describe("calculateFine", () => {
  const ratePerDay = 20;

  it("returns zero for an on-time return", () => {
    const dueDate = new Date("2026-12-04T10:00:00.000Z");
    const returnDate = new Date("2026-12-04T10:00:00.000Z");

    expect(calculateFine(dueDate, returnDate, ratePerDay)).toBe(0);
  });

  it("returns zero when a book is returned early", () => {
    const dueDate = new Date("2026-12-04T10:00:00.000Z");
    const returnDate = new Date("2026-12-03T10:00:00.000Z");

    expect(calculateFine(dueDate, returnDate, ratePerDay)).toBe(0);
  });

  it("calculates a fine for a late return", () => {
    const dueDate = new Date("2026-12-01T10:00:00.000Z");
    const returnDate = new Date("2026-12-04T10:00:00.000Z");

    expect(calculateFine(dueDate, returnDate, ratePerDay)).toBe(60);
  });
});
