import { showAlert } from '@/global/globalSwal';
import { registerService } from '@/app/auth/component/register/service/serviceRegister';
import { RegisterErrors, RegisterRequest } from '@/app/auth/component/register/utils/types';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CID_REGEX   = /^\d{13}$/;

export const emptyErrors = (): RegisterErrors => ({
  cid: '', pname: '', fname: '', lname: '', email: '',
});

export const validate = (
  form: RegisterRequest,
  setErrors: React.Dispatch<React.SetStateAction<RegisterErrors>>
): boolean => {
  const e = emptyErrors();
  if (!CID_REGEX.test(form.cid))               e.cid   = 'เลขบัตรประชาชนต้องเป็นตัวเลข 13 หลัก';
  if (!form.pname.trim())                      e.pname = 'กรุณากรอกคำนำหน้า';
  if (!form.fname.trim())                      e.fname = 'กรุณากรอกชื่อ';
  if (!form.lname.trim())                      e.lname = 'กรุณากรอกนามสกุล';
  if (!EMAIL_REGEX.test(form.email.trim()))    e.email = 'รูปแบบอีเมลไม่ถูกต้อง';
  setErrors(e);
  return Object.values(e).every(v => v === '');
};

export const handleRegisterSubmit = async (
  form: RegisterRequest,
  setErrors: React.Dispatch<React.SetStateAction<RegisterErrors>>,
  setLoading: (v: boolean) => void,
  onSuccess: () => void
) => {
  if (!validate(form, setErrors)) return;
  setLoading(true);
  try {
    const data = await registerService(form);
    showAlert('สำเร็จ', data.message, 'success');
    onSuccess();
  } catch (error) {
    const message = error instanceof Error ? error.message : 'ไม่สามารถลงทะเบียนได้';
    showAlert('เกิดข้อผิดพลาด', message, 'error');
  } finally {
    setLoading(false);
  }
};
