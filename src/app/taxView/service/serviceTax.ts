import { API_BASE_URL, API_ENDPOINTS } from '@/global/globalApi';
import { apiFetch } from '@/global/globalAuth';
import { TaxCertificate } from '@/app/taxView/utils/types';

export const getTaxCertificate = async (year: string): Promise<TaxCertificate> => {
  const res = await apiFetch(`${API_BASE_URL}${API_ENDPOINTS.TAX.CERTIFICATE}?year=${year}`);
  if (!res) throw new Error('session_expired');
  const j = await res.json();
  if (!res.ok) throw new Error(j.message || 'เกิดข้อผิดพลาด');
  return j.data;
};
