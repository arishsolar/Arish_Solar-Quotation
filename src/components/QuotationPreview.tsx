import React from 'react';
import { QuotationFormData } from '../types';
import { LOCKED_DEFAULTS } from '../data/defaults';
import { CompanyLogo } from './CompanyLogo';
import { formatInr, parseCurrencyNumber } from '../utils/currency';
import arishStamp from '../../arish_stamp.png';

interface QuotationPreviewProps {
  data: QuotationFormData;
}

export const QuotationPreview: React.FC<QuotationPreviewProps> = ({ data }) => {
  const bomLines = data.bomDetails
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const remarkLines = data.validityRemarks
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  // Whole-rupee numeric parsing & reconciliation for SGST/CGST rows
  const parsedBase = parseCurrencyNumber(data.baseAmount);
  const baseNum = parsedBase !== null ? Math.round(parsedBase) : null;
  const discNum = Math.max(0, Math.round(parseCurrencyNumber(data.discount) ?? 0));
  const hasDiscount = discNum > 0;
  const sgstRate = Math.max(0, parseCurrencyNumber(data.sgstPercent) ?? 0);
  const cgstRate = Math.max(0, parseCurrencyNumber(data.cgstPercent) ?? 0);
  const singleGstRate = Math.max(0, parseCurrencyNumber(data.singleGstPercent) ?? 0);

  const taxableValue = baseNum !== null ? Math.max(0, baseNum - discNum) : null;
  const sgstAmount = taxableValue !== null ? Math.round(taxableValue * (sgstRate / 100)) : null;
  const cgstAmount = taxableValue !== null ? Math.round(taxableValue * (cgstRate / 100)) : null;
  const singleGstAmount =
    taxableValue !== null ? Math.round(taxableValue * (singleGstRate / 100)) : null;

  const formattedBase = formatInr(data.baseAmount) || '—';
  const formattedDiscount = formatInr(discNum);
  const formattedTotal = formatInr(data.totalAmount) || '—';

  const activeBank =
    data.selectedBankId === 'primary'
      ? {
          accountName: 'ARISH ENERGY SOLUTIONS PVT LTD',
          bankName: LOCKED_DEFAULTS.bankName,
          accountNo: LOCKED_DEFAULTS.bankAccountNo,
          ifsc: LOCKED_DEFAULTS.bankIfsc,
          branch: LOCKED_DEFAULTS.bankBranch,
        }
      : {
          accountName: data.secondaryBank.accountName || 'ARISH ENERGY SOLUTIONS PVT LTD',
          bankName: data.secondaryBank.bankName || '—',
          accountNo: data.secondaryBank.accountNo || '—',
          ifsc: data.secondaryBank.ifsc || '—',
          branch: data.secondaryBank.branch,
        };

  return (
    <article className="a4-sheet quotation-sheet" aria-label="Quotation A4 Preview">
      {/* Top Multi-Tone Logo Brand Accent Rule */}
      <div className="sheet-top-rule" />

      {/* Company Logo & Document Title Header */}
      <header className="qt-header">
        <div className="qt-company">
          <div className="qt-logo-box">
            <CompanyLogo className="qt-logo-img" />
          </div>
        </div>

        <div className="qt-doc-badge">
          <div className="qt-doc-type">QUOTATION</div>
          <table className="qt-meta-mini">
            <tbody>
              <tr>
                <th>Date</th>
                <td className="tabular">{data.date || '—'}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </header>

      {/* Two-Column Row: Quotation To | Quotation From */}
      <section className="qt-party-grid">
        <div className="qt-party-box qt-party-customer">
          <div className="box-label">Quotation To</div>
          <div className="party-name">{data.consumerName || 'Consumer Name'}</div>
          <div className="party-detail">{data.consumerAddress || 'Consumer Address'}</div>
          <div className="party-meta-row">
            <span>
              <strong>Contact:</strong>{' '}
              <span className="tabular">{data.contactNo || '—'}</span>
            </span>
            {data.consumerGstin.trim() && (
              <span>
                <strong>GSTIN:</strong>{' '}
                <span className="mono">{data.consumerGstin.trim()}</span>
              </span>
            )}
          </div>
        </div>

        <div className="qt-party-box qt-party-from">
          <div className="box-label">Quotation From</div>
          <div className="party-name">ARISH ENERGY SOLUTIONS PVT LTD</div>
          <div className="party-detail">
            {LOCKED_DEFAULTS.addressLine1}, {LOCKED_DEFAULTS.addressLine2}
          </div>
          <div className="party-meta-row">
            <span>
              <strong>Phone:</strong>{' '}
              <span className="tabular">{LOCKED_DEFAULTS.phone}</span>
            </span>{' '}
            <span>
              <strong>Email:</strong> {LOCKED_DEFAULTS.email}
            </span>
          </div>
          <div className="party-meta-row" style={{ marginTop: 3 }}>
            <span>
              <strong>GSTIN:</strong>{' '}
              <span className="mono">{LOCKED_DEFAULTS.gstin}</span>
            </span>
          </div>
        </div>
      </section>

      {/* Structured System & BOM Table */}
      <section className="qt-table-wrap">
        <table className="qt-items-table">
          <thead>
            <tr>
              <th className="col-sl">Sl.</th>
              <th className="col-desc">Description of System &amp; Bill of Materials (BOM)</th>
              <th className="col-qty">Qty</th>
              <th className="col-amt">Base Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="col-sl tabular">01</td>
              <td className="col-desc">
                <div className="item-system-title">
                  {data.systemTitle || 'Grid-Connected Solar PV System'}
                </div>
                {bomLines.length > 0 && (
                  <ul className="bom-list">
                    {bomLines.map((line, idx) => (
                      <li key={idx}>{line}</li>
                    ))}
                  </ul>
                )}
              </td>
              <td className="col-qty tabular">1 Set</td>
              <td className="col-amt tabular">{formattedBase}</td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* Bank Details + Tax & Total Summary Split */}
      <section className="qt-summary-split">
        <div className="qt-bank-box">
          <div className="box-label">Bank Details for Payment (RTGS / NEFT / UPI)</div>
          <table className="kv-table">
            <tbody>
              <tr>
                <th>Account Name</th>
                <td>
                  <strong>{activeBank.accountName}</strong>
                </td>
              </tr>
              <tr>
                <th>Bank Name</th>
                <td>{activeBank.bankName}</td>
              </tr>
              <tr>
                <th>Account No.</th>
                <td className="mono">{activeBank.accountNo}</td>
              </tr>
              <tr>
                <th>IFSC Code</th>
                <td className="mono">{activeBank.ifsc}</td>
              </tr>
              {activeBank.branch.trim() && (
                <tr>
                  <th>Branch</th>
                  <td>{activeBank.branch}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="qt-totals-box">
          <table className="totals-table">
            <tbody>
              <tr>
                <th>Base Amount</th>
                <td className="tabular">{formattedBase}</td>
              </tr>
              {hasDiscount && (
                <tr>
                  <th>Less: Discount</th>
                  <td className="tabular">{formattedDiscount}</td>
                </tr>
              )}
              <tr>
                <th>Taxable Value</th>
                <td className="tabular">
                  {taxableValue !== null ? formatInr(taxableValue) : '—'}
                </td>
              </tr>
              {data.gstMode === 'single' ? (
                <tr>
                  <th>GST ({data.singleGstPercent || '8.9%'})</th>
                  <td className="tabular">
                    {singleGstAmount !== null ? formatInr(singleGstAmount) : 'Included'}
                  </td>
                </tr>
              ) : (
                <>
                  <tr>
                    <th>SGST ({data.sgstPercent || '2.5%'})</th>
                    <td className="tabular">
                      {sgstAmount !== null ? formatInr(sgstAmount) : 'Included'}
                    </td>
                  </tr>
                  <tr>
                    <th>CGST ({data.cgstPercent || '2.5%'})</th>
                    <td className="tabular">
                      {cgstAmount !== null ? formatInr(cgstAmount) : 'Included'}
                    </td>
                  </tr>
                </>
              )}
              <tr className="total-grand-row">
                <th>Total Amount</th>
                <td className="tabular">{formattedTotal}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Amount in Words */}
      <section className="qt-words-bar">
        <span className="words-label">Amount in Words:</span>
        <span className="words-value">{data.amountInWords || '—'}</span>
      </section>

      {/* Footer: Validity/Remarks + Authorized Signatory */}
      <footer className="qt-footer">
        <div className="qt-remarks">
          <div className="box-label">Validity &amp; Remarks</div>
          {remarkLines.length > 0 ? (
            <div className="remarks-lines">
              {remarkLines.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          ) : (
            <p className="remarks-empty">Standard terms apply.</p>
          )}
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
        </div>
      </footer>
    </article>
  );
};
