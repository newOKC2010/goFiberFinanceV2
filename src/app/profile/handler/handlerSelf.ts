import { getSelf, createSelf, updateSelf } from '@/app/profile/service/serviceSelf';
import { showAlert, showToast } from '@/global/globalSwal';
import { SelfData, AddressForm } from '@/app/profile/utils/types';
import { validateForm } from '@/app/profile/utils/validate';

export const handleLoadSelf = async (
  set: (d: SelfData) => void
): Promise<void> => {
  try {
    const data = await getSelf();
    set(data);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'เกิดข้อผิดพลาด';
    if (msg !== 'session_expired') showAlert('ไม่สามารถโหลดข้อมูลได้', msg, 'error');
  }
};

export const handleSaveSelf = async (
  form: AddressForm,
  hasAddress: boolean,
  reload: () => void
): Promise<void> => {
  const err = validateForm(form);
  if (err) { showToast(err, 'error'); return; }
  try {
    const msg = hasAddress
      ? await updateSelf(form)
      : await createSelf(form);
    showToast(msg, 'success');
    reload();
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'เกิดข้อผิดพลาด';
    if (msg !== 'session_expired') showAlert('บันทึกไม่สำเร็จ', msg, 'error');
  }
};
