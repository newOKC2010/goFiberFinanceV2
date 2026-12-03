import { loginRequest } from '@/app/auth/request/service/serviceReq';
import { showToast } from '@/global/globalSwal';

export const handleLoginRequest = async (cid: string) => {
  try {
    const data = await loginRequest(cid);
    showToast(data.message, 'success');
    return { success: true, data };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'ไม่สามารถส่งคำขอเข้าสู่ระบบได้';
    showToast(message, 'error');
    return { success: false, error: message };
  }
};
