import { LockedCompanyDefaults, QuotationFormData } from '../types';
import { getTodayDateDDMMYYYY } from '../utils/formatters';

export const LOCKED_DEFAULTS: LockedCompanyDefaults = {
  companyName: 'Arish Energy Solutions Pvt Ltd',
  tagline: 'Solar EPC & Rooftop Solutions',
  addressLine1: 'Desh Bandhupara, Siliguri, Darjeeling',
  addressLine2: 'West Bengal, Pincode - 734004',
  gstin: '19ABFCA4919F1ZM',
  pan: 'ABFCA4919F',
  phone: '+91 98320 00000',
  email: 'info@arishsolar.in',
  bankName: 'CANARA BANK',
  bankAccountNo: '120040240067',
  bankIfsc: 'CNRB0019530',
  bankBranch: 'Siliguri Main Branch, West Bengal',
};

export const INITIAL_FORM_DATA: QuotationFormData = {
  quotationRef: '',
  date: getTodayDateDDMMYYYY(),
  consumerName: '',
  contactNo: '+91 ',
  consumerAddress: '',
  consumerGstin: '',
  systemTitle: '',
  bomDetails: '',
  baseAmount: '',
  discount: '',
  sgstPercent: '2.5%',
  cgstPercent: '2.5%',
  totalAmount: '',
  amountInWords: '',
  validityRemarks: '',
  selectedBankId: 'primary',
  secondaryBank: {
    accountName: 'ARISH ENERGY SOLUTIONS PVT LTD',
    bankName: 'INDIAN OVERSEAS BANK',
    accountNo: '325102000000702',
    ifsc: 'IOBA0003251',
    branch: 'STATION FEEDER ROAD',
  },
};
