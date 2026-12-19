import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BankAccountId,
  DeliveryChallanFormData,
  DeliveryChallanItem,
  DocumentMode,
  QuotationFormData,
  QuotationGstMode,
} from './types';
import {
  createEmptyChallanItem,
  INITIAL_CHALLAN_DATA,
  INITIAL_FORM_DATA,
} from './data/defaults';
import { InputPane } from './components/InputPane';
import { QuotationPreview } from './components/QuotationPreview';
import { ChallanInputPane } from './components/ChallanInputPane';
import { ChallanPreview } from './components/ChallanPreview';
import {
  formatCleanNumeric,
  numberToIndianWords,
  parseCurrencyNumber,
} from './utils/currency';
import { computeLumpSumSummary, computeSubTotalFromGrandTotal } from './utils/challan';
import { buildChallanPdfTitle, buildQuotationPdfTitle } from './utils/filename';
import { usePwaInstall } from './hooks/usePwaInstall';
import { usePwaUpdate } from './hooks/usePwaUpdate';

const FORWARD_PRICING_FIELDS = new Set<keyof QuotationFormData>([
  'baseAmount',
  'discount',
  'singleGstPercent',
  'sgstPercent',
  'cgstPercent',
]);

function recalculateForwardTotals(next: QuotationFormData): QuotationFormData {
  const parsedBase = parseCurrencyNumber(next.baseAmount);
  if (parsedBase === null) {
    next.totalAmount = '';
    next.amountInWords = '';
    return next;
  }

  const baseNum = Math.round(parsedBase);
  const discNum = Math.max(0, Math.round(parseCurrencyNumber(next.discount) ?? 0));
  const taxableValue = Math.max(0, baseNum - discNum);

  let totalTax = 0;
  if (next.gstMode === 'single') {
    const singleRate = Math.max(0, parseCurrencyNumber(next.singleGstPercent) ?? 0);
    totalTax = Math.round(taxableValue * (singleRate / 100));
  } else {
    const sgstRate = Math.max(0, parseCurrencyNumber(next.sgstPercent) ?? 0);
    const cgstRate = Math.max(0, parseCurrencyNumber(next.cgstPercent) ?? 0);
    totalTax =
      Math.round(taxableValue * (sgstRate / 100)) +
      Math.round(taxableValue * (cgstRate / 100));
  }

  const total = taxableValue + totalTax;
  next.totalAmount = formatCleanNumeric(total);
  next.amountInWords = numberToIndianWords(total);
  return next;
}

function recalculateReverseTotals(next: QuotationFormData): QuotationFormData {
  const parsedTotal = parseCurrencyNumber(next.totalAmount);
  if (parsedTotal === null) {
    next.baseAmount = '';
    next.amountInWords = '';
    return next;
  }

  const totalNum = Math.round(parsedTotal);
  let totalTax = 0;

  if (next.gstMode === 'single') {
    const singleRate = Math.max(0, parseCurrencyNumber(next.singleGstPercent) ?? 0);
    const rawTaxable = totalNum / (1 + singleRate / 100);
    totalTax = Math.round(rawTaxable * (singleRate / 100));
  } else {
    const sgstRate = Math.max(0, parseCurrencyNumber(next.sgstPercent) ?? 0);
    const cgstRate = Math.max(0, parseCurrencyNumber(next.cgstPercent) ?? 0);
    const rawTaxable = totalNum / (1 + (sgstRate + cgstRate) / 100);
    totalTax =
      Math.round(rawTaxable * (sgstRate / 100)) +
      Math.round(rawTaxable * (cgstRate / 100));
  }

  const taxableValue = Math.max(0, totalNum - totalTax);
  const rawDiscount = Math.max(0, Math.round(parseCurrencyNumber(next.discount) ?? 0));
  const effectiveDiscount = Math.min(rawDiscount, taxableValue);

  if (rawDiscount > taxableValue) {
    next.discount = formatCleanNumeric(effectiveDiscount);
  }

  next.baseAmount = formatCleanNumeric(taxableValue + effectiveDiscount);
  next.amountInWords = numberToIndianWords(totalNum);
  return next;
}

const MIN_PANE_WIDTH = 360;
const MAX_PANE_WIDTH = 680;
const DEFAULT_PANE_WIDTH = 460;

