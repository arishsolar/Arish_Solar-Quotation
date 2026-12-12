/**
 * Strips characters invalid in Windows/macOS/Linux filenames and collapses extra whitespace.
 */
function sanitizeFilenamePart(value: string): string {
  return value
    .replace(/[\\/:*?"<>|]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
}

function getTodayFormatted(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

/**
 * Builds a clean PDF document title: "<Client Name> - Quotation on <Date>".
 */
export function buildQuotationPdfTitle(consumerName: string, date: string): string {
  const cleanClientName = sanitizeFilenamePart(consumerName) || 'Quotation';
  const cleanDate = sanitizeFilenamePart(date) || getTodayFormatted();
  return `${cleanClientName} - Quotation on ${cleanDate}`;
}
