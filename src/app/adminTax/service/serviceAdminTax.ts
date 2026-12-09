import { API_BASE_URL, API_ENDPOINTS } from '@/global/globalApi';
import { apiFetch } from '@/global/globalAuth';
import { TaxList } from '@/app/adminTax/utils/types';
import { FinanceResult } from '@/app/financeView/utils/types';

const request = async (url: string, options?: RequestInit) => {
  const res = await apiFetch(url, options);
  if (!res) throw new Error('session_expired');
  const j = await res.json();
  if (!res.ok) throw new Error(j.message || 'เกิดข้อผิดพลาด');
  return j.data;
};

export const getTaxList = (year: string): Promise<TaxList> =>
  request(`${API_BASE_URL}${API_ENDPOINTS.ADMIN.TAX}?year=${year}`);

export const getMonthDetail = (year: string, cid: string, month: number): Promise<FinanceResult> =>
  request(`${API_BASE_URL}${API_ENDPOINTS.ADMIN.TAX_MONTH}?year=${year}&cid=${cid}&month=${month}`);

const sendApprove = (method: 'POST' | 'DELETE', year: string, userIds: number[]) =>
  request(`${API_BASE_URL}${API_ENDPOINTS.ADMIN.TAX_APPROVE}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ year, user_ids: userIds }),
  });

export const approveTax = (year: string, userIds: number[]): Promise<{ approved: number; skipped: number[] }> =>
  sendApprove('POST', year, userIds);

export const revokeTax = (year: string, userIds: number[]): Promise<{ revoked: number }> =>
  sendApprove('DELETE', year, userIds);
