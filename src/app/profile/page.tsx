'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/buttonClick/mainButton';
import { handleLoadSelf, handleSaveSelf } from '@/app/profile/handler/handlerSelf';
import { AddressForm, SelfData } from '@/app/profile/utils/types';

const EMPTY: AddressForm = {
  email: '', house_no: '', moo: '', village: '',
  road: '', tambon: '', amphoe: '', province: '', zipcode: '',
};

type FieldCfg = {
  key: keyof AddressForm;
  label: string;
  placeholder: string;
  required: boolean;
  icon: string;
  hint?: string;
  inputMode?: 'numeric' | 'text';
  maxLength?: number;
  strip?: RegExp; // ตัดตัวอักษรที่ไม่อนุญาตออกขณะพิมพ์
};

const THAI_ONLY = /[^฀-๿\s]/g;                    // ตัดทุกอย่างที่ไม่ใช่ไทย/เว้นวรรค
const THAI_NUM  = /[^฀-๿A-Za-z0-9\s]/g;       // ไทย/อังกฤษ/ตัวเลข/เว้นวรรค

const FIELDS: FieldCfg[] = [
  { key: 'house_no', label: 'เลขที่',           placeholder: 'เช่น 45 หรือ 45/1', required: true,  icon: 'home',          hint: 'ตัวเลข, /, -',        strip: /[^0-9/-]/g,   maxLength: 16 },
  { key: 'moo',      label: 'หมู่',              placeholder: 'เช่น 4',             required: true,  icon: 'location_on',   hint: '1-3 หลัก',           strip: /[^0-9]/g,     inputMode: 'numeric', maxLength: 3 },
  { key: 'village',  label: 'หมู่บ้าน',          placeholder: 'ถ้ามี',              required: false, icon: 'holiday_village',                          strip: THAI_NUM },
  { key: 'road',     label: 'ถนน',               placeholder: 'ถ้ามี',              required: false, icon: 'route',                                   strip: THAI_NUM },
  { key: 'tambon',   label: 'ตำบล/แขวง',         placeholder: 'ภาษาไทย',           required: true,  icon: 'map',           hint: 'ภาษาไทยเท่านั้น',      strip: THAI_ONLY },
  { key: 'amphoe',   label: 'อำเภอ/เขต',         placeholder: 'ภาษาไทย',           required: true,  icon: 'location_city', hint: 'ภาษาไทยเท่านั้น',      strip: THAI_ONLY },
  { key: 'province', label: 'จังหวัด',            placeholder: 'ภาษาไทย',           required: true,  icon: 'public',        hint: 'ภาษาไทยเท่านั้น',      strip: THAI_ONLY },
  { key: 'zipcode',  label: 'รหัสไปรษณีย์',      placeholder: 'เช่น 70000',         required: true,  icon: 'markunread_mailbox', hint: '5 หลัก',       strip: /[^0-9]/g,     inputMode: 'numeric', maxLength: 5 },
];

