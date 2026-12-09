'use client';

import { useMemo, useState } from 'react';
import Dropdown from '@/components/dropdown/mainDropdown';
import { DropdownOption } from '@/components/dropdown/handler/TYPE';
import { Button } from '@/components/buttonClick/mainButton';
import Pagination from '@/components/pagination/mainPagination';
import TaxTable from '@/app/adminTax/component/TaxTable';
import MonthModal from '@/app/adminTax/component/MonthModal';
import { handleLoadList, handleSetApproval, handleMonthDetail } from '@/app/adminTax/handler/handlerAdminTax';
import { TaxList, TaxRow, StatusFilter, fullName } from '@/app/adminTax/utils/types';
import { FinanceResult } from '@/app/financeView/utils/types';

const PAGE_SIZE = 20;

// ปี พ.ศ. 2566-2580
const YEARS: DropdownOption[] = Array.from(
  { length: 2580 - 2566 + 1 },
  (_, i) => { const y = String(2566 + i); return { value: y, label: y }; }
);

const STATUS: { value: StatusFilter; label: string; match: (r: TaxRow) => boolean }[] = [
  { value: 'all',          label: 'ทั้งหมด',     match: () => true },
  { value: 'pending',      label: 'รออนุมัติ',   match: r => r.can_approve && !r.approved },
  { value: 'approved',     label: 'อนุมัติแล้ว', match: r => r.approved },
  { value: 'unregistered', label: 'ยังไม่มีบัญชี', match: r => !r.can_approve },
];

