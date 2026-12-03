import { verifyOtp } from '@/app/auth/verify/service/serviceVerify';
import { showToast } from '@/global/globalSwal';
import { AuthToken, AuthUser, apiFetch } from '@/global/globalAuth';
import { API_BASE_URL, API_ENDPOINTS } from '@/global/globalApi';

// ดึงชื่อจาก /auth/status หลัง verify สำเร็จ
const fetchName = async (): Promise<string> => {
  try {
    const res = await apiFetch(`${API_BASE_URL}${API_ENDPOINTS.AUTH.STATUS}`);
    if (!res) return '';
    const d = await res.json();
    const u = d?.user;
    return u ? `${u.pname}${u.fname} ${u.lname}`.trim() : '';
  } catch { return ''; }
};

export const handleVerifyOtp = async (cid: string, otp: string) => {
  try {
    const data = await verifyOtp(cid, otp);
    if (data.token) {
      AuthToken.store(data.token);
      const name = await fetchName();
      AuthUser.store(data.role, cid, name);
    }
    showToast(data.message || 'ยืนยัน OTP สำเร็จ', 'success');
    return { success: true, role: data.role as string };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'ไม่สามารถยืนยัน OTP ได้';
    showToast(message, 'error');
    return { success: false, role: '' };
  }
};
