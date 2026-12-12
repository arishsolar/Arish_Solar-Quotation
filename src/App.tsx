import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BankAccountId, QuotationFormData } from './types';
import { INITIAL_FORM_DATA } from './data/defaults';
import { InputPane } from './components/InputPane';
import { QuotationPreview } from './components/QuotationPreview';
import {
  formatCleanNumeric,
  numberToIndianWords,
  parseCurrencyNumber,
} from './utils/currency';
import { buildQuotationPdfTitle } from './utils/filename';
import { usePwaInstall } from './hooks/usePwaInstall';

const FORWARD_PRICING_FIELDS = new Set<keyof QuotationFormData>([
  'baseAmount',
  'discount',
  'sgstPercent',
  'cgstPercent',
]);

export const App: React.FC = () => {
  const [formData, setFormData] = useState<QuotationFormData>(INITIAL_FORM_DATA);
  const [compactZoom, setCompactZoom] = useState<boolean>(false);
  const { canInstall, promptInstall } = usePwaInstall();
  const originalTitleRef = useRef<string>(document.title);
  const restoreTimerRef = useRef<number | null>(null);

  const applyPrintTitle = useCallback(() => {
    if (restoreTimerRef.current !== null) {
      window.clearTimeout(restoreTimerRef.current);
      restoreTimerRef.current = null;
    }
    document.title = buildQuotationPdfTitle(formData.consumerName, formData.date);
  }, [formData.consumerName, formData.date]);

  const restoreTitle = useCallback(() => {
    if (restoreTimerRef.current !== null) {
      window.clearTimeout(restoreTimerRef.current);
      restoreTimerRef.current = null;
    }
    document.title = originalTitleRef.current;
  }, []);

  useEffect(() => {
    window.addEventListener('beforeprint', applyPrintTitle);
    window.addEventListener('afterprint', restoreTitle);
    return () => {
      window.removeEventListener('beforeprint', applyPrintTitle);
      window.removeEventListener('afterprint', restoreTitle);
    };
  }, [applyPrintTitle, restoreTitle]);

  const handleFieldChange = (field: keyof QuotationFormData, value: string) => {
    setFormData((prev) => {
      const next: QuotationFormData = {
        ...prev,
        [field]: value,
      };

      const sgstRate = Math.max(0, parseCurrencyNumber(next.sgstPercent) ?? 0);
      const cgstRate = Math.max(0, parseCurrencyNumber(next.cgstPercent) ?? 0);

      // Forward calculation: Base / Discount / SGST % / CGST % -> Whole-rupee Total & Amount in Words
      if (FORWARD_PRICING_FIELDS.has(field)) {
        const parsedBase = parseCurrencyNumber(next.baseAmount);
        if (parsedBase === null) {
          next.totalAmount = '';
          next.amountInWords = '';
          return next;
        }

        const baseNum = Math.round(parsedBase);
        const discNum = Math.max(0, Math.round(parseCurrencyNumber(next.discount) ?? 0));
        const taxableValue = Math.max(0, baseNum - discNum);
        const sgstAmount = Math.round(taxableValue * (sgstRate / 100));
        const cgstAmount = Math.round(taxableValue * (cgstRate / 100));
        const total = taxableValue + sgstAmount + cgstAmount;

        next.totalAmount = formatCleanNumeric(total);
        next.amountInWords = numberToIndianWords(total);
        return next;
      }

      // Reverse calculation: Total Amount (Incl. GST) -> Whole-rupee reconciled Base Amount & Words
      if (field === 'totalAmount') {
        const parsedTotal = parseCurrencyNumber(next.totalAmount);
        if (parsedTotal === null) {
          next.baseAmount = '';
          next.amountInWords = '';
          return next;
        }

        const totalNum = Math.round(parsedTotal);
        const totalTaxRate = (sgstRate + cgstRate) / 100;
        const rawTaxable = totalNum / (1 + totalTaxRate);
        const sgstAmount = Math.round(rawTaxable * (sgstRate / 100));
        const cgstAmount = Math.round(rawTaxable * (cgstRate / 100));
        const taxableValue = Math.max(0, totalNum - sgstAmount - cgstAmount);

        const rawDiscount = Math.max(0, Math.round(parseCurrencyNumber(next.discount) ?? 0));
        const effectiveDiscount = Math.min(rawDiscount, taxableValue);

        if (rawDiscount > taxableValue) {
          next.discount = formatCleanNumeric(effectiveDiscount);
        }

        const baseAmount = taxableValue + effectiveDiscount;
        next.baseAmount = formatCleanNumeric(baseAmount);
        next.amountInWords = numberToIndianWords(totalNum);
        return next;
      }

      return next;
    });
  };

  const handleResetSample = () => {
    setFormData(INITIAL_FORM_DATA);
  };

  const handleBankSelect = (bankId: BankAccountId) => {
    setFormData((prev) => ({
      ...prev,
      selectedBankId: bankId,
    }));
  };

  const handlePrint = () => {
    applyPrintTitle();
    window.print();
    restoreTimerRef.current = window.setTimeout(restoreTitle, 2500);
  };

  return (
    <div className="app-shell">
      <InputPane
        formData={formData}
        onFieldChange={handleFieldChange}
        onBankSelect={handleBankSelect}
        onResetSample={handleResetSample}
        onPrint={handlePrint}
        canInstall={canInstall}
        onInstall={promptInstall}
      />

      <main className="preview-pane">
        <div className="preview-toolbar no-print">
          <div className="preview-status">
            <span className="status-indicator" />
            <span>
              Live A4 Preview — <strong>Quotation (210 × 297 mm)</strong>
            </span>
          </div>
          <div className="preview-zoom-controls">
            <button
              type="button"
              className={`zoom-btn ${!compactZoom ? 'is-active' : ''}`}
              onClick={() => setCompactZoom(false)}
            >
              100% A4
            </button>
            <button
              type="button"
              className={`zoom-btn ${compactZoom ? 'is-active' : ''}`}
              onClick={() => setCompactZoom(true)}
            >
              85% Fit
            </button>
          </div>
        </div>

        <div className={`preview-desk ${compactZoom ? 'zoom-85' : ''}`}>
          <QuotationPreview data={formData} />
        </div>
      </main>
    </div>
  );
};

export default App;
