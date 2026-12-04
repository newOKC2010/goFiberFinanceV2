'use client';

import { useState } from 'react';
import { AuthUser } from '@/global/globalAuth';
import Dropdown from '@/components/dropdown/mainDropdown';
import { DropdownOption } from '@/components/dropdown/handler/TYPE';
import { Button } from '@/components/buttonClick/mainButton';
import { handleSearchFinance } from '@/app/financeView/handler/handlerFinance';
import { FinanceResult } from '@/app/financeView/utils/types';
import { INCOME, DEDUCT, ORG_NAME, fmt } from '@/app/financeView/utils/fields';
import PrintSlip from '@/app/financeView/component/PrintSlip';

// ปี พ.ศ. 2566-2580
const YEARS: DropdownOption[] = Array.from(
  { length: 2580 - 2566 + 1 },
  (_, i) => { const y = String(2566 + i); return { value: y, label: y }; }
);

const MONTHS: DropdownOption[] = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
].map((m, i) => ({ value: String(i + 1), label: m }));

const maskBank = (v: string | null) => {
  if (!v) return '-';
  const s = String(v);
  return s.length > 4 ? `${'x'.repeat(s.length - 4)}${s.slice(-4)}` : s;
};

export default function FinanceViewPage() {
  const [year, setYear]       = useState('');
  const [month, setMonth]     = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult]   = useState<FinanceResult | null>(null);
  const [fullName, setFullName] = useState('');

  const handleSearch = async () => {
    setLoading(true);
    const data = await handleSearchFinance(year, month);
    if (data) { setResult(data); setFullName(AuthUser.getName()); }
    setLoading(false);
  };

  return (
    <div className="min-h-full p-4 sm:p-6 animate-dm-fade-in">
      {result && <PrintSlip result={result} fullName={fullName} />}
      {/* warm-up: บังคับโหลด Sarabun ทุก weight ตั้งแต่แรก (ป้องกัน print ครั้งแรกฟอนต์เพี้ยน) */}
      <span aria-hidden className="sr-only">
        {[400, 600, 700].map(w => (
          <span key={w} style={{ fontFamily: 'Sarabun', fontWeight: w }}>ก</span>
        ))}
      </span>


      <div className="max-w-3xl mx-auto">

        {/* ─── Card ─── */}
        <div className="bg-white rounded-3xl border border-green-100 shadow-lg p-6 animate-dm-slide-up">
          <h1 className="text-xl font-bold text-gray-800 text-center mb-6">
            ใบรับรองการจ่ายเงินเดือนและเงินอื่นๆ
          </h1>

          {/* ── ส่วนค้นหา ── */}
          <div className="bg-green-50 rounded-2xl border border-green-100 p-5">
            <p className="text-sm font-bold text-green-800 text-center mb-4 flex items-center justify-center gap-2">
              <span className="material-symbols-outlined text-green-600" style={{ fontVariationSettings: "'wght' 600" }}>search</span>
              เลือกเดือนและปีที่ต้องการดูข้อมูล
            </p>
            <div className="flex flex-col sm:flex-row gap-3 items-end">
              <div className="flex-1 w-full">
                <label className="text-xs font-bold text-gray-600 mb-1 flex items-center gap-1">
                  <span className="material-symbols-outlined text-green-600 text-sm">calendar_month</span>
                  เลือกปี
                </label>
                <Dropdown options={YEARS} value={year} onChange={setYear} placeholder="กรุณาเลือกปี" />
              </div>
              <div className="flex-1 w-full">
                <label className="text-xs font-bold text-gray-600 mb-1 flex items-center gap-1">
                  <span className="material-symbols-outlined text-green-600 text-sm">event</span>
                  เลือกเดือน
                </label>
                <Dropdown options={MONTHS} value={month} onChange={setMonth} placeholder="กรุณาเลือกเดือน" />
              </div>
              <Button variant="theme" onClick={handleSearch} loading={loading} disabled={loading}
                className="w-full sm:w-auto shrink-0" icon="search">
                ค้นหา
              </Button>
            </div>
          </div>

          {/* ── Empty state ── */}
          {!result && (
            <div className="text-center py-12 animate-dm-fade-in">
              <div className="relative inline-flex items-center justify-center mb-5">
                <div className="w-20 h-20 rounded-3xl bg-green-100 flex items-center justify-center">
                  <span className="material-symbols-outlined text-green-600"
                    style={{ fontVariationSettings: "'wght' 500", fontSize: '2.8rem' }}>receipt_long</span>
                </div>
                <span className="absolute -top-2 -right-3 material-symbols-outlined text-yellow-400 animate-dm-float"
                  style={{ fontVariationSettings: "'wght' 600", fontSize: '1.4rem' }}>payments</span>
                <span className="absolute -bottom-2 -left-3 material-symbols-outlined text-green-300 animate-dm-float"
                  style={{ fontVariationSettings: "'wght' 600", fontSize: '1.2rem', animationDelay: '1s' }}>savings</span>
              </div>
              <p className="text-lg font-bold text-gray-700">ยินดีต้อนรับสู่ระบบดูข้อมูลเงินเดือน</p>
              <p className="text-sm font-bold text-gray-400 mt-1">กรุณาเลือกปีและเดือนที่ต้องการดูข้อมูลด้านบน</p>
            </div>
          )}

          {/* ── Result ── */}
          {result && (
            <div className="mt-6 animate-dm-slide-up">

              {/* header เดือน/ปี */}
              <div className="flex justify-between items-center border-b-2 border-green-100 pb-3 mb-4">
                <p className="font-bold text-green-800">เดือน <span className="text-xl">{result.month}</span></p>
                <p className="font-bold text-green-800">ปี <span className="text-xl">{result.year}</span></p>
              </div>

              {/* ข้อมูลบุคคล */}
              <table className="w-full text-sm mb-5">
                <tbody>
                  {[
                    { label: 'ชื่อ นามสกุล', value: fullName || '-' },
                    { label: 'หน่วยงาน',     value: ORG_NAME },
                    { label: 'บัญชีธนาคาร',  value: maskBank(result.data.bank_account) },
                    { label: 'วันที่โอนเงิน', value: fmt(result.data.date_transfer) },
                  ].map(r => (
                    <tr key={r.label}>
                      <td className="font-bold text-gray-500 w-32 py-1">{r.label}</td>
                      <td className="font-bold text-gray-800 py-1">{r.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* รายรับ / รายจ่าย (2 columns) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                {/* รายรับ — blue */}
                <div className="bg-blue-50 rounded-2xl p-4">
                  <p className="text-sm font-bold text-blue-700 text-center mb-3">รายรับ</p>
                  <div className="space-y-1.5">
                    {INCOME.map((f, i) => (
                      <div key={f.key} className="flex justify-between text-sm">
                        <span className="text-gray-600 font-bold">{i + 1}. {f.label}</span>
                        <span className="font-bold text-gray-800 ml-2 shrink-0">{fmt(result.data[f.key])}</span>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-blue-200 mt-3 pt-3 space-y-1">
                    <div className="flex justify-between text-sm font-bold text-blue-800">
                      <span>รวมรับทั้งหมด</span>
                      <span>{fmt(result.data.total_received)}</span>
                    </div>
                    <div className="flex justify-between text-sm font-bold text-blue-800">
                      <span>รวมรับสุทธิ</span>
                      <span>{fmt(result.data.net_received)}</span>
                    </div>
                    {result.data.net_received_read && (
                      <p className="text-xs font-bold text-blue-600 text-center pt-1">
                        {result.data.net_received_read}
                      </p>
                    )}
                  </div>
                </div>

                {/* รายจ่าย — pink */}
                <div className="bg-red-50 rounded-2xl p-4">
                  <p className="text-sm font-bold text-red-600 text-center mb-3">รายจ่าย</p>
                  <div className="space-y-1.5">
                    {DEDUCT.map((f, i) => (
                      <div key={f.key} className="flex justify-between text-sm">
                        <span className="text-gray-600 font-bold">{i + 1}. {f.label}</span>
                        <span className="font-bold text-gray-800 ml-2 shrink-0">{fmt(result.data[f.key])}</span>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-red-200 mt-3 pt-3">
                    <div className="flex justify-between text-sm font-bold text-red-700">
                      <span>รวมจ่ายทั้งหมด</span>
                      <span>{fmt(result.data.total_deduction)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* ปุ่มพิมพ์ */}
              <div className="flex justify-center mt-6">
                <Button variant="primary" onClick={async () => {
                  await Promise.all([
                    document.fonts.load('400 16px Sarabun'),
                    document.fonts.load('600 16px Sarabun'),
                    document.fonts.load('700 16px Sarabun'),
                  ]);
                  await document.fonts.ready;
                  window.print();
                }} icon="print">
                  พิมพ์
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
