export type Discount =
  | { type: "fixed"; amountMinor: number }
  | { type: "percent"; basisPoints: number };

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

const assertNonNegativeInteger = (value: number, name: string): void => {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError(`${name} must be a non-negative safe integer`);
  }
};

const calculateDiscount = (amountMinor: number, discount: Discount): number => {
  if (discount.type === "fixed") {
    assertNonNegativeInteger(discount.amountMinor, "discount amount");
    return Math.min(amountMinor, discount.amountMinor);
  }

  assertNonNegativeInteger(discount.basisPoints, "discount basis points");
  if (discount.basisPoints > 10_000) {
    throw new RangeError("discount basis points cannot exceed 10000");
  }
  return Math.floor((amountMinor * discount.basisPoints) / 10_000);
};

const roundCurrency = (amountMinor: number, incrementMinor: number): number =>
  incrementMinor <= 1 ? amountMinor : Math.round(amountMinor / incrementMinor) * incrementMinor;

export const calculateBill = (input: BillInput): BillCalculation => {
  if (input.lines.length === 0) {
    throw new RangeError("bill must contain at least one line");
  }

  const roundingIncrementMinor = input.roundingIncrementMinor ?? 1;
  assertNonNegativeInteger(roundingIncrementMinor, "rounding increment");

  let subtotalMinor = 0;
  let discountMinor = 0;
  let taxMinor = 0;

  const lines = input.lines.map((line) => {
    if (!line.productId) throw new RangeError("productId is required");
    if (!Number.isSafeInteger(line.quantity) || line.quantity <= 0) {
      throw new RangeError("quantity must be a positive safe integer");
    }
    assertNonNegativeInteger(line.unitPriceMinor, "unit price");
    assertNonNegativeInteger(line.taxRateBasisPoints, "tax rate");
    if (line.taxRateBasisPoints > 10_000) {
      throw new RangeError("tax rate cannot exceed 10000 basis points");
    }

    const grossMinor = line.quantity * line.unitPriceMinor;
    if (!Number.isSafeInteger(grossMinor)) throw new RangeError("line gross exceeds safe integer range");
    const lineDiscountMinor = line.discount ? calculateDiscount(grossMinor, line.discount) : 0;
    const taxableMinor = grossMinor - lineDiscountMinor;
    const lineTaxMinor = roundCurrency(
      Math.floor((taxableMinor * line.taxRateBasisPoints) / 10_000),
      roundingIncrementMinor,
    );

    subtotalMinor += grossMinor;
    discountMinor += lineDiscountMinor;
    taxMinor += lineTaxMinor;

    return {
      productId: line.productId,
      quantity: line.quantity,
      unitPriceMinor: line.unitPriceMinor,
      grossMinor,
      discountMinor: lineDiscountMinor,
      taxableMinor,
      taxMinor: lineTaxMinor,
      totalMinor: taxableMinor + lineTaxMinor,
    };
  });

  const billDiscountBaseMinor = subtotalMinor - discountMinor;
  const billDiscountMinor = input.discount ? calculateDiscount(billDiscountBaseMinor, input.discount) : 0;
  discountMinor += billDiscountMinor;

  // Bill-level discount reduces taxable sales; recompute tax from post-discount lines.
  // This implementation applies the bill discount proportionally and floors per line.
  let remainingDiscount = billDiscountMinor;
  let billLevelTaxMinor = 0;
  const adjustedLines = lines.map((line, index) => {
    const proportionalDiscount =
      index === lines.length - 1
        ? remainingDiscount
        : Math.floor((billDiscountMinor * line.taxableMinor) / billDiscountBaseMinor);
    remainingDiscount -= proportionalDiscount;
    const taxableMinor = line.taxableMinor - proportionalDiscount;
    const lineTaxMinor = roundCurrency(
      Math.floor((taxableMinor * input.lines[index].taxRateBasisPoints) / 10_000),
      roundingIncrementMinor,
    );
    billLevelTaxMinor += lineTaxMinor;
    return { ...line, taxableMinor, taxMinor: lineTaxMinor, totalMinor: taxableMinor + lineTaxMinor };
  });

  const totalMinor = subtotalMinor - discountMinor + billLevelTaxMinor;
  return {
    lines: adjustedLines,
    subtotalMinor,
    discountMinor,
    taxMinor: billLevelTaxMinor,
    totalMinor,
  };
};
