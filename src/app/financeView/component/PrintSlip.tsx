import Image from 'next/image';
import { FinanceResult } from '@/app/financeView/utils/types';
import { INCOME, DEDUCT, ORG_NAME, FinanceField, fmt } from '@/app/financeView/utils/fields';

const SIGNER_NAME     = process.env.NEXT_PUBLIC_SIGNER_NAME || '';
const SIGNER_POSITION = process.env.NEXT_PUBLIC_SIGNER_POSITION || '';

interface PrintSlipProps {
  result:   FinanceResult;
  fullName: string;
}

interface BoxProps {
  title:    string;
  fields:   FinanceField[];
  data:     FinanceResult['data'];
  children: React.ReactNode;
}

const Row = ({ label, value, bold = false }: { label: string; value: string; bold?: boolean }) => (
  <div className={`flex justify-between gap-3 py-1.5 ${bold ? 'font-semibold' : ''}`}>
    <span>{label}</span>
    <span className="shrink-0">{value}</span>
  </div>
);

const Box = ({ title, fields, data, children }: BoxProps) => (
  <div className="border border-black p-3">
    <p className="border border-black bg-gray-200 text-center text-base font-semibold py-1.5 mb-3">{title}</p>
    {fields.map((f, i) => <Row key={f.key} label={`${i + 1}. ${f.label}`} value={fmt(data[f.key])} />)}
    <div className="border-t-2 border-black mt-2 pt-1">{children}</div>
  </div>
);

// ใบรับรองสำหรับพิมพ์ — ซ่อนบนจอ แสดงเฉพาะตอน print (ดู .print-area ใน globals.css)
export default function PrintSlip({ result, fullName }: PrintSlipProps) {
  const { data } = result;

  return (
    <div className="print-area hidden text-black text-sm">
      <Image
        src="/img/background.png" alt="" width={460} height={461} loading="eager"
        className="absolute left-1/2 top-[45%] -translate-x-1/2 -translate-y-1/2 w-[420px] h-auto opacity-15"
      />

      <div className="relative">
        <h1 className="text-xl font-semibold text-center underline underline-offset-4">
          ใบรับรองการจ่ายเงินเดือนและเงินอื่นๆ
        </h1>
        <p className="text-center font-semibold mt-4">
          ประจำเดือน {result.month} <span className="ml-4">ปี พ.ศ. {result.year}</span>
        </p>

        <div className="mt-5 space-y-2 font-semibold">
          <p>ชื่อ - นามสกุล: {fullName || '-'}</p>
          <p>หน่วยงาน: {ORG_NAME}</p>
          <p>บัญชีธนาคาร: {fmt(data.bank_account)}</p>
          <p>วันที่โอนเงิน: {fmt(data.date_transfer)}</p>
        </div>

        <div className="grid grid-cols-2 gap-6 mt-5 items-start">
          <Box title="รายรับ" fields={INCOME} data={data}>
            <Row label="รวมรับทั้งหมด" value={fmt(data.total_received)} bold />
            <Row label="รวมรับสุทธิ" value={fmt(data.net_received)} />
            {data.net_received_read && (
              <p className="text-center font-semibold italic mt-1">{data.net_received_read}</p>
            )}
          </Box>
          <Box title="รายจ่าย" fields={DEDUCT} data={data}>
            <Row label="รวมจ่ายทั้งหมด" value={fmt(data.total_deduction)} bold />
          </Box>
        </div>

        <div className="mt-14 flex flex-col items-end">
          <div className="flex items-end gap-3">
            <span>ลงชื่อ</span>
            <span className="w-44 border-b border-black flex justify-center">
              <Image src="/img/signature.png" alt="ลายเซ็น" width={760} height={328} loading="eager" className="w-24 h-auto" />
            </span>
            <span>ผู้มีหน้าที่จ่ายเงิน</span>
          </div>
          <p className="font-semibold mt-4">{SIGNER_NAME}</p>
          <p className="font-semibold mt-1">{SIGNER_POSITION}</p>
        </div>
      </div>
    </div>
  );
}
