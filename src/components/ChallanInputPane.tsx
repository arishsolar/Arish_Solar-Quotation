import React from 'react';
import { Printer, Download, Plus, Trash2, Copy, RefreshCw } from 'lucide-react';
import {
  DeliveryChallanFormData,
  DeliveryChallanItem,
  DocumentMode,
} from '../types';
import { CHALLAN_TYPE_PRESETS } from '../data/defaults';
import { CompanyLogo } from './CompanyLogo';
import { ModeSwitcher } from './ModeSwitcher';
import { CurrencyInput } from './CurrencyInput';
import { PercentInput } from './PercentInput';
import { formatDateInput, formatIndianPhone } from '../utils/formatters';
import {
  computeChallanItemTotals,
  computeChallanSummary,
  computeLumpSumSummary,
  formatInrExact,
  formatRoundOff,
} from '../utils/challan';
import { sanitizeNumericInput } from '../utils/currency';

interface ChallanInputPaneProps {
  activeMode: DocumentMode;
  onModeChange: (mode: DocumentMode) => void;
  challanData: DeliveryChallanFormData;
  onFieldChange: <K extends keyof DeliveryChallanFormData>(
    field: K,
    value: DeliveryChallanFormData[K],
  ) => void;
  onItemChange: (itemId: string, field: keyof DeliveryChallanItem, value: string) => void;
  onAddItem: () => void;
  onRemoveItem: (itemId: string) => void;
  onCopyFromQuotation: () => void;
  hasQuotationCustomer: boolean;
  onPrint: () => void;
  canInstall: boolean;
  onInstall: () => void;
  hasUpdate: boolean;
  isUpdating: boolean;
  onUpdate: () => void;
}

