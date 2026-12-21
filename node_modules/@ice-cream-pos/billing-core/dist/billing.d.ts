export type Discount = {
    type: "fixed";
    amountMinor: number;
} | {
    type: "percent";
    basisPoints: number;
};
export interface BillLineInput {
    productId: string;
    quantity: number;
    unitPriceMinor: number;
    taxRateBasisPoints: number;
    discount?: Discount;
}
export interface CalculatedBillLine {
    productId: string;
    quantity: number;
    unitPriceMinor: number;
    grossMinor: number;
    discountMinor: number;
    taxableMinor: number;
    taxMinor: number;
    totalMinor: number;
}
export interface BillCalculation {
    lines: CalculatedBillLine[];
    subtotalMinor: number;
    discountMinor: number;
    taxMinor: number;
    totalMinor: number;
}
export interface BillInput {
    lines: BillLineInput[];
    discount?: Discount;
    roundingIncrementMinor?: number;
}
export declare const calculateBill: (input: BillInput) => BillCalculation;
