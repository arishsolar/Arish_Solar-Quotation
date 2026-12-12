/**
 * Returns today's date in DD-MM-YYYY format.
 */
export function getTodayDateDDMMYYYY(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

/**
 * Formats user input into strict DD-MM-YYYY (max 10 chars), clamping DD (01-31) and MM (01-12)
 * once 2 digits are entered, while allowing smooth backspace past hyphens.
 */
export function formatDateInput(raw: string, prevFormatted: string): string {
  let digits = raw.replace(/\D/g, '').slice(0, 8);

  // If user pressed backspace on a trailing hyphen, remove the preceding digit too
  if (
    raw.length < prevFormatted.length &&
    prevFormatted.endsWith('-') &&
    digits.length === prevFormatted.replace(/\D/g, '').length &&
    digits.length > 0
  ) {
    digits = digits.slice(0, -1);
  }

  if (digits.length >= 2) {
    const ddNum = Math.min(31, Math.max(1, Number(digits.slice(0, 2))));
    digits = String(ddNum).padStart(2, '0') + digits.slice(2);
  }

  if (digits.length >= 4) {
    const mmNum = Math.min(12, Math.max(1, Number(digits.slice(2, 4))));
    digits = digits.slice(0, 2) + String(mmNum).padStart(2, '0') + digits.slice(4);
  }

  if (digits.length <= 2) {
    return digits.length === 2 && raw.length >= prevFormatted.length ? `${digits}-` : digits;
  }
  if (digits.length <= 4) {
    const mmPart = digits.slice(2);
    const suffix = digits.length === 4 && raw.length >= prevFormatted.length ? '-' : '';
    return `${digits.slice(0, 2)}-${mmPart}${suffix}`;
  }
  return `${digits.slice(0, 2)}-${digits.slice(2, 4)}-${digits.slice(4, 8)}`;
}

/**
 * Formats an Indian mobile number with a persistent "+91 " prefix,
 * stripping non-digits and any pasted leading 91 / 0, capped at 10 subscriber digits.
 */
export function formatIndianPhone(raw: string): string {
  const withoutPrefix = raw.startsWith('+91') ? raw.slice(3) : raw;
  let digits = withoutPrefix.replace(/\D/g, '');

  if (digits.length > 10 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length > 10 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }

  digits = digits.slice(0, 10);

  if (digits.length > 5) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  return `+91 ${digits}`;
}
