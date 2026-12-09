import { Fragment, useState } from 'react';
import { TaxRow, fullName, addressText } from '@/app/adminTax/utils/types';

const THAI_MONTHS = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];

interface TaxTableProps {
  rows:        TaxRow[];           // แถวของหน้าปัจจุบัน
  selected:    Set<number>;
  allChecked:  boolean;            // เลือกครบทุกคนที่เลือกได้ (ตามตัวกรอง)
  busy:        boolean;
  onToggle:    (id: number) => void;
  onToggleAll: () => void;
  onSetOne:    (id: number, approve: boolean) => void;
  onMonth:     (row: TaxRow, month: number) => void;
}

const TH = 'px-3 py-3 text-xs font-bold text-green-900 whitespace-nowrap';
const TD = 'px-3 py-2 text-sm font-bold text-gray-700';

// ชิป 12 เดือน — เขียว=มีข้อมูล (กดดูรายละเอียดเดือนนั้นได้), แดงจาง=ไม่มี
const MonthChips = ({ months, onPick }: { months: string[]; onPick: (month: number) => void }) => (
  <div className="flex flex-wrap gap-1.5">
    {THAI_MONTHS.map((m, i) => months.includes(m) ? (
      <button key={m} onClick={() => onPick(i + 1)}
        className="px-2 py-1 rounded-lg text-xs font-bold bg-green-500 text-white cursor-pointer hover:bg-green-600 transition-colors">
        {m}
      </button>
    ) : (
      <span key={m} className="px-2 py-1 rounded-lg text-xs font-bold bg-red-50 text-red-400 border border-red-200">{m}</span>
    ))}
  </div>
);

// ปุ่ม x/12 พร้อมลูกศรกาง-หุบ
const MonthBtn = ({ count, isOpen, onClick }: { count: number; isOpen: boolean; onClick: () => void }) => (
  <button onClick={onClick} title="ดูเดือนที่มีข้อมูล"
    className={`inline-flex items-center gap-0.5 px-2 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
      count === 12 ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-red-100 text-red-600 hover:bg-red-200'
    }`}>
    {count}/12
    <span className={`material-symbols-outlined transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
      style={{ fontSize: '1rem' }}>expand_more</span>
  </button>
);

const Badge = ({ row }: { row: TaxRow }) => {
  const [cls, icon, text] = row.approved
    ? ['bg-green-100 text-green-800', 'check_circle', 'อนุมัติแล้ว']
    : row.can_approve
      ? ['bg-yellow-100 text-yellow-800', 'hourglass_top', 'รออนุมัติ']
      : ['bg-gray-100 text-gray-500', 'person_off', 'ยังไม่มีบัญชี'];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold whitespace-nowrap ${cls}`}>
      <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>{icon}</span>{text}
    </span>
  );
};

