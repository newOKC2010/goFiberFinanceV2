import { Modal } from '@/components/modal/mainModal';
import { FinanceResult } from '@/app/financeView/utils/types';
import { INCOME, DEDUCT, ORG_NAME, fmt, maskBank } from '@/app/financeView/utils/fields';

interface MonthModalProps {
  open:    boolean;
  loading: boolean;
  name:    string;
  result:  FinanceResult | null;
  onClose: () => void;
}

// รายละเอียดเงินเดือน 1 เดือน — layout เดียวกับหน้าใบรับรองเงินเดือน
export default function MonthModal({ open, loading, name, result, onClose }: MonthModalProps) {
  return (
    <Modal isOpen={open} onClose={onClose} wrapperClassName="max-w-2xl"
      title={result ? `เดือน${result.month} ปี ${result.year}` : 'รายละเอียดเดือน'}>
      {loading && <p className="text-center text-sm font-bold text-gray-400 py-10">กำลังโหลด...</p>}
      {!loading && result && (
        <div>
          <table className="w-full text-sm mb-5">
            <tbody>
              {[
                { label: 'ชื่อ นามสกุล',  value: name || '-' },
                { label: 'หน่วยงาน',      value: ORG_NAME },
                { label: 'บัญชีธนาคาร',   value: maskBank(result.data.bank_account) },
                { label: 'วันที่โอนเงิน', value: fmt(result.data.date_transfer) },
              ].map(r => (
                <tr key={r.label}>
                  <td className="font-bold text-gray-500 w-28 py-1">{r.label}</td>
                  <td className="font-bold text-gray-800 py-1">{r.value}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                  <span>รวมรับทั้งหมด</span><span>{fmt(result.data.total_received)}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-blue-800">
                  <span>รวมรับสุทธิ</span><span>{fmt(result.data.net_received)}</span>
                </div>
                {result.data.net_received_read && (
                  <p className="text-xs font-bold text-blue-600 text-center pt-1">{result.data.net_received_read}</p>
                )}
              </div>
            </div>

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
                  <span>รวมจ่ายทั้งหมด</span><span>{fmt(result.data.total_deduction)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
