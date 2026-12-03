import { getFinanceView } from '@/app/financeView/service/serviceFinance';
import { showAlert, showToast } from '@/global/globalSwal';
import { FinanceResult } from '@/app/financeView/utils/types';

export const handleSearchFinance = async (
  year: string,
  month: string
): Promise<FinanceResult | null> => {
  if (!year || !month) {
    showToast('กรุณาเลือกปีและเดือนก่อนค้นหา', 'error');
    return null;
  }
  try {
    const data = await getFinanceView(year, month);
    showToast('พบข้อมูลเงินเดือนเรียบร้อย', 'success');
    return data;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'ไม่สามารถดึงข้อมูลได้';
    if (message !== 'session_expired') {
      showAlert('ไม่พบข้อมูล', message, 'error');
    }
    return null;
  }
};