export default function TaxTable({ rows, selected, allChecked, busy, onToggle, onToggleAll, onSetOne, onMonth }: TaxTableProps) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const toggleExpand = (cid: string) => setExpanded(prev => {
    const next = new Set(prev);
    if (!next.delete(cid)) next.add(cid);
    return next;
  });

  return (
    <>
      {/* ── Mobile: card ── */}
      <div className="lg:hidden space-y-3">
        {rows.length === 0 && (
          <p className="py-10 text-center text-sm font-bold text-gray-400">ไม่พบรายการ</p>
        )}
        {rows.map((r) => {
          const id = r.user_id;
          const address = addressText(r.address);
          const isOpen = expanded.has(r.cid);
          return (
            <div key={r.cid} className="bg-white border border-green-100 rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  {id !== null && r.can_approve && (
                    <input type="checkbox" className="w-4 h-4 accent-green-600 cursor-pointer shrink-0"
                      checked={selected.has(id)} onChange={() => onToggle(id)} />
                  )}
                  <p className="font-bold text-gray-800 break-words">
                    <span className="text-xs text-gray-400 mr-1">{id ?? '-'}</span>
                    {fullName(r) || <span className="text-gray-400">-</span>}
                  </p>
                </div>
                <Badge row={r} />
              </div>
              <p className="text-xs font-bold text-gray-500">{r.cid}</p>
              <p className="text-xs font-bold text-gray-600">
                {address || <span className="text-red-400">{r.can_approve ? 'ยังไม่ระบุที่อยู่' : '-'}</span>}
              </p>
              <div className="flex justify-between text-sm font-bold text-gray-700">
                <span className="text-gray-500">รวมรับทั้งหมด</span>{r.total_received}
              </div>
              <div className="flex justify-between text-sm font-bold text-gray-700">
                <span className="text-gray-500">ประกันสังคม</span>{r.social_security}
              </div>
              <div className="flex items-center justify-between gap-2 pt-1">
                <MonthBtn count={r.months.length} isOpen={isOpen} onClick={() => toggleExpand(r.cid)} />
                {id !== null && r.can_approve && (
                  <button disabled={busy} onClick={() => onSetOne(id, !r.approved)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold text-white cursor-pointer transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
                      r.approved ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'
                    }`}>
                    {r.approved ? 'ยกเลิก' : 'อนุมัติ'}
                  </button>
                )}
              </div>
              {isOpen && <MonthChips months={r.months} onPick={(m) => onMonth(r, m)} />}
            </div>
          );
        })}
      </div>

      {/* ── Desktop: table ── */}
      <div className="hidden lg:block overflow-x-auto border border-green-100 rounded-2xl">
      <table className="w-full min-w-[900px]">
        <thead className="bg-green-100">
          <tr>
            <th className={`${TH} w-10`}>
              <input type="checkbox" className="w-4 h-4 accent-green-600 cursor-pointer"
                checked={allChecked} onChange={onToggleAll} title="เลือกทั้งหมด (ตามตัวกรอง)" />
            </th>
            <th className={TH}>ลำดับ</th>
            <th className={`${TH} text-left`}>เลขประจำตัวประชาชน</th>
            <th className={`${TH} text-left`}>ชื่อ-นามสกุล</th>
            <th className={`${TH} text-left`}>ที่อยู่</th>
            <th className={TH}>เดือน</th>
            <th className={`${TH} text-right`}>รวมรับทั้งหมด</th>
            <th className={`${TH} text-right`}>ประกันสังคม</th>
            <th className={TH}>สถานะ</th>
            <th className={TH}>จัดการ</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr><td colSpan={10} className="py-10 text-center text-sm font-bold text-gray-400">ไม่พบรายการ</td></tr>
          )}
          {rows.map((r) => {
            const id = r.user_id;
            const address = addressText(r.address);
            const isOpen = expanded.has(r.cid);
            return (
              <Fragment key={r.cid}>
              <tr className="border-t border-green-50 hover:bg-green-50 transition-colors">
                <td className={`${TD} text-center`}>
                  {id !== null && r.can_approve && (
                    <input type="checkbox" className="w-4 h-4 accent-green-600 cursor-pointer"
                      checked={selected.has(id)} onChange={() => onToggle(id)} />
                  )}
                </td>
                <td className={`${TD} text-center`}>{id ?? '-'}</td>
                <td className={`${TD} whitespace-nowrap`}>{r.cid}</td>
                <td className={`${TD} whitespace-nowrap`}>
                  {fullName(r) || <span className="text-gray-400">-</span>}
                </td>
                <td className={TD}>
                  {address || <span className="text-red-400 whitespace-nowrap">{r.can_approve ? 'ยังไม่ระบุที่อยู่' : '-'}</span>}
                </td>
                <td className={`${TD} text-center`}>
                  <MonthBtn count={r.months.length} isOpen={isOpen} onClick={() => toggleExpand(r.cid)} />
                </td>
                <td className={`${TD} text-right whitespace-nowrap`}>{r.total_received}</td>
                <td className={`${TD} text-right whitespace-nowrap`}>{r.social_security}</td>
                <td className={`${TD} text-center`} title={r.approved_at ? `อนุมัติเมื่อ ${r.approved_at}` : undefined}>
                  <Badge row={r} />
                </td>
                <td className={`${TD} text-center`}>
                  {id !== null && r.can_approve && (
                    <button disabled={busy} onClick={() => onSetOne(id, !r.approved)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold text-white whitespace-nowrap cursor-pointer transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed ${
                        r.approved ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'
                      }`}>
                      {r.approved ? 'ยกเลิก' : 'อนุมัติ'}
                    </button>
                  )}
                </td>
              </tr>
              {isOpen && (
                <tr className="border-t border-green-50 bg-green-50/60">
                  <td colSpan={10} className="px-4 py-3"><MonthChips months={r.months} onPick={(m) => onMonth(r, m)} /></td>
                </tr>
              )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
      </div>
    </>
  );
}
