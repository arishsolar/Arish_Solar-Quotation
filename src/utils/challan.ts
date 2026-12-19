import { DeliveryChallanFormData, DeliveryChallanItem } from '../types';
import { formatCleanNumeric, parseCurrencyNumber } from './currency';

export interface ChallanItemTotals {
  qty: number;
  pricePerItem: number;
  taxableValue: number;
  cgstRate: number;
  cgstAmt: number;
  sgstRate: number;
  sgstAmt: number;
  igstRate: number;
  igstAmt: number;
  totalTax: number;
  lineTotal: number;
}

export interface ChallanSummary {
  totalQty: number;
  subTotal: number;
  totalCgst: number;
  totalSgst: number;
  totalIgst: number;
  totalTax: number;
  exactTotal: number;
  grandTotal: number;
  roundOff: number;
}

const round2 = (n: number): number => Math.round(n * 100) / 100;

export function computeChallanItemTotals(item: DeliveryChallanItem): ChallanItemTotals {
  const qty = Math.max(0, parseCurrencyNumber(item.qty) ?? 0);
  const pricePerItem = Math.max(0, parseCurrencyNumber(item.pricePerItem) ?? 0);
  const cgstRate = Math.max(0, parseCurrencyNumber(item.cgstRate) ?? 0);
  const sgstRate = Math.max(0, parseCurrencyNumber(item.sgstRate) ?? 0);
  const igstRate = Math.max(0, parseCurrencyNumber(item.igstRate) ?? 0);

  const taxableValue = round2(qty * pricePerItem);
  const cgstAmt = round2(taxableValue * (cgstRate / 100));
  const sgstAmt = round2(taxableValue * (sgstRate / 100));
  const igstAmt = round2(taxableValue * (igstRate / 100));
  const totalTax = round2(cgstAmt + sgstAmt + igstAmt);
  const lineTotal = round2(taxableValue + totalTax);

  return {
    qty,
    pricePerItem,
    taxableValue,
    cgstRate,
    cgstAmt,
    sgstRate,
    sgstAmt,
    igstRate,
    igstAmt,
    totalTax,
    lineTotal,
  };
}

export function computeChallanSummary(items: DeliveryChallanItem[]): ChallanSummary {
  let totalQty = 0;
  let subTotal = 0;
  let totalCgst = 0;
  let totalSgst = 0;
  let totalIgst = 0;

  for (const item of items) {
    const t = computeChallanItemTotals(item);
    totalQty += t.qty;
    subTotal += t.taxableValue;
    totalCgst += t.cgstAmt;
    totalSgst += t.sgstAmt;
    totalIgst += t.igstAmt;
  }

  totalQty = round2(totalQty);
  subTotal = round2(subTotal);
  totalCgst = round2(totalCgst);
  totalSgst = round2(totalSgst);
  totalIgst = round2(totalIgst);
  const totalTax = round2(totalCgst + totalSgst + totalIgst);
  const exactTotal = round2(subTotal + totalTax);
  const grandTotal = Math.floor(exactTotal);
  const roundOff = round2(grandTotal - exactTotal);

  return {
    totalQty,
    subTotal,
    totalCgst,
    totalSgst,
    totalIgst,
    totalTax,
    exactTotal,
    grandTotal,
    roundOff,
  };
}

export interface LumpSumSummary {
  totalQty: number;
  subTotal: number;
  cgstRate: number;
  totalCgst: number;
  sgstRate: number;
  totalSgst: number;
  singleGstRate: number;
  totalSingleGst: number;
  totalTax: number;
  exactTotal: number;
  grandTotal: number;
  roundOff: number;
}

export function computeLumpSumSummary(data: DeliveryChallanFormData): LumpSumSummary {
  let totalQty = 0;
  for (const item of data.items) {
    totalQty += Math.max(0, parseCurrencyNumber(item.qty) ?? 0);
  }
  totalQty = round2(totalQty);

  const subTotal = round2(Math.max(0, parseCurrencyNumber(data.lumpSumSubTotal) ?? 0));
  const cgstRate = Math.max(0, parseCurrencyNumber(data.lumpSumCgstRate) ?? 0);
  const sgstRate = Math.max(0, parseCurrencyNumber(data.lumpSumSgstRate) ?? 0);
  const singleGstRate = Math.max(0, parseCurrencyNumber(data.lumpSumSingleGstRate) ?? 0);

  let totalCgst = 0;
  let totalSgst = 0;
  let totalSingleGst = 0;

  if (data.lumpSumGstMode === 'single') {
    totalSingleGst = round2(subTotal * (singleGstRate / 100));
  } else {
    totalCgst = round2(subTotal * (cgstRate / 100));
    totalSgst = round2(subTotal * (sgstRate / 100));
  }

  const totalTax = round2(totalCgst + totalSgst + totalSingleGst);
  const exactTotal = round2(subTotal + totalTax);
  const grandTotal = Math.floor(exactTotal);
  const roundOff = round2(grandTotal - exactTotal);

  return {
    totalQty,
    subTotal,
    cgstRate,
    totalCgst,
    sgstRate,
    totalSgst,
    singleGstRate,
    totalSingleGst,
    totalTax,
    exactTotal,
    grandTotal,
    roundOff,
  };
}

export function computeSubTotalFromGrandTotal(data: DeliveryChallanFormData): string {
  const parsedGrand = parseCurrencyNumber(data.lumpSumGrandTotal);
  if (parsedGrand === null) return '';

  const grandNum = Math.round(parsedGrand);
  let totalTaxRate = 0;
  if (data.lumpSumGstMode === 'single') {
    totalTaxRate = Math.max(0, parseCurrencyNumber(data.lumpSumSingleGstRate) ?? 0) / 100;
  } else {
    const cgst = Math.max(0, parseCurrencyNumber(data.lumpSumCgstRate) ?? 0);
    const sgst = Math.max(0, parseCurrencyNumber(data.lumpSumSgstRate) ?? 0);
    totalTaxRate = (cgst + sgst) / 100;
  }

  const rawSubTotal = grandNum / (1 + totalTaxRate);
  return formatCleanNumeric(rawSubTotal);
}

/**
 * Formats INR with up to 2 decimal places when fractional paise exist, otherwise clean integer.
 */
export function formatInrExact(value: number): string {
  if (!Number.isFinite(value)) return '₹0';
  const hasDecimals = Math.abs(value - Math.round(value)) > 0.001;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(value);
}

/**
 * Formats a signed round-off value like "+₹0.60", "-₹0.40", or "₹0.00".
 */
export function formatRoundOff(value: number): string {
  if (!Number.isFinite(value) || Math.abs(value) < 0.005) return '₹0.00';
  const abs = Math.abs(value).toFixed(2);
  return value > 0 ? `+₹${abs}` : `-₹${abs}`;
}

export function formatRate(rate: number): string {
  if (!Number.isFinite(rate)) return '0%';
  return `${Number.isInteger(rate) ? rate : rate.toFixed(2).replace(/\.?0+$/, '')}%`;
}
