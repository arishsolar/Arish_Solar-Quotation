export type BankAccountId = 'primary' | 'secondary';

export interface SecondaryBankDetails {
  accountName: string;
  bankName: string;
  accountNo: string;
  ifsc: string;
  branch: string;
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
