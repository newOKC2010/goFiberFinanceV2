import { getTaxCertificate } from '@/app/taxView/service/serviceTax';
import { showAlert, showToast } from '@/global/globalSwal';
import { TaxCertificate } from '@/app/taxView/utils/types';

export const handleSearchTax = async (year: string): Promise<TaxCertificate | null> => {
  if (!year) {
    showToast('กรุณาเลือกปีก่อนค้นหา', 'error');
    return null;
  }
  try {
    const data = await getTaxCertificate(year);
    showToast('พบข้อมูลการหักภาษีเรียบร้อย', 'success');
    return data;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'ไม่สามารถดึงข้อมูลได้';
    if (message !== 'session_expired') showAlert('ไม่พบข้อมูล', message, 'error');
    return null;
  }
};

// รอโหลด Sarabun ครบทุก weight ก่อนพิมพ์ (ป้องกัน print ครั้งแรกฟอนต์เพี้ยน)
export const handlePrint = async () => {
  await Promise.all([400, 600, 700].map(w => document.fonts.load(`${w} 16px Sarabun`)));
  await document.fonts.ready;
  window.print();
};
