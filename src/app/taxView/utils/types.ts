import { AddressData } from '@/app/profile/utils/types';

export interface TaxCertificate {
  doc_no:       number;
  year:         string;
  month_from:   string;
  month_to:     string;
  period:       string;
  months:       string[];
  is_full_year: boolean;
  payer: { name: string; address: string; tax_id: string };
  payee: { cid: string; pname: string; fname: string; lname: string; address: AddressData };
  total_received:      string;
  total_received_read: string;
  social_security:     string;
}