export default function ProfilePage() {
  const [self, setSelf]       = useState<SelfData | null>(null);
  const [form, setForm]       = useState<AddressForm>(EMPTY);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving]   = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    await handleLoadSelf((data) => {
      setSelf(data);
      setForm({
        email:    data.email,
        house_no: data.address?.house_no ?? '',
        moo:      data.address?.moo      ?? '',
        village:  data.address?.village  ?? '',
        road:     data.address?.road     ?? '',
        tambon:   data.address?.tambon   ?? '',
        amphoe:   data.address?.amphoe   ?? '',
        province: data.address?.province ?? '',
        zipcode:  data.address?.zipcode  ?? '',
      });
    });
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const set = (key: keyof AddressForm, val: string) =>
    setForm(prev => ({ ...prev, [key]: val }));

  const handleSave = async () => {
    setSaving(true);
    await handleSaveSelf(form, !!self?.address, load);
    setSaving(false);
  };

  const hasAddress = !!self?.address;

  return (
    <div className="min-h-full p-4 sm:p-6 animate-dm-fade-in">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-3xl border border-green-100 shadow-lg p-6 animate-dm-slide-up">

          {/* header */}
          <h1 className="text-xl font-bold text-gray-800 text-center mb-6 flex items-center justify-center gap-2">
            <span className="material-symbols-outlined text-green-600"
              style={{ fontVariationSettings: "'wght' 600" }}>manage_accounts</span>
            ข้อมูลส่วนตัว
          </h1>

          {loading ? (
            <div className="text-center py-16">
              <span className="material-symbols-outlined text-green-400 animate-spin text-5xl">progress_activity</span>
              <p className="mt-3 text-sm font-bold text-gray-400">กำลังโหลด...</p>
            </div>
          ) : (
            <>
              {/* ชื่อ */}
              {self && (
                <div className="bg-green-50 rounded-2xl border border-green-100 p-4 mb-5">
                  <p className="text-sm font-bold text-green-800 flex items-center gap-2 mb-1">
                    <span className="material-symbols-outlined text-green-600 text-base"
                      style={{ fontVariationSettings: "'wght' 600" }}>badge</span>
                    ชื่อ-นามสกุล
                  </p>
                  <p className="font-bold text-gray-800 pl-6">
                    {self.pname}{self.fname} {self.lname}
                  </p>
                </div>
              )}

              {/* form */}
              <div className="space-y-4">

                {/* email */}
                <div>
                  <label className="text-xs font-bold text-gray-600 mb-1 flex items-center gap-1">
                    <span className="material-symbols-outlined text-green-600 text-sm">email</span>
                    อีเมล
                    <span className="text-gray-400">(แก้ไขได้)</span>
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={e => set('email', e.target.value)}
                    placeholder="อีเมลของคุณ"
                    className="w-full px-4 py-2.5 rounded-xl border border-green-200 bg-green-50 text-sm font-bold text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-300"
                  />
                </div>

                <div className="border-t border-green-100 pt-4">
                  <p className="text-sm font-bold text-green-800 mb-3 flex items-center gap-2">
                    <span className="material-symbols-outlined text-green-600 text-base"
                      style={{ fontVariationSettings: "'wght' 600" }}>home_pin</span>
                    ที่อยู่
                    {!hasAddress && (
                      <span className="text-xs font-bold text-yellow-600 bg-yellow-50 border border-yellow-200 rounded-full px-2 py-0.5">
                        ยังไม่มีข้อมูล
                      </span>
                    )}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {FIELDS.map(f => (
                      <div key={f.key}>
                        <label className="text-xs font-bold text-gray-600 mb-1 flex items-center gap-1">
                          <span className="material-symbols-outlined text-green-500 text-sm">{f.icon}</span>
                          {f.label}
                          {f.required
                            ? <span className="text-red-400">*</span>
                            : <span className="text-gray-400">(ไม่บังคับ)</span>
                          }
                        </label>
                        <input
                          type="text"
                          value={form[f.key]}
                          onChange={e => set(f.key, f.strip ? e.target.value.replace(f.strip, '') : e.target.value)}
                          placeholder={f.placeholder}
                          inputMode={f.inputMode}
                          maxLength={f.maxLength}
                          className="w-full px-3 py-2 rounded-xl border border-green-200 bg-green-50 text-sm font-bold text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-300"
                        />
                        {f.hint && (
                          <p className="text-xs font-bold text-gray-400 mt-0.5 pl-1">{f.hint}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* ปุ่มบันทึก */}
                <div className="flex justify-end pt-2">
                  <Button
                    variant="theme"
                    onClick={handleSave}
                    loading={saving}
                    disabled={saving}
                    icon={hasAddress ? 'save' : 'add_location_alt'}
                  >
                    {hasAddress ? 'บันทึกการแก้ไข' : 'เพิ่มที่อยู่'}
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
