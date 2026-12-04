import { API_BASE_URL, API_ENDPOINTS } from '@/global/globalApi';
import { apiFetch } from '@/global/globalAuth';
import { SelfData, AddressForm } from '@/app/profile/utils/types';

const URL = `${API_BASE_URL}${API_ENDPOINTS.USERS.SELF}`;

export const getSelf = async (): Promise<SelfData> => {
  const res = await apiFetch(URL);
  if (!res) throw new Error('session_expired');
  const j = await res.json();
  if (!res.ok) throw new Error(j.message || 'เกิดข้อผิดพลาด');
  return j.data as SelfData;
};

export const createSelf = async (form: AddressForm): Promise<string> => {
  const res = await apiFetch(URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(form),
  });
  if (!res) throw new Error('session_expired');
  const j = await res.json();
  if (!res.ok) throw new Error(j.message || 'เกิดข้อผิดพลาด');
  return j.message;
};

export const updateSelf = async (form: Partial<AddressForm>): Promise<string> => {
  const res = await apiFetch(URL, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(form),
  });
  if (!res) throw new Error('session_expired');
  const j = await res.json();
  if (!res.ok) throw new Error(j.message || 'เกิดข้อผิดพลาด');
  return j.message;
};
