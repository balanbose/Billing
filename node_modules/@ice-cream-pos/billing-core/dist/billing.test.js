import { describe, expect, it } from "vitest";
import { calculateBill } from "./billing.js";
describe("calculateBill", () => {
    it("calculates line totals and tax", () => {
        const bill = calculateBill({
            lines: [{
                    productId: "vanilla",
                    quantity: 2,
                    unitPriceMinor: 5000,
                    taxRateBasisPoints: 500,
                }],
        });
        expect(bill.subtotalMinor).toBe(10000);
        expect(bill.discountMinor).toBe(0);
        expect(bill.taxMinor).toBe(500);
        expect(bill.totalMinor).toBe(10500);
    });
    it("applies a line percentage discount before tax", () => {
        const bill = calculateBill({
            lines: [{
                    productId: "chocolate",
                    quantity: 1,
                    unitPriceMinor: 10000,
                    taxRateBasisPoints: 1000,
                    discount: { type: "percent", basisPoints: 1000 },
                }],
        });
        expect(bill.discountMinor).toBe(1000);
        expect(bill.taxMinor).toBe(900);
        expect(bill.totalMinor).toBe(9900);
    });
    it("supports a bill-level fixed discount", () => {
        const bill = calculateBill({
            lines: [{
                    productId: "strawberry",
                    quantity: 1,
                    unitPriceMinor: 8000,
                    taxRateBasisPoints: 500,
                }],
            discount: { type: "fixed", amountMinor: 800 },
        });
        expect(bill.discountMinor).toBe(800);
        expect(bill.taxMinor).toBe(360);
        expect(bill.totalMinor).toBe(7560);
    });
    it("rejects invalid input", () => {
        expect(() => calculateBill({ lines: [] })).toThrow("at least one line");
        expect(() => calculateBill({
            lines: [{ productId: "x", quantity: 0, unitPriceMinor: 100, taxRateBasisPoints: 0 }],
        })).toThrow("positive safe integer");
    });
});
