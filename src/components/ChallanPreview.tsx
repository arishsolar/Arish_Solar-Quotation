import React from 'react';
import { DeliveryChallanFormData } from '../types';
import { LOCKED_DEFAULTS } from '../data/defaults';
import { CompanyLogo } from './CompanyLogo';
import {
  computeChallanItemTotals,
  computeChallanSummary,
  computeLumpSumSummary,
  formatInrExact,
  formatRate,
  formatRoundOff,
} from '../utils/challan';
import { numberToIndianWords } from '../utils/currency';
import arishStamp from '../../arish_stamp.png';

interface ChallanPreviewProps {
  data: DeliveryChallanFormData;
}

export const ChallanPreview: React.FC<ChallanPreviewProps> = ({ data }) => {
  const isItemized = data.pricingMode === 'itemized';
  const showItemColumns = isItemized && data.showPricing;
  const showIgst = showItemColumns && data.showIgst;
  const showPricing = data.showPricing;

  const itemizedSummary = computeChallanSummary(data.items);
  const lumpSummary = computeLumpSumSummary(data);
  const summary = isItemized ? itemizedSummary : lumpSummary;

  const noteLines = data.notes
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const amountWords = summary.grandTotal > 0 ? numberToIndianWords(summary.grandTotal) : '—';

  return (
    <article className="a4-sheet challan-sheet" aria-label="Delivery Challan A4 Preview">
      {/* Top Multi-Tone Logo Brand Accent Rule */}
      <div className="sheet-top-rule" />

      {/* Header: Company Logo + Branded Document Badge */}
      <header className="dc-header">
        <div className="dc-brand-block">
          <CompanyLogo className="dc-logo-img" />
          <div className="dc-company-tagline">{LOCKED_DEFAULTS.tagline}</div>
        </div>

        <div className="qt-doc-badge dc-doc-badge">
          <div className="qt-doc-type">DELIVERY CHALLAN</div>
          <div className="dc-no-pill mono">
            {data.challanNo.trim() ? `Challan # ${data.challanNo.trim()}` : 'Challan # —'}
          </div>
          {data.refNo.trim() && (
            <div className="dc-ref-line">
              <span>Ref #:</span> <strong className="mono">{data.refNo.trim()}</strong>
            </div>
          )}
        </div>
      </header>

      {/* Dispatch Dates & Type Ribbon */}
      <section className="dc-meta-strip">
        <div className="dc-meta-cell">
          <span className="dc-meta-label">Challan Date</span>
          <span className="dc-meta-value tabular">{data.challanDate || '—'}</span>
        </div>
        <div className="dc-meta-cell">
          <span className="dc-meta-label">Order Date</span>
          <span className="dc-meta-value tabular">{data.orderDate || '—'}</span>
        </div>
        <div className="dc-meta-cell">
          <span className="dc-meta-label">Dispatch Date</span>
          <span className="dc-meta-value tabular">{data.dispatchDate || '—'}</span>
        </div>
        <div className="dc-meta-cell dc-meta-cell-type">
          <span className="dc-meta-label">Challan Type</span>
          <span className="dc-type-badge">{data.challanType.trim() || 'Supply of Goods'}</span>
        </div>
        <div className="dc-meta-cell">
          <span className="dc-meta-label">HSN / SAC</span>
          <span className="dc-meta-value mono">{data.hsnSac.trim() || '—'}</span>
        </div>
      </section>

      {/* Two-Column Party Grid: Bill To / Consignee | Dispatched From */}
      <section className="qt-party-grid">
        <div className="qt-party-box qt-party-customer">
          <div className="box-label">Bill To / Consignee</div>
          <div className="party-name">{data.consigneeName.trim() || 'Consignee / Client Name'}</div>
          <div className="party-detail">
            {data.consigneeAddress.trim() || 'Delivery / Billing Address'}
          </div>
          <div className="party-meta-row">
            <span>
              <strong>Phone:</strong>{' '}
              <span className="tabular">{data.consigneePhone.trim() || '—'}</span>
            </span>{' '}
            {data.consigneeGstin.trim() && (
              <span>
                <strong>GSTIN:</strong>{' '}
                <span className="mono">{data.consigneeGstin.trim()}</span>
              </span>
            )}
          </div>
          {data.placeOfSupply.trim() && (
            <div className="dc-pos-row">
              <strong>Place of Supply:</strong> {data.placeOfSupply.trim()}
            </div>
          )}
        </div>

        <div className="qt-party-box qt-party-from">
          <div className="box-label">Dispatched From</div>
          <div className="party-name">ARISH ENERGY SOLUTIONS PVT LTD</div>
          <div className="party-detail">
            {LOCKED_DEFAULTS.addressLine1}
            <br />
            {LOCKED_DEFAULTS.addressLine2}
          </div>
          <div className="party-meta-row">
            <span>
              <strong>Phone:</strong>{' '}
              <span className="tabular">{LOCKED_DEFAULTS.phone}</span>
            </span>
            <span>
              <strong>Email:</strong> {LOCKED_DEFAULTS.email}
            </span>
          </div>
          <div className="dc-pos-row">
            <strong>GSTIN:</strong>{' '}
            <span className="mono">{LOCKED_DEFAULTS.gstin}</span>
          </div>
        </div>
      </section>

      {/* Items & GST Table */}
      <section className="dc-table-wrap">
        <table className={`dc-items-table ${showIgst ? 'has-igst' : ''}`}>
          <thead>
            {showItemColumns ? (
              <>
                <tr>
                  <th rowSpan={2} className="dc-col-sl">
                    Sl.
                  </th>
                  <th rowSpan={2} className="dc-col-desc">
                    Item Description
                  </th>
                  <th rowSpan={2} className="dc-col-qty">
                    Qty
                  </th>
                  <th rowSpan={2} className="dc-col-rate">
                    Price / Item
                  </th>
                  <th rowSpan={2} className="dc-col-taxable">
                    Taxable Value
                  </th>
                  <th colSpan={2} className="dc-col-tax-group">
                    CGST
                  </th>
                  <th colSpan={2} className="dc-col-tax-group">
                    SGST
                  </th>
                  {showIgst && (
                    <th colSpan={2} className="dc-col-tax-group">
                      IGST
                    </th>
                  )}
                </tr>
                <tr className="dc-subhead-row">
                  <th className="dc-col-tax-rate">Rate</th>
                  <th className="dc-col-tax-amt">Amt.</th>
                  <th className="dc-col-tax-rate">Rate</th>
                  <th className="dc-col-tax-amt">Amt.</th>
                  {showIgst && (
                    <>
                      <th className="dc-col-tax-rate">Rate</th>
                      <th className="dc-col-tax-amt">Amt.</th>
                    </>
                  )}
                </tr>
              </>
            ) : (
              <tr>
                <th className="dc-col-sl">Sl.</th>
                <th className="dc-col-desc">Item Description</th>
                <th className="dc-col-qty-wide">Quantity</th>
              </tr>
            )}
          </thead>
          <tbody>
            {data.items.map((item, idx) => {
              const t = computeChallanItemTotals(item);
              return (
                <tr key={item.id}>
                  <td className="dc-col-sl tabular">{idx + 1}</td>
                  <td className="dc-col-desc">
                    <span className="dc-item-title">
                      {item.description.trim() || 'Item description'}
                    </span>
                  </td>
                  {showItemColumns ? (
                    <>
                      <td className="dc-col-qty tabular">{t.qty || 0}</td>
                      <td className="dc-col-rate tabular">{formatInrExact(t.pricePerItem)}</td>
                      <td className="dc-col-taxable tabular">
                        {formatInrExact(t.taxableValue)}
                      </td>
                      <td className="dc-col-tax-rate tabular">{formatRate(t.cgstRate)}</td>
                      <td className="dc-col-tax-amt tabular">{formatInrExact(t.cgstAmt)}</td>
                      <td className="dc-col-tax-rate tabular">{formatRate(t.sgstRate)}</td>
                      <td className="dc-col-tax-amt tabular">{formatInrExact(t.sgstAmt)}</td>
                      {showIgst && (
                        <>
                          <td className="dc-col-tax-rate tabular">{formatRate(t.igstRate)}</td>
                          <td className="dc-col-tax-amt tabular">{formatInrExact(t.igstAmt)}</td>
                        </>
                      )}
                    </>
                  ) : (
                    <td className="dc-col-qty-wide tabular">{t.qty || 0}</td>
                  )}
                </tr>
              );
            })}
            {!showItemColumns && (
              <tr className="dc-qty-total-row">
                <td colSpan={2} className="dc-qty-total-label">
                  Total Quantity Dispatched ({data.items.length} line{' '}
                  {data.items.length === 1 ? 'item' : 'items'})
                </td>
                <td className="dc-col-qty-wide tabular">{summary.totalQty}</td>
              </tr>
            )}
          </tbody>
        </table>
      </section>

      {/* Bottom Summary Split: Words + Notes | Totals Box */}
      {showPricing ? (
        <section className="dc-summary-split">
          <div className="dc-notes-words">
            <div className="qt-words-bar dc-words-compact">
              <span className="words-label dc-words-label">Amount in Words</span>
              <span className="words-value">{amountWords}</span>
            </div>
            <div className="dc-notes-box">
              <div className="box-label">Notes &amp; Dispatch Remarks</div>
              {noteLines.length > 0 ? (
                <div className="remarks-lines">
                  {noteLines.map((line, i) => (
                    <p key={i}>{line}</p>
                  ))}
                </div>
              ) : (
                <p className="remarks-empty">
                  Goods dispatched against confirmed order. Please verify quantity upon receipt.
                </p>
              )}
            </div>
          </div>

          <div className="qt-totals-box dc-totals-box">
            <table className="totals-table">
              <tbody>
                <tr>
                  <th>Sub Total</th>
                  <td className="tabular">{formatInrExact(summary.subTotal)}</td>
                </tr>
                {isItemized ? (
                  <>
                    {itemizedSummary.totalCgst > 0 && (
                      <tr className="dc-tax-subrow">
                        <th>CGST</th>
                        <td className="tabular">{formatInrExact(itemizedSummary.totalCgst)}</td>
                      </tr>
                    )}
                    {itemizedSummary.totalSgst > 0 && (
                      <tr className="dc-tax-subrow">
                        <th>SGST</th>
                        <td className="tabular">{formatInrExact(itemizedSummary.totalSgst)}</td>
                      </tr>
                    )}
                    {itemizedSummary.totalIgst > 0 && (
                      <tr className="dc-tax-subrow">
                        <th>IGST</th>
                        <td className="tabular">{formatInrExact(itemizedSummary.totalIgst)}</td>
                      </tr>
                    )}
                  </>
                ) : data.lumpSumGstMode === 'single' ? (
                  <tr className="dc-tax-subrow">
                    <th>IGST ({formatRate(lumpSummary.singleGstRate)})</th>
                    <td className="tabular">{formatInrExact(lumpSummary.totalSingleGst)}</td>
                  </tr>
                ) : (
                  <>
                    <tr className="dc-tax-subrow">
                      <th>CGST ({formatRate(lumpSummary.cgstRate)})</th>
                      <td className="tabular">{formatInrExact(lumpSummary.totalCgst)}</td>
                    </tr>
                    <tr className="dc-tax-subrow">
                      <th>SGST ({formatRate(lumpSummary.sgstRate)})</th>
                      <td className="tabular">{formatInrExact(lumpSummary.totalSgst)}</td>
                    </tr>
                  </>
                )}
                <tr>
                  <th>Total Tax</th>
                  <td className="tabular">{formatInrExact(summary.totalTax)}</td>
                </tr>
                {Math.abs(summary.roundOff) >= 0.005 && (
                  <tr>
                    <th>Rounded Off</th>
                    <td className="tabular">{formatRoundOff(summary.roundOff)}</td>
                  </tr>
                )}
                <tr className="total-grand-row">
                  <th>Grand Total</th>
                  <td className="tabular">{formatInrExact(summary.grandTotal)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section className="dc-notes-box dc-notes-full">
          <div className="box-label">Notes &amp; Dispatch Remarks</div>
          {noteLines.length > 0 ? (
            <div className="remarks-lines">
              {noteLines.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          ) : (
            <p className="remarks-empty">
              Quantity-only delivery challan for site dispatch / movement of goods.
            </p>
          )}
        </section>
      )}

      {/* Declaration & Dual Signatures Footer */}
      <footer className="dc-footer">
        <div className="dc-declaration">
          Certified that the items listed above are dispatched in good order and condition. Not for
          sale unless accompanied by a valid tax invoice.
        </div>

        <div className="dc-signatures-grid">
          <div className="dc-receiver-sign">
            <div className="dc-sign-space" />
            <div className="dc-sign-line" />
            <div className="sign-for">Receiver&apos;s Signature &amp; Stamp</div>
            <div className="dc-sign-caption">Received the above goods in good condition</div>
          </div>

          <div className="qt-signatory">
            <img
              src={arishStamp}
              alt="Arish Energy Solutions Pvt Ltd Official Stamp"
              className="qt-stamp-img"
              onError={(e) => {
                const img = e.currentTarget;
                if (!img.dataset.fallback) {
                  img.dataset.fallback = '1';
                  img.src = './arish_stamp.png';
                }
              }}
            />
            <div className="sign-for">For ARISH ENERGY SOLUTIONS PVT LTD</div>
            <div className="dc-sign-caption">Authorised Signatory</div>
          </div>
        </div>

        <div className="dc-bottom-brand">
          <span>{LOCKED_DEFAULTS.companyName}</span>
          <span>·</span>
          <span>Siliguri, West Bengal - 734004</span>
          <span>·</span>
          <span>GSTIN: {LOCKED_DEFAULTS.gstin}</span>
          <span>·</span>
          <span>{LOCKED_DEFAULTS.email}</span>
        </div>
      </footer>
    </article>
  );
};
