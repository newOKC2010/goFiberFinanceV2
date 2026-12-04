import { AddressForm } from './types';

// regex เดียวกับ backend handlerValidate.go
const reHouseNo = /^[0-9]{1,10}([/-][0-9]{1,5})?$/; // 45, 45/1, 45-47
const reMoo     = /^[0-9]{1,3}$/;                   // 4
const reThai    = /^[฀-๿\s]+$/;               // ภาษาไทยเท่านั้น
const reText    = /^[฀-๿A-Za-z0-9\s]+$/;      // ไทย/อังกฤษ/ตัวเลข/เว้นวรรค
const reZipcode = /^[0-9]{5}$/;                     // 73130
const reEmail   = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// คืน error message ตัวแรกที่เจอ หรือ null ถ้าผ่าน
export function validateForm(form: AddressForm): string | null {
  const rules: { name: string; val: string; re: RegExp; msg: string; optional: boolean }[] = [
    { name: 'บ้านเลขที่',       val: form.house_no, re: reHouseNo, msg: 'เลขที่ต้องเป็นตัวเลข เช่น 45 หรือ 45/1', optional: false },
    { name: 'หมู่',            val: form.moo,      re: reMoo,     msg: 'หมู่ต้องเป็นตัวเลข 1-3 หลัก',           optional: false },
    { name: 'หมู่บ้าน',         val: form.village,  re: reText,    msg: 'หมู่บ้านมีอักขระที่ไม่อนุญาต',            optional: true  },
    { name: 'ถนน',             val: form.road,     re: reText,    msg: 'ถนนมีอักขระที่ไม่อนุญาต',               optional: true  },
    { name: 'ตำบล/แขวง',        val: form.tambon,   re: reThai,    msg: 'ตำบลต้องเป็นภาษาไทย',                    optional: false },
    { name: 'อำเภอ/เขต',        val: form.amphoe,   re: reThai,    msg: 'อำเภอต้องเป็นภาษาไทย',                   optional: false },
    { name: 'จังหวัด',          val: form.province, re: reThai,    msg: 'จังหวัดต้องเป็นภาษาไทย',                  optional: false },
    { name: 'รหัสไปรษณีย์',     val: form.zipcode,  re: reZipcode, msg: 'รหัสไปรษณีย์ต้องเป็นตัวเลข 5 หลัก',      optional: false },
  ];

  for (const r of rules) {
    if (r.val === '') {
      if (!r.optional) return `กรุณากรอก${r.name}`;
      continue;
    }
    if (!r.re.test(r.val)) return r.msg;
  }

  if (form.email && !reEmail.test(form.email)) return 'รูปแบบอีเมลไม่ถูกต้อง';
  return null;
}
