import { FinanceData } from '@/app/financeView/utils/types';

export interface FinanceField { key: keyof FinanceData; label: string }

export const INCOME: FinanceField[] = [
  { key: 'salary',       label: 'เงินเดือนที่ได้รับ/ค่าจ้างรายวัน' },
  { key: 'working_days', label: 'จำนวนวันทำงาน' },
  { key: 'backpay',      label: 'เงินเดือน(ตกเบิก)' },
  { key: 'other_income', label: 'เงินอื่น' },
];

export const DEDUCT: FinanceField[] = [
  { key: 'social_security', label: 'เงินสมทบประกันสังคมส่วนของลูกจ้าง' },
  { key: 'loan',            label: 'เงินกู้' },
  { key: 'life_insurance',  label: 'ค่าฌาปนกิจประกันชีวิต' },
  { key: 'electric_bill',   label: 'ค่าไฟฟ้า' },
  { key: 'other_allowance', label: 'เงิน กยศ/อื่นๆ' },
];

export const ORG_NAME = 'โรงพยาบาลบางเลน อำเภอบางเลน จังหวัดนครปฐม';

export const fmt = (v: string | null) => v ?? '-';

export const maskBank = (v: string | null) => {
  if (!v) return '-';
  const s = String(v);
  return s.length > 4 ? `${'x'.repeat(s.length - 4)}${s.slice(-4)}` : s;
};
