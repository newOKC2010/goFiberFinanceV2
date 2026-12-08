import { AddressData } from '@/app/profile/utils/types';

export interface TaxRow {
  user_id:         number | null;   // null = ยังไม่มีบัญชี
  cid:             string;
  pname:           string;
  fname:           string;
  lname:           string;
  address:         AddressData | null;
  months:          string[];
  total_received:  string;
  social_security: string;
  can_approve:     boolean;
  approved:        boolean;
  approved_at:     string | null;
}

export interface TaxList {
  year:  string;
  total: number;
  list:  TaxRow[];
}

export type StatusFilter = 'all' | 'approved' | 'pending' | 'unregistered';

export const fullName = (r: TaxRow) => `${r.pname}${r.fname} ${r.lname}`.trim();

export const addressText = (a: AddressData | null) => !a ? '' : [
  a.house_no, a.moo && `ม.${a.moo}`, a.village, a.road && `ถ.${a.road}`,
  a.tambon && `ต.${a.tambon}`, a.amphoe && `อ.${a.amphoe}`, a.province && `จ.${a.province}`, a.zipcode,
].filter(Boolean).join(' ');
