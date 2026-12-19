export type DocumentMode = 'quotation' | 'challan';

export type BankAccountId = 'primary' | 'secondary';

export type QuotationGstMode = 'split' | 'single';

export type ChallanPricingMode = 'non-itemized' | 'itemized';

export interface SecondaryBankDetails {
  accountName: string;
  bankName: string;
  accountNo: string;
  ifsc: string;
  branch: string;
}

export interface DeliveryChallanItem {
  id: string;
  description: string;
  qty: string;
  pricePerItem: string;
  cgstRate: string;
  sgstRate: string;
  igstRate: string;
}

export interface DeliveryChallanFormData {
  // Document Metadata
  challanNo: string;
  challanDate: string;
  orderDate: string;
  dispatchDate: string;
  refNo: string;
  challanType: string;
  hsnSac: string;
  placeOfSupply: string;

  // Bill To / Consignee
  consigneeName: string;
  consigneeAddress: string;
  consigneePhone: string;
  consigneeGstin: string;

  // Display & billing options
  pricingMode: ChallanPricingMode;
  showPricing: boolean;
  showIgst: boolean;

  // Non-itemized (lump-sum) pricing at bottom
  lumpSumSubTotal: string;
  lumpSumGrandTotal: string;
  lumpSumGstMode: QuotationGstMode;
  lumpSumCgstRate: string;
  lumpSumSgstRate: string;
  lumpSumSingleGstRate: string;

  // Items
  items: DeliveryChallanItem[];

  // Footer Notes
  notes: string;
}

export interface QuotationFormData {
  // Document & Customer Details
  quotationRef: string;
  date: string;
  consumerName: string;
  contactNo: string;
  consumerAddress: string;
  consumerGstin: string;

  // System & Pricing Details (v1: plain text)
  systemTitle: string;
  bomDetails: string;
  baseAmount: string;
  discount: string;
  gstMode: QuotationGstMode;
  singleGstPercent: string;
  sgstPercent: string;
  cgstPercent: string;
  totalAmount: string;
  amountInWords: string;

  // Quotation footer remarks
  validityRemarks: string;

  // Receiving Bank Account Selection
  selectedBankId: BankAccountId;
  secondaryBank: SecondaryBankDetails;
}

export interface LockedCompanyDefaults {
  companyName: string;
  tagline: string;
  addressLine1: string;
  addressLine2: string;
  gstin: string;
  pan: string;
  phone: string;
  email: string;
  bankName: string;
  bankAccountNo: string;
  bankIfsc: string;
  bankBranch: string;
}
