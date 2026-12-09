import { getTaxList, getMonthDetail, approveTax, revokeTax } from '@/app/adminTax/service/serviceAdminTax';
import { showAlert, showConfirm, showToast } from '@/global/globalSwal';
import { TaxList } from '@/app/adminTax/utils/types';
import { FinanceResult } from '@/app/financeView/utils/types';

export const MAX_PER_REQUEST = 500; // ตรงกับ limit ฝั่ง backend

const alertError = (title: string, error: unknown) => {
  const message = error instanceof Error ? error.message : 'เกิดข้อผิดพลาด';
  if (message !== 'session_expired') showAlert(title, message, 'error');
};

export const handleLoadList = async (year: string, silent = false): Promise<TaxList | null> => {
  if (!year) {
    showToast('กรุณาเลือกปีก่อนค้นหา', 'error');
    return null;
  }
  try {
    const data = await getTaxList(year);
    if (!silent) showToast(`พบข้อมูล ${data.total} รายการ`, data.total ? 'success' : 'info');
    return data;
  } catch (error) {
    alertError('ไม่สามารถดึงข้อมูลได้', error);
    return null;
  }
};

// รายละเอียดเงินเดือน 1 เดือนของคนๆ นั้น (สำหรับ modal)
export const handleMonthDetail = async (year: string, cid: string, month: number): Promise<FinanceResult | null> => {
  try {
    return await getMonthDetail(year, cid, month);
  } catch (error) {
    alertError('ไม่สามารถดึงข้อมูลเดือนได้', error);
    return null;
  }
};

// อนุมัติ / ยกเลิกอนุมัติ — คืน true ถ้าทำสำเร็จ (ให้หน้าโหลดรายการใหม่)
export const handleSetApproval = async (year: string, userIds: number[], approve: boolean): Promise<boolean> => {
  if (!userIds.length) {
    showToast('กรุณาเลือกรายการก่อน', 'error');
    return false;
  }
  if (userIds.length > MAX_PER_REQUEST) {
    showToast(`เลือกได้ครั้งละไม่เกิน ${MAX_PER_REQUEST} รายการ`, 'error');
    return false;
  }

  const action = approve ? 'อนุมัติ' : 'ยกเลิกการอนุมัติ';
  const ok = await showConfirm(
    `ยืนยัน${action}หนังสือรับรองภาษี ปี ${year} จำนวน ${userIds.length} รายการ?`,
    {},
    { confirm: approve ? '#22c55e' : '#ef4444', cancel: '#6b7280' },
    { confirm: action, cancel: 'ยกเลิก' },
  );
  if (!ok) return false;

  try {
    if (approve) {
      const { approved, skipped } = await approveTax(year, userIds);
      if (skipped.length) showAlert('อนุมัติบางส่วน', `อนุมัติ ${approved} รายการ ข้าม ${skipped.length} รายการ`, 'warning');
      else showToast(`อนุมัติ ${approved} รายการเรียบร้อย`, 'success');
    } else {
      const { revoked } = await revokeTax(year, userIds);
      showToast(`ยกเลิกการอนุมัติ ${revoked} รายการเรียบร้อย`, 'success');
    }
    return true;
  } catch (error) {
    alertError(`${action}ไม่สำเร็จ`, error);
    return false;
  }
};
