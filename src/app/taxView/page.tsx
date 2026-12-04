'use client';

import { useState } from 'react';
import Dropdown from '@/components/dropdown/mainDropdown';
import { DropdownOption } from '@/components/dropdown/handler/TYPE';
import { Button } from '@/components/buttonClick/mainButton';
import { handleSearchTax, handlePrint } from '@/app/taxView/handler/handlerTax';
import { TaxCertificate } from '@/app/taxView/utils/types';
import TaxForm from '@/app/taxView/component/TaxForm';

// ปี พ.ศ. 2566-2580
const YEARS: DropdownOption[] = Array.from(
  { length: 2580 - 2566 + 1 },
  (_, i) => { const y = String(2566 + i); return { value: y, label: y }; }
);

export default function TaxViewPage() {
  const [year, setYear]           = useState('');
  const [loading, setLoading]     = useState(false);
  const [result, setResult]       = useState<TaxCertificate | null>(null);

  const handleSearch = async () => {
    setLoading(true);
    const data = await handleSearchTax(year);
    if (data) setResult(data);
    setLoading(false);
  };

  return (
    <div className="min-h-full p-4 sm:p-6 animate-dm-fade-in">
      {/* ฟอร์มสำหรับพิมพ์ — ซ่อนบนจอ แสดงเฉพาะตอน print (ดู .print-area ใน globals.css) */}
      {/* zoom 0.85 = ย่อให้พอดี A4 หน้าเดียว */}
      {result && <div className="print-area hidden [zoom:0.85]"><TaxForm data={result} /></div>}
      {/* warm-up: บังคับโหลด Sarabun ทุก weight ตั้งแต่แรก (ป้องกัน print ครั้งแรกฟอนต์เพี้ยน) */}
      <span aria-hidden className="sr-only">
        {[400, 600, 700].map(w => (
          <span key={w} style={{ fontFamily: 'Sarabun', fontWeight: w }}>ก</span>
        ))}
      </span>

      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-3xl border border-green-100 shadow-lg p-6 animate-dm-slide-up">
          <h1 className="text-xl font-bold text-gray-800 text-center mb-6">
            หนังสือรับรองการหักภาษี ณ ที่จ่าย
          </h1>

          {/* ── ส่วนค้นหา ── */}
          <div className="bg-green-50 rounded-2xl border border-green-100 p-5">
            <p className="text-sm font-bold text-green-800 text-center mb-4 flex items-center justify-center gap-2">
              <span className="material-symbols-outlined text-green-600" style={{ fontVariationSettings: "'wght' 600" }}>search</span>
              เลือกปีภาษีที่ต้องการดูข้อมูล
            </p>
            <div className="flex flex-col sm:flex-row gap-3 items-end max-w-md mx-auto">
              <div className="flex-1 w-full">
                <label className="text-xs font-bold text-gray-600 mb-1 flex items-center gap-1">
                  <span className="material-symbols-outlined text-green-600 text-sm">calendar_month</span>
                  เลือกปี
                </label>
                <Dropdown options={YEARS} value={year} onChange={setYear} placeholder="กรุณาเลือกปี" />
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
              <div className="inline-flex w-20 h-20 rounded-3xl bg-green-100 items-center justify-center mb-5">
                <span className="material-symbols-outlined text-green-600"
                  style={{ fontVariationSettings: "'wght' 500", fontSize: '2.8rem' }}>request_quote</span>
              </div>
              <p className="text-lg font-bold text-gray-700">หนังสือรับรองการหักภาษี ณ ที่จ่าย (50 ทวิ)</p>
              <p className="text-sm font-bold text-gray-400 mt-1">กรุณาเลือกปีภาษีที่ต้องการดูข้อมูลด้านบน</p>
            </div>
          )}

          {/* ── Result ── */}
          {result && (
            <div className="mt-6 animate-dm-slide-up">
              {(() => {
                const months = result.months ?? [];
                const full = months.length === 12;
                return (
                  <p className={`text-sm font-bold rounded-xl border px-4 py-2 mb-4 flex items-center gap-2 ${
                    full
                      ? 'bg-green-50 border-green-100 text-green-800'
                      : 'bg-yellow-50 border-yellow-200 text-yellow-700'
                  }`}>
                    <span className="material-symbols-outlined text-base">
                      {full ? 'event_available' : 'info'}
                    </span>
                    ปีภาษี {result.year} (มกราคม–ธันวาคม)
                    {months.length === 0
                      ? ''
                      : full
                        ? ' · ข้อมูลครบทั้ง 12 เดือน'
                        : ` · ข้อมูลที่พบ: ${months.join(', ')}`}
                  </p>
                );
              })()}

              <div className="overflow-x-auto border border-gray-200 rounded-xl p-4">
                <TaxForm data={result} />
              </div>

              <div className="flex justify-center mt-6">
                <Button variant="primary" onClick={handlePrint} icon="print">พิมพ์</Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