export default function AdminTaxPage() {
  const [year, setYear]         = useState('');
  const [loading, setLoading]   = useState(false);
  const [busy, setBusy]         = useState(false);
  const [data, setData]         = useState<TaxList | null>(null);
  const [keyword, setKeyword]   = useState('');
  const [status, setStatus]     = useState<StatusFilter>('all');
  const [page, setPage]         = useState(1);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [detailOpen, setDetailOpen]       = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detail, setDetail] = useState<{ name: string; result: FinanceResult } | null>(null);

  const list = useMemo(() => data?.list ?? [], [data]);

  // กรองตามสถานะ + คำค้น (ชื่อ หรือ เลขประจำตัวประชาชน)
  const filtered = useMemo(() => {
    const match = STATUS.find(s => s.value === status)!.match;
    const k = keyword.trim().toLowerCase();
    return list.filter(r => match(r) && (!k || r.cid.includes(k) || fullName(r).toLowerCase().includes(k)));
  }, [list, status, keyword]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current    = Math.min(page, totalPages);
  const pageRows   = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  // id ที่เลือกได้ตามตัวกรองปัจจุบัน
  const selectable = useMemo(
    () => filtered.filter(r => r.can_approve && r.user_id !== null).map(r => r.user_id as number),
    [filtered]
  );
  const allChecked = selectable.length > 0 && selectable.every(id => selected.has(id));

  const byId         = useMemo(() => new Map(list.filter(r => r.user_id !== null).map(r => [r.user_id as number, r])), [list]);
  const toApprove    = [...selected].filter(id => byId.get(id) && !byId.get(id)!.approved);
  const toRevoke     = [...selected].filter(id => byId.get(id)?.approved);

  const load = async (y: string, silent = false) => {
    const res = await handleLoadList(y, silent);
    if (res) { setData(res); setSelected(new Set()); }
    return res;
  };

  const handleSearch = async () => {
    setLoading(true);
    if (await load(year)) { setPage(1); setKeyword(''); setStatus('all'); }
    setLoading(false);
  };

  const setApproval = async (ids: number[], approve: boolean) => {
    if (!data) return;
    setBusy(true);
    if (await handleSetApproval(data.year, ids, approve)) await load(data.year, true);
    setBusy(false);
  };

  const openMonth = async (row: TaxRow, month: number) => {
    if (!data) return;
    setDetailOpen(true); setDetailLoading(true); setDetail(null);
    const result = await handleMonthDetail(data.year, row.cid, month);
    if (result) setDetail({ name: fullName(row) || row.cid, result });
    else setDetailOpen(false);
    setDetailLoading(false);
  };

  const toggle = (id: number) => setSelected(prev => {
    const next = new Set(prev);
    if (!next.delete(id)) next.add(id);
    return next;
  });

  const toggleAll = () => setSelected(prev => {
    const next = new Set(prev);
    selectable.forEach(id => allChecked ? next.delete(id) : next.add(id));
    return next;
  });

  const count = (s: StatusFilter) => list.filter(STATUS.find(x => x.value === s)!.match).length;

  return (
    <div className="min-h-full p-4 sm:p-6 animate-dm-fade-in">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-3xl border border-green-100 shadow-lg p-6 animate-dm-slide-up">
          <h1 className="text-xl font-bold text-gray-800 text-center mb-6">
            อนุมัติหนังสือรับรองการหักภาษี ณ ที่จ่าย
          </h1>

          {/* ── ส่วนค้นหา ── */}
          <div className="bg-green-50 rounded-2xl border border-green-100 p-5">
            <p className="text-sm font-bold text-green-800 text-center mb-4 flex items-center justify-center gap-2">
              <span className="material-symbols-outlined text-green-600" style={{ fontVariationSettings: "'wght' 600" }}>search</span>
              เลือกปีภาษีที่ต้องการอนุมัติ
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
          {!data && (
            <div className="text-center py-12 animate-dm-fade-in">
              <div className="inline-flex w-20 h-20 rounded-3xl bg-green-100 items-center justify-center mb-5">
                <span className="material-symbols-outlined text-green-600"
                  style={{ fontVariationSettings: "'wght' 500", fontSize: '2.8rem' }}>fact_check</span>
              </div>
              <p className="text-lg font-bold text-gray-700">อนุมัติหนังสือรับรองการหักภาษี ณ ที่จ่าย</p>
              <p className="text-sm font-bold text-gray-400 mt-1">กรุณาเลือกปีภาษีด้านบน</p>
            </div>
          )}

          {/* ── Result ── */}
          {data && (
            <div className="mt-6 animate-dm-slide-up space-y-4">
              {/* ตัวกรองสถานะ + ค้นหา */}
              <div className="flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
                <div className="flex flex-wrap gap-2">
                  {STATUS.map(s => (
                    <button key={s.value} onClick={() => { setStatus(s.value); setPage(1); }}
                      className={`px-3 py-2 rounded-xl text-sm font-bold cursor-pointer transition-all duration-200 hover:scale-105 ${
                        status === s.value ? 'bg-green-500 text-white shadow-md' : 'bg-green-50 text-green-800 hover:bg-green-100'
                      }`}>
                      {s.label} ({count(s.value)})
                    </button>
                  ))}
                </div>
                <div className="relative w-full lg:w-72">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg">search</span>
                  <input value={keyword} onChange={e => { setKeyword(e.target.value); setPage(1); }}
                    placeholder="ค้นหาชื่อ หรือ เลขประจำตัวประชาชน"
                    className="w-full pl-10 pr-3 py-2 text-sm font-bold text-black border border-gray-300 rounded-lg focus:outline-none focus:border-emerald-500 placeholder:text-gray-400" />
                </div>
              </div>

              {/* ปุ่มจัดการหลายรายการ */}
              <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between bg-yellow-50 border border-yellow-200 rounded-xl px-4 py-3">
                <p className="text-sm font-bold text-yellow-800 flex items-center gap-2">
                  <span className="material-symbols-outlined text-base">checklist</span>
                  ปีภาษี {data.year} · เลือกแล้ว {selected.size} รายการ
                </p>
                <div className="flex gap-2">
                  <Button variant="success" size="sm" icon="check_circle" disabled={busy || !toApprove.length}
                    onClick={() => setApproval(toApprove, true)}>
                    อนุมัติที่เลือก ({toApprove.length})
                  </Button>
                  <Button variant="danger" size="sm" icon="cancel" disabled={busy || !toRevoke.length}
                    onClick={() => setApproval(toRevoke, false)}>
                    ยกเลิกที่เลือก ({toRevoke.length})
                  </Button>
                </div>
              </div>

              <TaxTable
                rows={pageRows}
                selected={selected}
                allChecked={allChecked}
                busy={busy}
                onToggle={toggle}
                onToggleAll={toggleAll}
                onSetOne={(id, approve) => setApproval([id], approve)}
                onMonth={openMonth}
              />

              <MonthModal open={detailOpen} loading={detailLoading}
                name={detail?.name ?? ''} result={detail?.result ?? null}
                onClose={() => setDetailOpen(false)} />

              <Pagination
                paginationData={{ count: PAGE_SIZE, total_count: filtered.length, total_pages: totalPages, current_page: current }}
                onPageChange={setPage}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
