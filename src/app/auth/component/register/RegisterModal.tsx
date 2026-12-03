'use client';

import { useState } from 'react';
import { Modal } from '@/components/modal/mainModal';
import { Button } from '@/components/buttonClick/mainButton';
import { InputText } from '@/components/input/text/mainInputText';
import Dropdown from '@/components/dropdown/mainDropdown';
import { DropdownOption } from '@/components/dropdown/handler/TYPE';
import { RegisterModalProps, RegisterRequest, RegisterErrors } from '@/app/auth/component/register/utils/types';
import { handleRegisterSubmit, emptyErrors } from '@/app/auth/component/register/handler/handlerRegister';

const PNAME_OPTIONS: DropdownOption[] = [
  { value: 'นาย', label: 'นาย' },
  { value: 'นาง', label: 'นาง' },
  { value: 'นางสาว', label: 'นางสาว' },
];

const initForm = (): RegisterRequest => ({ cid: '', pname: '', fname: '', lname: '', email: '' });

export const RegisterModal = ({ isOpen, onClose }: RegisterModalProps) => {
  const [form, setForm]       = useState<RegisterRequest>(initForm);
  const [errors, setErrors]   = useState<RegisterErrors>(emptyErrors);
  const [loading, setLoading] = useState(false);

  const set = (field: keyof RegisterRequest) => (val: string) => {
    setForm(f => ({ ...f, [field]: val }));
    setErrors(e => ({ ...e, [field]: '' }));
  };

  const handleClose = () => { setForm(initForm); setErrors(emptyErrors()); onClose(); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleRegisterSubmit(form, setErrors, setLoading, handleClose);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="สมัครใช้งาน"
      contentClassName="!bg-white"
      icon={
        <span className="material-symbols-outlined text-green-600"
          style={{ fontVariationSettings: "'wght' 700", fontSize: '2.5rem' }}>
          person_add
        </span>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-3">

        {/* CID */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-gray-700 ml-1">เลขบัตรประชาชน <span className="text-red-500">*</span></label>
          <InputText type="text" inputMode="numeric" icon="badge"
            value={form.cid} disabled={loading} maxLength={13}
            placeholder="เลขบัตรประชาชน 13 หลัก"
            onChange={e => set('cid')(e.target.value.replace(/\D/g, '').slice(0, 13))}
          />
          {errors.cid && <p className="text-xs text-red-500 font-bold ml-1">{errors.cid}</p>}
        </div>

        {/* คำนำหน้า / ชื่อ / นามสกุล */}
        <div className="grid grid-cols-[80px_1fr_1fr] gap-2">
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-700 ml-1">คำนำหน้า <span className="text-red-500">*</span></label>
            <Dropdown
              options={PNAME_OPTIONS}
              value={form.pname}
              onChange={set('pname')}
              placeholder="เลือก"
              inModal
            />
            {errors.pname && <p className="text-xs text-red-500 font-bold ml-1">{errors.pname}</p>}
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-700 ml-1">ชื่อ <span className="text-red-500">*</span></label>
            <InputText type="text" icon="person" value={form.fname}
              placeholder="ชื่อ" disabled={loading}
              onChange={e => set('fname')(e.target.value)}
            />
            {errors.fname && <p className="text-xs text-red-500 font-bold ml-1">{errors.fname}</p>}
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-700 ml-1">นามสกุล <span className="text-red-500">*</span></label>
            <InputText type="text" icon="person" value={form.lname}
              placeholder="นามสกุล" disabled={loading}
              onChange={e => set('lname')(e.target.value)}
            />
            {errors.lname && <p className="text-xs text-red-500 font-bold ml-1">{errors.lname}</p>}
          </div>
        </div>

        {/* อีเมล */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-gray-700 ml-1">อีเมล <span className="text-red-500">*</span></label>
          <InputText type="text" icon="mail"
            value={form.email} placeholder="name@example.com" disabled={loading}
            onChange={e => set('email')(e.target.value)}
          />
          {errors.email && <p className="text-xs text-red-500 font-bold ml-1">{errors.email}</p>}
        </div>

        <div className="flex justify-center pt-2">
          <Button type="submit" variant="theme" customWidth={200}
            loading={loading} disabled={loading}
            icon="how_to_reg"
          >
            ลงทะเบียน
          </Button>
        </div>
      </form>
    </Modal>
  );
};
