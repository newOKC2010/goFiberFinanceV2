import { API_BASE_URL, API_ENDPOINTS } from '@/global/globalApi';
import { apiFetch } from '@/global/globalAuth';

export const getFinanceView = async (year: string, month: string) => {
  const res = await apiFetch(
    `${API_BASE_URL}${API_ENDPOINTS.FINANCE.VIEW}?year=${year}&month=${month}`
  );
  if (!res) throw new Error('session_expired');
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'เกิดข้อผิดพลาด');
  return data.data;
};