export const App: React.FC = () => {
  const [activeMode, setActiveMode] = useState<DocumentMode>('quotation');
  const [formData, setFormData] = useState<QuotationFormData>(INITIAL_FORM_DATA);
  const [challanData, setChallanData] =
    useState<DeliveryChallanFormData>(INITIAL_CHALLAN_DATA);
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [paneWidth, setPaneWidth] = useState<number>(DEFAULT_PANE_WIDTH);
  const [isResizing, setIsResizing] = useState<boolean>(false);
  const previewDeskRef = useRef<HTMLDivElement>(null);
  const { canInstall, promptInstall } = usePwaInstall();
  const { hasUpdate, isUpdating, applyUpdate } = usePwaUpdate();
  const originalTitleRef = useRef<string>(document.title);
  const restoreTimerRef = useRef<number | null>(null);

  const applyPrintTitle = useCallback(() => {
    if (restoreTimerRef.current !== null) {
      window.clearTimeout(restoreTimerRef.current);
      restoreTimerRef.current = null;
    }
    document.title =
      activeMode === 'challan'
        ? buildChallanPdfTitle(
            challanData.consigneeName,
            challanData.challanNo,
            challanData.challanDate,
          )
        : buildQuotationPdfTitle(formData.consumerName, formData.date);
  }, [
    activeMode,
    challanData.challanDate,
    challanData.challanNo,
    challanData.consigneeName,
    formData.consumerName,
    formData.date,
  ]);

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

      if (FORWARD_PRICING_FIELDS.has(field)) {
        return recalculateForwardTotals(next);
      }

      if (field === 'totalAmount') {
        return recalculateReverseTotals(next);
      }

      return next;
    });
  };

  const handleGstModeChange = (gstMode: QuotationGstMode) => {
    setFormData((prev) => {
      const next: QuotationFormData = {
        ...prev,
        gstMode,
      };

      if (parseCurrencyNumber(next.baseAmount) !== null) {
        return recalculateForwardTotals(next);
      }
      if (parseCurrencyNumber(next.totalAmount) !== null) {
        return recalculateReverseTotals(next);
      }
      return next;
    });
  };

  useEffect(() => {
    if (!isResizing) return;

    const handlePointerMove = (e: PointerEvent) => {
      const maxAllowed = Math.min(MAX_PANE_WIDTH, window.innerWidth - 360);
      const clamped = Math.max(MIN_PANE_WIDTH, Math.min(maxAllowed, e.clientX));
      setPaneWidth(clamped);
    };

    const handlePointerUp = () => {
      setIsResizing(false);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [isResizing]);

  useEffect(() => {
    const desk = previewDeskRef.current;
    if (!desk) return;

    const handleWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.05 : -0.05;
      const rect = desk.getBoundingClientRect();
      const offsetX = e.clientX - rect.left;
      const offsetY = e.clientY - rect.top;

      setZoomScale((prev) => {
        const next = Math.max(0.5, Math.min(1.5, Math.round((prev + delta) * 100) / 100));
        if (next === prev) return prev;
        const ratio = next / prev;
        requestAnimationFrame(() => {
          desk.scrollLeft = (desk.scrollLeft + offsetX) * ratio - offsetX;
          desk.scrollTop = (desk.scrollTop + offsetY) * ratio - offsetY;
        });
        return next;
      });
    };

    desk.addEventListener('wheel', handleWheel, { passive: false });
    return () => desk.removeEventListener('wheel', handleWheel);
  }, []);

  const handleBankSelect = (bankId: BankAccountId) => {
    setFormData((prev) => ({
      ...prev,
      selectedBankId: bankId,
    }));
  };

  const handleChallanFieldChange = <K extends keyof DeliveryChallanFormData>(
    field: K,
    value: DeliveryChallanFormData[K],
  ) => {
    setChallanData((prev) => {
      const next: DeliveryChallanFormData = {
        ...prev,
        [field]: value,
      };

      const isForwardLumpSumField =
        field === 'lumpSumSubTotal' ||
        field === 'lumpSumCgstRate' ||
        field === 'lumpSumSgstRate' ||
        field === 'lumpSumSingleGstRate' ||
        field === 'lumpSumGstMode';

      if (isForwardLumpSumField) {
        if (parseCurrencyNumber(next.lumpSumSubTotal) !== null) {
          const lum = computeLumpSumSummary(next);
          next.lumpSumGrandTotal = formatCleanNumeric(lum.grandTotal);
        } else if (field === 'lumpSumSubTotal') {
          next.lumpSumGrandTotal = '';
        } else if (parseCurrencyNumber(next.lumpSumGrandTotal) !== null) {
          next.lumpSumSubTotal = computeSubTotalFromGrandTotal(next);
        }
      } else if (field === 'lumpSumGrandTotal') {
        next.lumpSumSubTotal = computeSubTotalFromGrandTotal(next);
      }

      return next;
    });
  };

  const handleChallanItemChange = (
    itemId: string,
    field: keyof DeliveryChallanItem,
    value: string,
  ) => {
    setChallanData((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === itemId ? { ...item, [field]: value } : item,
      ),
    }));
  };

  const handleAddChallanItem = () => {
    setChallanData((prev) => ({
      ...prev,
      items: [...prev.items, createEmptyChallanItem()],
    }));
  };

  const handleRemoveChallanItem = (itemId: string) => {
    setChallanData((prev) => ({
      ...prev,
      items: prev.items.length > 1 ? prev.items.filter((item) => item.id !== itemId) : prev.items,
    }));
  };

  const handleCopyCustomerFromQuotation = () => {
    setChallanData((prev) => ({
      ...prev,
      consigneeName: formData.consumerName,
      consigneePhone: formData.contactNo,
      consigneeAddress: formData.consumerAddress,
      consigneeGstin: formData.consumerGstin,
    }));
  };

  const hasQuotationCustomer = Boolean(
    formData.consumerName.trim() ||
      formData.consumerAddress.trim() ||
      formData.consumerGstin.trim(),
  );

  const handlePrint = () => {
    applyPrintTitle();
    window.print();
    restoreTimerRef.current = window.setTimeout(restoreTitle, 2500);
  };

  return (
    <div
      className={`app-shell ${isResizing ? 'is-resizing' : ''}`}
      style={{ '--pane-width': `${paneWidth}px` } as React.CSSProperties}
    >
      {activeMode === 'quotation' ? (
        <InputPane
          activeMode={activeMode}
          onModeChange={setActiveMode}
          formData={formData}
          onFieldChange={handleFieldChange}
          onGstModeChange={handleGstModeChange}
          onBankSelect={handleBankSelect}
          onPrint={handlePrint}
          canInstall={canInstall}
          onInstall={promptInstall}
          hasUpdate={hasUpdate}
          isUpdating={isUpdating}
          onUpdate={applyUpdate}
        />
      ) : (
        <ChallanInputPane
          activeMode={activeMode}
          onModeChange={setActiveMode}
          challanData={challanData}
          onFieldChange={handleChallanFieldChange}
          onItemChange={handleChallanItemChange}
          onAddItem={handleAddChallanItem}
          onRemoveItem={handleRemoveChallanItem}
          onCopyFromQuotation={handleCopyCustomerFromQuotation}
          hasQuotationCustomer={hasQuotationCustomer}
          onPrint={handlePrint}
          canInstall={canInstall}
          onInstall={promptInstall}
          hasUpdate={hasUpdate}
          isUpdating={isUpdating}
          onUpdate={applyUpdate}
        />
      )}

      <div
        className="pane-resizer no-print"
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize input and preview panes"
        aria-valuemin={MIN_PANE_WIDTH}
        aria-valuemax={MAX_PANE_WIDTH}
        aria-valuenow={paneWidth}
        onPointerDown={() => setIsResizing(true)}
      />

      <main className="preview-pane">
        <div className="preview-toolbar no-print">
          <div className="preview-status">
            <span className="status-indicator" />
            <span>
              Live A4 Preview —{' '}
              <strong>
                {activeMode === 'quotation'
                  ? 'Quotation (210 × 297 mm)'
                  : 'Delivery Challan (210 × 297 mm)'}
              </strong>
            </span>
          </div>
          <div className="preview-zoom-controls">
            <span className="zoom-readout tabular">{Math.round(zoomScale * 100)}%</span>
            <button
              type="button"
              className={`zoom-btn ${Math.abs(zoomScale - 1) < 0.01 ? 'is-active' : ''}`}
              onClick={() => setZoomScale(1)}
            >
              100% A4
            </button>
            <button
              type="button"
              className={`zoom-btn ${Math.abs(zoomScale - 0.85) < 0.01 ? 'is-active' : ''}`}
              onClick={() => setZoomScale(0.85)}
            >
              85% Fit
            </button>
          </div>
        </div>

        <div
          ref={previewDeskRef}
          className="preview-desk"
          style={{ '--preview-zoom': zoomScale } as React.CSSProperties}
        >
          {activeMode === 'quotation' ? (
            <QuotationPreview data={formData} />
          ) : (
            <ChallanPreview data={challanData} />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
