/**
 * Strips currency symbols, commas, and whitespace, keeping digits and at most one decimal point.
 */
export function sanitizeNumericInput(value: string): string {
  const stripped = value.replace(/[^0-9.]/g, '');
  const firstDot = stripped.indexOf('.');
  if (firstDot === -1) return stripped;
  const intPart = stripped.slice(0, firstDot + 1);
  const decPart = stripped.slice(firstDot + 1).replace(/\./g, '').slice(0, 2);
  return intPart + decPart;
}

/**
 * Parses a clean or formatted currency string into a finite number, or null if empty/invalid.
 */
export function parseCurrencyNumber(value: string): number | null {
  const clean = sanitizeNumericInput(value);
  if (!clean || clean === '.') return null;
  const num = Number(clean);
  return Number.isFinite(num) ? num : null;
}

/**
 * Rounds a calculated number to whole rupees and returns a clean integer string.
 */
export function formatCleanNumeric(num: number): string {
  return String(Math.round(num));
}

/**
 * Formats a numeric value or clean numeric string with leading ₹ and Indian (en-IN) comma grouping in whole rupees.
 */
export function formatInr(value: string | number): string {
  const num = typeof value === 'number' ? value : parseCurrencyNumber(value);
  if (num === null) return '';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(num));
}

const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];

const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function twoDigitsToWords(n: number): string {
  if (n < 20) return ONES[n];
  const ten = Math.floor(n / 10);
  const one = n % 10;
  return one > 0 ? `${TENS[ten]}-${ONES[one]}` : TENS[ten];
}

function threeDigitsToWords(n: number): string {
  const hundred = Math.floor(n / 100);
  const rest = n % 100;
  const parts: string[] = [];
  if (hundred > 0) parts.push(`${ONES[hundred]} Hundred`);
  if (rest > 0) parts.push(twoDigitsToWords(rest));
  return parts.join(' ');
}

function integerToIndianWords(num: number): string {
  if (num === 0) return 'Zero';

  const crore = Math.floor(num / 10000000);
  const lakh = Math.floor((num % 10000000) / 100000);
  const thousand = Math.floor((num % 100000) / 1000);
  const remainder = num % 1000;

  const parts: string[] = [];
  if (crore > 0) parts.push(`${integerToIndianWords(crore)} Crore`);
  if (lakh > 0) parts.push(`${twoDigitsToWords(lakh)} Lakh`);
  if (thousand > 0) parts.push(`${twoDigitsToWords(thousand)} Thousand`);
  if (remainder > 0) parts.push(threeDigitsToWords(remainder));

  return parts.join(' ');
}

/**
 * Converts a numeric INR amount into whole-rupee Indian Rupees in words (e.g. "Rupees Three Lakh Twenty-Five Thousand Only").
 */
export function numberToIndianWords(amount: number): string {
  if (!Number.isFinite(amount) || amount < 0) return '';
  const rupees = Math.round(amount);
  return `Rupees ${integerToIndianWords(rupees)} Only`;
}