export const ChallanInputPane: React.FC<ChallanInputPaneProps> = ({
  activeMode,
  onModeChange,
  challanData,
  onFieldChange,
  onItemChange,
  onAddItem,
  onRemoveItem,
  onCopyFromQuotation,
  hasQuotationCustomer,
  onPrint,
  canInstall,
  onInstall,
  hasUpdate,
  isUpdating,
  onUpdate,
}) => {
  const isItemized = challanData.pricingMode === 'itemized';
  const summary = isItemized
    ? computeChallanSummary(challanData.items)
    : computeLumpSumSummary(challanData);

  return (
    <aside className="input-pane no-print">
      {/* Sticky Top Control Header with Company Logo & Mode Switcher */}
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
                title="Install Arish Solar Studio"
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

      <div className="pane-scroll">
        {/* Section 1: Challan Metadata */}
        <section className="form-card">
          <div className="section-header">
            <h2 className="section-title">
              <span className="section-dot dot-navy" />
              Challan Details
            </h2>
          </div>

          <div className="field-grid-2">
            <div className="field-group">
              <label htmlFor="dc-no">Delivery Challan #</label>
              <input
                id="dc-no"
                type="text"
                className="mono-input"
                value={challanData.challanNo}
                onChange={(e) => onFieldChange('challanNo', e.target.value)}
                placeholder="DC-001"
              />
            </div>
            <div className="field-group">
              <label htmlFor="dc-ref">
                Ref # <span className="label-optional">(Optional)</span>
              </label>
              <input
                id="dc-ref"
                type="text"
                className="mono-input"
                value={challanData.refNo}
                onChange={(e) => onFieldChange('refNo', e.target.value)}
                placeholder="PO / Quote Ref"
              />
            </div>
          </div>

          <div className="field-grid-3">
            <div className="field-group">
              <label htmlFor="dc-challan-date">Challan Date</label>
              <input
                id="dc-challan-date"
                type="text"
                inputMode="numeric"
                maxLength={10}
                className="tabular-input"
                value={challanData.challanDate}
                onChange={(e) =>
                  onFieldChange(
                    'challanDate',
                    formatDateInput(e.target.value, challanData.challanDate),
                  )
                }
                placeholder="DD-MM-YYYY"
              />
            </div>
            <div className="field-group">
              <label htmlFor="dc-order-date">Order Date</label>
              <input
                id="dc-order-date"
                type="text"
                inputMode="numeric"
                maxLength={10}
                className="tabular-input"
                value={challanData.orderDate}
                onChange={(e) =>
                  onFieldChange(
                    'orderDate',
                    formatDateInput(e.target.value, challanData.orderDate),
                  )
                }
                placeholder="DD-MM-YYYY"
              />
            </div>
            <div className="field-group">
              <label htmlFor="dc-dispatch-date">Dispatch Date</label>
              <input
                id="dc-dispatch-date"
                type="text"
                inputMode="numeric"
                maxLength={10}
                className="tabular-input"
                value={challanData.dispatchDate}
                onChange={(e) =>
                  onFieldChange(
                    'dispatchDate',
                    formatDateInput(e.target.value, challanData.dispatchDate),
                  )
                }
                placeholder="DD-MM-YYYY"
              />
            </div>
          </div>

          <div className="field-grid-3">
            <div className="field-group">
              <label htmlFor="dc-type">Challan Type</label>
              <input
                id="dc-type"
                type="text"
                list="dc-type-presets"
                value={challanData.challanType}
                onChange={(e) => onFieldChange('challanType', e.target.value)}
                placeholder="Supply of Goods"
              />
              <datalist id="dc-type-presets">
                {CHALLAN_TYPE_PRESETS.map((preset) => (
                  <option key={preset} value={preset} />
                ))}
              </datalist>
            </div>
            <div className="field-group">
              <label htmlFor="dc-hsn">HSN / SAC</label>
              <input
                id="dc-hsn"
                type="text"
                className="mono-input"
                value={challanData.hsnSac}
                onChange={(e) => onFieldChange('hsnSac', e.target.value)}
                placeholder="76109020"
              />
            </div>
            <div className="field-group">
              <label htmlFor="dc-pos">Place of Supply</label>
              <input
                id="dc-pos"
                type="text"
                value={challanData.placeOfSupply}
                onChange={(e) => onFieldChange('placeOfSupply', e.target.value)}
                placeholder="West Bengal (19)"
              />
            </div>
          </div>
        </section>

        {/* Section 2: Bill To / Consignee */}
        <section className="form-card">
          <div className="section-header">
            <h2 className="section-title">
              <span className="section-dot dot-blue" />
              Bill To / Consignee
            </h2>
            {hasQuotationCustomer && (
              <button
                type="button"
                className="btn-copy-inline"
                onClick={onCopyFromQuotation}
                title="Copy consumer name, phone, address & GSTIN from Quotation"
              >
                <Copy size={12} />
                <span>Copy from Quote</span>
              </button>
            )}
          </div>

          <div className="field-grid-2">
            <div className="field-group">
              <label htmlFor="dc-consignee-name">Consignee / Client Name</label>
              <input
                id="dc-consignee-name"
                type="text"
                value={challanData.consigneeName}
                onChange={(e) => onFieldChange('consigneeName', e.target.value)}
                placeholder="Client or company name"
              />
            </div>
            <div className="field-group">
              <label htmlFor="dc-consignee-phone">Phone No.</label>
              <input
                id="dc-consignee-phone"
                type="text"
                inputMode="tel"
                className="tabular-input"
                value={challanData.consigneePhone}
                onChange={(e) =>
                  onFieldChange('consigneePhone', formatIndianPhone(e.target.value))
                }
                placeholder="+91 98320 00000"
              />
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="dc-consignee-address">Address</label>
            <textarea
              id="dc-consignee-address"
              rows={2}
              value={challanData.consigneeAddress}
              onChange={(e) => onFieldChange('consigneeAddress', e.target.value)}
              placeholder="Street, Locality, City, State, PIN"
            />
          </div>

          <div className="field-group">
            <label htmlFor="dc-consignee-gstin">
              GSTIN <span className="label-optional">(Optional)</span>
            </label>
            <input
              id="dc-consignee-gstin"
              type="text"
              className="mono-input"
              value={challanData.consigneeGstin}
              onChange={(e) => onFieldChange('consigneeGstin', e.target.value.toUpperCase())}
              placeholder="Leave blank if unregistered"
            />
          </div>
        </section>

        {/* Section 3: Line Items & GST */}
        <section className="form-card">
          <div className="section-header">
            <h2 className="section-title">
              <span className="section-dot dot-green" />
              Items ({challanData.items.length})
            </h2>
            <button type="button" className="btn-add-item" onClick={onAddItem}>
              <Plus size={13} />
              <span>Add Item</span>
            </button>
          </div>

          <div className="field-group">
            <label>Billing Structure</label>
            <div className="bank-toggle" role="radiogroup" aria-label="Delivery Challan Billing Mode">
              <button
                type="button"
                role="radio"
                aria-checked={!isItemized}
                className={`bank-toggle-btn ${!isItemized ? 'is-active' : ''}`}
                onClick={() => onFieldChange('pricingMode', 'non-itemized')}
              >
                Non-Itemized
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={isItemized}
                className={`bank-toggle-btn ${isItemized ? 'is-active' : ''}`}
                onClick={() => onFieldChange('pricingMode', 'itemized')}
              >
                Itemized
              </button>
            </div>
          </div>

          <div className="challan-options-row">
            <label className="inline-toggle">
              <input
                type="checkbox"
                checked={challanData.showPricing}
                onChange={(e) => onFieldChange('showPricing', e.target.checked)}
              />
              <span>Show Pricing &amp; GST</span>
            </label>
            {isItemized && challanData.showPricing && (
              <label className="inline-toggle">
                <input
                  type="checkbox"
                  checked={challanData.showIgst}
                  onChange={(e) => onFieldChange('showIgst', e.target.checked)}
                />
                <span>Show IGST Column</span>
              </label>
            )}
          </div>

          <div className="dc-items-list">
            {challanData.items.map((item, idx) => {
              const t = computeChallanItemTotals(item);
              return (
                <div key={item.id} className="dc-item-card">
                  <div className="dc-item-card-head">
                    <span className="dc-item-index">Item #{idx + 1}</span>
                    {isItemized && challanData.showPricing && (
                      <span className="dc-item-taxable tabular">
                        Taxable: <strong>{formatInrExact(t.taxableValue)}</strong>
                      </span>
                    )}
                    {challanData.items.length > 1 && (
                      <button
                        type="button"
                        className="btn-remove-item"
                        onClick={() => onRemoveItem(item.id)}
                        title={`Remove item ${idx + 1}`}
                        aria-label={`Remove item ${idx + 1}`}
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>

                  <div className="field-group">
                    <label htmlFor={`dc-desc-${item.id}`}>Item Description</label>
                    <input
                      id={`dc-desc-${item.id}`}
                      type="text"
                      value={item.description}
                      onChange={(e) => onItemChange(item.id, 'description', e.target.value)}
                      placeholder="e.g. 545W Mono PERC Solar Panel"
                    />
                  </div>

                  <div className={isItemized && challanData.showPricing ? 'field-grid-2' : 'field-group'}>
                    <div className="field-group">
                      <label htmlFor={`dc-qty-${item.id}`}>Qty</label>
                      <input
                        id={`dc-qty-${item.id}`}
                        type="text"
                        inputMode="decimal"
                        className="tabular-input"
                        value={item.qty}
                        onChange={(e) =>
                          onItemChange(item.id, 'qty', sanitizeNumericInput(e.target.value))
                        }
                        placeholder="1"
                      />
                    </div>
                    {isItemized && challanData.showPricing && (
                      <div className="field-group">
                        <label htmlFor={`dc-price-${item.id}`}>Price / Item</label>
                        <CurrencyInput
                          id={`dc-price-${item.id}`}
                          value={item.pricePerItem}
                          onChange={(val) => onItemChange(item.id, 'pricePerItem', val)}
                          placeholder="₹0"
                        />
                      </div>
                    )}
                  </div>

                  {isItemized && challanData.showPricing && (
                    <div className={challanData.showIgst ? 'field-grid-3' : 'field-grid-2'}>
                      <div className="field-group">
                        <label htmlFor={`dc-cgst-${item.id}`}>CGST %</label>
                        <PercentInput
                          id={`dc-cgst-${item.id}`}
                          value={item.cgstRate}
                          onChange={(val) => onItemChange(item.id, 'cgstRate', val)}
                          placeholder="9%"
                        />
                      </div>
                      <div className="field-group">
                        <label htmlFor={`dc-sgst-${item.id}`}>SGST %</label>
                        <PercentInput
                          id={`dc-sgst-${item.id}`}
                          value={item.sgstRate}
                          onChange={(val) => onItemChange(item.id, 'sgstRate', val)}
                          placeholder="9%"
                        />
                      </div>
                      {challanData.showIgst && (
                        <div className="field-group">
                          <label htmlFor={`dc-igst-${item.id}`}>IGST %</label>
                          <PercentInput
                            id={`dc-igst-${item.id}`}
                            value={item.igstRate}
                            onChange={(val) => onItemChange(item.id, 'igstRate', val)}
                            placeholder="18%"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 4: Summary & Notes */}
        <section className="form-card">
          <div className="section-header">
            <h2 className="section-title">
              <span className="section-dot dot-orange" />
              {challanData.showPricing ? 'Totals & Notes' : 'Dispatch Notes'}
            </h2>
          </div>

          {!isItemized && challanData.showPricing && (
            <>
              <div className="field-group">
                <label htmlFor="dc-lump-subtotal">Sub Total (Before GST)</label>
                <CurrencyInput
                  id="dc-lump-subtotal"
                  value={challanData.lumpSumSubTotal}
                  onChange={(val) => onFieldChange('lumpSumSubTotal', val)}
                  placeholder="₹1,80,000"
                />
              </div>

              <div className="field-group">
                <label>GST Mode</label>
                <div className="bank-toggle" role="radiogroup" aria-label="Challan GST Mode">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={challanData.lumpSumGstMode === 'split'}
                    className={`bank-toggle-btn ${challanData.lumpSumGstMode === 'split' ? 'is-active' : ''}`}
                    onClick={() => onFieldChange('lumpSumGstMode', 'split')}
                  >
                    Split (CGST + SGST)
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={challanData.lumpSumGstMode === 'single'}
                    className={`bank-toggle-btn ${challanData.lumpSumGstMode === 'single' ? 'is-active' : ''}`}
                    onClick={() => onFieldChange('lumpSumGstMode', 'single')}
                  >
                    IGST
                  </button>
                </div>
              </div>

              {challanData.lumpSumGstMode === 'split' ? (
                <div className="field-grid-2">
                  <div className="field-group">
                    <label htmlFor="dc-lump-cgst">CGST %</label>
                    <PercentInput
                      id="dc-lump-cgst"
                      value={challanData.lumpSumCgstRate}
                      onChange={(val) => onFieldChange('lumpSumCgstRate', val)}
                      placeholder="9%"
                    />
                  </div>
                  <div className="field-group">
                    <label htmlFor="dc-lump-sgst">SGST %</label>
                    <PercentInput
                      id="dc-lump-sgst"
                      value={challanData.lumpSumSgstRate}
                      onChange={(val) => onFieldChange('lumpSumSgstRate', val)}
                      placeholder="9%"
                    />
                  </div>
                </div>
              ) : (
                <div className="field-group">
                  <label htmlFor="dc-lump-single-gst">IGST % (Inter-State)</label>
                  <PercentInput
                    id="dc-lump-single-gst"
                    value={challanData.lumpSumSingleGstRate}
                    onChange={(val) => onFieldChange('lumpSumSingleGstRate', val)}
                    placeholder="18%"
                  />
                </div>
              )}

              <div className="field-group">
                <label htmlFor="dc-lump-grand">Grand Total (Incl. GST)</label>
                <CurrencyInput
                  id="dc-lump-grand"
                  className="input-strong"
                  value={challanData.lumpSumGrandTotal}
                  onChange={(val) => onFieldChange('lumpSumGrandTotal', val)}
                  placeholder="₹1,89,000"
                />
              </div>
            </>
          )}

          {challanData.showPricing && (
            <div className="dc-live-summary tabular">
              <div>
                <span>Sub Total</span>
                <strong>{formatInrExact(summary.subTotal)}</strong>
              </div>
              <div>
                <span>Total Tax</span>
                <strong>{formatInrExact(summary.totalTax)}</strong>
              </div>
              <div>
                <span>Rounded Off</span>
                <strong>{formatRoundOff(summary.roundOff)}</strong>
              </div>
              <div className="dc-live-grand">
                <span>Grand Total</span>
                <strong>{formatInrExact(summary.grandTotal)}</strong>
              </div>
            </div>
          )}

          <div className="field-group">
            <label htmlFor="dc-notes">Notes / Dispatch Remarks</label>
            <textarea
              id="dc-notes"
              rows={3}
              value={challanData.notes}
              onChange={(e) => onFieldChange('notes', e.target.value)}
              placeholder="Vehicle no., transporter, e-Way bill no., site contact, or special instructions..."
            />
          </div>
        </section>
      </div>
    </aside>
  );
};
