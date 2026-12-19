import React, { useEffect, useRef, useState } from 'react';
import { Printer, Download, RefreshCw } from 'lucide-react';
import { BankAccountId, DocumentMode, QuotationFormData, QuotationGstMode } from '../types';
import { LOCKED_DEFAULTS } from '../data/defaults';
import { CompanyLogo } from './CompanyLogo';
import { ModeSwitcher } from './ModeSwitcher';
import { CurrencyInput } from './CurrencyInput';
import { PercentInput } from './PercentInput';
import { formatDateInput, formatIndianPhone, getTodayDateDDMMYYYY } from '../utils/formatters';

interface InputPaneProps {
  activeMode: DocumentMode;
  onModeChange: (mode: DocumentMode) => void;
  formData: QuotationFormData;
  onFieldChange: (field: keyof QuotationFormData, value: string) => void;
  onGstModeChange: (gstMode: QuotationGstMode) => void;
  onBankSelect: (bankId: BankAccountId) => void;
  onPrint: () => void;
  canInstall: boolean;
  onInstall: () => void;
  hasUpdate: boolean;
  isUpdating: boolean;
  onUpdate: () => void;
}

export const InputPane: React.FC<InputPaneProps> = ({
  activeMode,
  onModeChange,
  formData,
  onFieldChange,
  onGstModeChange,
  onBankSelect,
  onPrint,
  canInstall,
  onInstall,
  hasUpdate,
  isUpdating,
  onUpdate,
}) => {
  const [dateWarning, setDateWarning] = useState(false);
  const warningTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (warningTimerRef.current !== null) {
        window.clearTimeout(warningTimerRef.current);
      }
    };
  }, []);

  const clearDateWarning = () => {
    if (warningTimerRef.current !== null) {
      window.clearTimeout(warningTimerRef.current);
      warningTimerRef.current = null;
    }
    setDateWarning(false);
  };

  const handleDateFocus = () => {
    clearDateWarning();
    if (formData.date === getTodayDateDDMMYYYY()) {
      onFieldChange('date', '');
    }
  };

  const handleDateBlur = () => {
    const shortYearMatch = formData.date.match(/^(\d{2})-(\d{2})-(\d{2})$/);
    if (shortYearMatch) {
      const [, dd, mm, yy] = shortYearMatch;
      onFieldChange('date', `${dd}-${mm}-20${yy}`);
      return;
    }

    if (!/^\d{2}-\d{2}-\d{4}$/.test(formData.date)) {
      onFieldChange('date', getTodayDateDDMMYYYY());
      setDateWarning(true);
      if (warningTimerRef.current !== null) {
        window.clearTimeout(warningTimerRef.current);
      }
      warningTimerRef.current = window.setTimeout(() => {
        setDateWarning(false);
        warningTimerRef.current = null;
      }, 3000);
    }
  };

  return (
    <aside className="input-pane no-print">
      {/* Sticky Top Control Header with Company Logo */}
      <header className="pane-header">
        <div className="brand-row">
          <div className="brand-logo-wrap">
            <CompanyLogo className="header-logo-img" />
          </div>
          <div className="header-actions">
            {hasUpdate && (
              <button
                type="button"
                className="btn-update"
                onClick={onUpdate}
                disabled={isUpdating}
                title="A new version is ready — click to update and reload"
              >
                <RefreshCw size={14} className={isUpdating ? 'spin-icon' : ''} />
                <span>{isUpdating ? 'Updating…' : 'Update'}</span>
              </button>
            )}
            {canInstall && (
              <button
                type="button"
                className="btn-install"
                onClick={onInstall}
                title="Install Arish Quotation Studio"
              >
                <Download size={14} />
                <span>Install App</span>
              </button>
            )}
            <button type="button" className="btn-print" onClick={onPrint}>
              <Printer size={15} />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </div>
        <ModeSwitcher activeMode={activeMode} onModeChange={onModeChange} />
      </header>

      {/* Scrollable Fast Input Form (Reorganized for Fast Backend Scanning) */}
      <div className="pane-scroll">
        {/* Section 1: Quotation Date */}
        <section className="form-card">
          <div className="section-header">
            <h2 className="section-title">
              <span className="section-dot dot-navy" />
              Quotation Metadata
            </h2>
          </div>

          <div className="field-group">
            <label htmlFor="date">Date (DD-MM-YYYY)</label>
            <input
              id="date"
              type="text"
              inputMode="numeric"
              maxLength={10}
              className={`tabular-input ${dateWarning ? 'input-warning' : ''}`}
              value={formData.date}
              onFocus={handleDateFocus}
              onBlur={handleDateBlur}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.code === 'NumpadEnter') {
                  e.preventDefault();
                  e.currentTarget.blur();
                }
              }}
              onChange={(e) => {
                clearDateWarning();
                onFieldChange('date', formatDateInput(e.target.value, formData.date));
              }}
              placeholder="DD-MM-YYYY"
            />
            {dateWarning && (
              <span className="field-warning" role="alert">
                Incomplete date — reset to today
              </span>
            )}
          </div>
        </section>

        {/* Section 2: Customer Details */}
        <section className="form-card">
          <div className="section-header">
            <h2 className="section-title">
              <span className="section-dot dot-blue" />
              Customer Details
            </h2>
          </div>

          <div className="field-grid-2">
            <div className="field-group">
              <label htmlFor="consumerName">Consumer Name</label>
              <input
                id="consumerName"
                type="text"
                value={formData.consumerName}
                onChange={(e) => onFieldChange('consumerName', e.target.value)}
                placeholder="Full name of consumer"
              />
            </div>
            <div className="field-group">
              <label htmlFor="contactNo">Contact No.</label>
              <input
                id="contactNo"
                type="text"
                inputMode="tel"
                className="tabular-input"
                value={formData.contactNo}
                onChange={(e) => onFieldChange('contactNo', formatIndianPhone(e.target.value))}
                placeholder="+91 98320 00000"
              />
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="consumerAddress">Consumer Address</label>
            <textarea
              id="consumerAddress"
              rows={2}
              value={formData.consumerAddress}
              onChange={(e) => onFieldChange('consumerAddress', e.target.value)}
              placeholder="House/Ward, Locality, City, PIN"
            />
          </div>

          <div className="field-group">
            <label htmlFor="consumerGstin">
              Consumer GSTIN <span className="label-optional">(Optional)</span>
            </label>
            <input
              id="consumerGstin"
              type="text"
              className="mono-input"
              value={formData.consumerGstin}
              onChange={(e) => onFieldChange('consumerGstin', e.target.value)}
              placeholder="Leave blank for residential consumer"
            />
          </div>
        </section>

        {/* Section 3: System & Bill of Materials */}
        <section className="form-card">
          <div className="section-header">
            <h2 className="section-title">
              <span className="section-dot dot-green" />
              System &amp; Bill of Materials
            </h2>
          </div>

          <div className="field-group">
            <label htmlFor="systemTitle">System Title / Capacity</label>
            <input
              id="systemTitle"
              type="text"
              value={formData.systemTitle}
              onChange={(e) => onFieldChange('systemTitle', e.target.value)}
              placeholder="3KW OnGrid Solar DCR single phase System Item"
            />
          </div>

          <div className="field-group">
            <label htmlFor="bomDetails">
              BOM / Component Details <span className="label-optional">(One item per line)</span>
            </label>
            <textarea
              id="bomDetails"
              rows={7}
              value={formData.bomDetails}
              onChange={(e) => onFieldChange('bomDetails', e.target.value)}
              placeholder="Panels, Inverter, Structure, ACDB/DCDB, Cables, Earthing, LA, Installation..."
            />
          </div>
        </section>

        {/* Section 4: Pricing, Tax & Remarks */}
        <section className="form-card">
          <div className="section-header">
            <h2 className="section-title">
              <span className="section-dot dot-orange" />
              Pricing, Taxes &amp; Remarks
            </h2>
          </div>

          <div className="field-grid-2">
            <div className="field-group">
              <label htmlFor="baseAmount">Base Amount / Rate</label>
              <CurrencyInput
                id="baseAmount"
                value={formData.baseAmount}
                onChange={(val) => onFieldChange('baseAmount', val)}
                placeholder="₹1,80,000"
              />
            </div>
            <div className="field-group">
              <label htmlFor="discount">Discount</label>
              <CurrencyInput
                id="discount"
                value={formData.discount}
                onChange={(val) => onFieldChange('discount', val)}
                placeholder="₹5,000"
              />
            </div>
          </div>

          <div className="field-group">
            <label>GST Mode</label>
            <div className="bank-toggle" role="radiogroup" aria-label="Quotation GST Mode">
              <button
                type="button"
                role="radio"
                aria-checked={formData.gstMode === 'split'}
                className={`bank-toggle-btn ${formData.gstMode === 'split' ? 'is-active' : ''}`}
                onClick={() => onGstModeChange('split')}
              >
                Split (SGST + CGST)
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={formData.gstMode === 'single'}
                className={`bank-toggle-btn ${formData.gstMode === 'single' ? 'is-active' : ''}`}
                onClick={() => onGstModeChange('single')}
              >
                Single GST
              </button>
            </div>
          </div>

          {formData.gstMode === 'split' ? (
            <div className="field-grid-2">
              <div className="field-group">
                <label htmlFor="sgstPercent">SGST %</label>
                <PercentInput
                  id="sgstPercent"
                  value={formData.sgstPercent}
                  onChange={(val) => onFieldChange('sgstPercent', val)}
                  placeholder="2.5%"
                />
              </div>
              <div className="field-group">
                <label htmlFor="cgstPercent">CGST %</label>
                <PercentInput
                  id="cgstPercent"
                  value={formData.cgstPercent}
                  onChange={(val) => onFieldChange('cgstPercent', val)}
                  placeholder="2.5%"
                />
              </div>
            </div>
          ) : (
            <div className="field-group">
              <label htmlFor="singleGstPercent">GST % (Single Rate)</label>
              <PercentInput
                id="singleGstPercent"
                value={formData.singleGstPercent}
                onChange={(val) => onFieldChange('singleGstPercent', val)}
                placeholder="8.9%"
              />
            </div>
          )}

          <div className="field-group">
            <label htmlFor="totalAmount">Total Amount (Incl. GST)</label>
            <CurrencyInput
              id="totalAmount"
              className="input-strong"
              value={formData.totalAmount}
              onChange={(val) => onFieldChange('totalAmount', val)}
              placeholder="₹1,83,750"
            />
          </div>

          <div className="field-group">
            <label htmlFor="amountInWords">Amount in Words</label>
            <input
              id="amountInWords"
              type="text"
              value={formData.amountInWords}
              onChange={(e) => onFieldChange('amountInWords', e.target.value)}
              placeholder="Rupees One Lakh Eighty-Three Thousand..."
            />
          </div>

          <div className="field-group">
            <label htmlFor="validityRemarks">Validity &amp; Remarks (Quotation Footer)</label>
            <textarea
              id="validityRemarks"
              rows={3}
              value={formData.validityRemarks}
              onChange={(e) => onFieldChange('validityRemarks', e.target.value)}
              placeholder="Validity, statutory fees, delivery timeline..."
            />
          </div>
        </section>

        {/* Section 5: Receiving Bank Account Selector */}
        <section className="form-card">
          <div className="section-header">
            <h2 className="section-title">
              <span className="section-dot dot-blue" />
              Receiving Bank Account
            </h2>
          </div>

          <div className="bank-toggle" role="radiogroup" aria-label="Receiving Bank Account">
            <button
              type="button"
              role="radio"
              aria-checked={formData.selectedBankId === 'primary'}
              className={`bank-toggle-btn ${formData.selectedBankId === 'primary' ? 'is-active' : ''}`}
              onClick={() => onBankSelect('primary')}
            >
              Account 1 · Canara Bank
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={formData.selectedBankId === 'secondary'}
              className={`bank-toggle-btn ${formData.selectedBankId === 'secondary' ? 'is-active' : ''}`}
              onClick={() => onBankSelect('secondary')}
            >
              Account 2 · Indian Overseas Bank
            </button>
          </div>

          {formData.selectedBankId === 'primary' ? (
            <div className="bank-primary-summary">
              <div>
                <strong>{LOCKED_DEFAULTS.bankName}</strong> · A/C{' '}
                <code className="mono">{LOCKED_DEFAULTS.bankAccountNo}</code>
              </div>
              <div>
                IFSC <code className="mono">{LOCKED_DEFAULTS.bankIfsc}</code> ·{' '}
                {LOCKED_DEFAULTS.bankBranch}
              </div>
            </div>
          ) : (
            <div className="bank-primary-summary">
              <div>
                <strong>{formData.secondaryBank.bankName}</strong> · A/C{' '}
                <code className="mono">{formData.secondaryBank.accountNo}</code>
              </div>
              <div>
                IFSC <code className="mono">{formData.secondaryBank.ifsc}</code> ·{' '}
                {formData.secondaryBank.branch}
              </div>
            </div>
          )}
        </section>

      </div>
    </aside>
  );
};
