import {
  DeliveryChallanFormData,
  DeliveryChallanItem,
  LockedCompanyDefaults,
  QuotationFormData,
} from '../types';
import { getTodayDateDDMMYYYY } from '../utils/formatters';

export const LOCKED_DEFAULTS: LockedCompanyDefaults = {
  companyName: 'Arish Energy Solutions Pvt Ltd',
  tagline: 'Solar EPC & Rooftop Solutions',
  addressLine1: 'Desh Bandhupara, Siliguri, Darjeeling',
  addressLine2: 'West Bengal, Pincode - 734004',
  gstin: '19ABFCA4919F1ZM',
  pan: 'ABFCA4919F',
  phone: '+91 89725 72308',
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
  gstMode: 'split',
  singleGstPercent: '8.9%',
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

export const CHALLAN_TYPE_PRESETS = [
  'Supply of Goods',
  'Job work',
  'For Installation / Site',
  'Returnable',
  'Sales Return',
];

export function createEmptyChallanItem(id?: string): DeliveryChallanItem {
  return {
    id: id ?? `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    description: '',
    qty: '1',
    pricePerItem: '',
    cgstRate: '9%',
    sgstRate: '9%',
    igstRate: '0%',
  };
}

export const INITIAL_CHALLAN_DATA: DeliveryChallanFormData = {
  challanNo: 'DC-001',
  challanDate: getTodayDateDDMMYYYY(),
  orderDate: getTodayDateDDMMYYYY(),
  dispatchDate: getTodayDateDDMMYYYY(),
  refNo: '',
  challanType: 'Supply of Goods',
  hsnSac: '76109020',
  placeOfSupply: 'West Bengal (19)',
  consigneeName: '',
  consigneeAddress: '',
  consigneePhone: '+91 ',
  consigneeGstin: '',
  pricingMode: 'non-itemized',
  showPricing: true,
  showIgst: false,
  lumpSumSubTotal: '',
  lumpSumGrandTotal: '',
  lumpSumGstMode: 'split',
  lumpSumCgstRate: '9%',
  lumpSumSgstRate: '9%',
  lumpSumSingleGstRate: '18%',
  items: [createEmptyChallanItem('item-1')],
  notes: '',
};
