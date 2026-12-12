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
  quotationRef: 'AESPL/26-27/QT-176',
  date: getTodayDateDDMMYYYY(),
  consumerName: 'Subrata Chatterjee',
  contactNo: '+91 94340 58219',
  consumerAddress: 'Hakimpara, Ward No. 15, Siliguri, Dist. Darjeeling, West Bengal – 734001',
  consumerGstin: '',
  systemTitle: '3KW OnGrid Solar DCR single phase System Item',
  bomDetails: [
    'Solar Panels: 6 x 545Wp Mono PERC Half-Cut DCR Modules (ALMM Approved)',
    'Inverter: 3kW Single-Phase On-Grid String Inverter (IP65, Wi-Fi Monitoring)',
    'Mounting Structure: Hot-Dip Galvanized (HDG) Elevated/Standard Rooftop Structure',
    'ACDB & DCDB: IP65 Protection Box with SPD, MCB & Fuse',
    'DC & AC Cables: 4 sq.mm UV-Protected TUV Solar DC Cable & Armoured AC Cable',
    'Earthing & LA: 3 Nos. Chemical Earthing Kits + 1 No. ESE/Conventional Lightning Arrester',
    'Installation & Transport: Complete Site Erection, Commissioning & Local Siliguri Delivery',
  ].join('\n'),
  baseAmount: '180000',
  discount: '5000',
  sgstPercent: '2.5%',
  cgstPercent: '2.5%',
  totalAmount: '183750',
  amountInWords: 'Rupees One Lakh Eighty-Three Thousand Seven Hundred Fifty Only',
  validityRemarks:
    '1. Quotation valid for 15 days from date of issue.\n2. Net-metering & DISCOM statutory fees (if applicable) are at actuals.\n3. Standard delivery & installation within 7–10 working days of order confirmation.',
  selectedBankId: 'primary',
  secondaryBank: {
    accountName: 'ARISH ENERGY SOLUTIONS PVT LTD',
    bankName: 'INDIAN OVERSEAS BANK',
    accountNo: '325102000000702',
    ifsc: 'IOBA0003251',
    branch: 'STATION FEEDER ROAD',
  },
};
