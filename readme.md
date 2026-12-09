# Finance API

Base URL: `http://localhost:8080`

## POST /auth/register — ลงทะเบียน

```json
{ "cid": "13 หลัก", "pname": "นาย", "fname": "สมชาย", "lname": "ใจดี", "email": "a@b.com" }
→ { "success": true, "message": "ลงทะเบียนสำเร็จ" }
// ซ้ำ cid หรือ email → 409
```

## POST /auth/request-otp — ขอ OTP

```json
{ "cid": "13 หลัก" }
→ { "success": true, "message": "ส่งรหัส OTP ..." }
```

## POST /auth/verify-otp — ยืนยัน OTP

```json
{ "cid": "13 หลัก", "otp": "123456" }
→ { "success": true, "token": "eyJ...", "role": "user" }
```

## GET /auth/status — เช็ค token

```
Header: Authorization: Bearer <token>
→ { "success": true, "user": { "id": 1, "email": "a@b.com", "role": "user" } }
```

## GET /finance/view — ดูสลิปเงินเดือน (ต้อง login)

```
GET /finance/view?year=2566&month=10
Header: Authorization: Bearer <token>
month = เลข 1-12 · field อื่นเป็น null ได้
→ { "success": true, "data": {
      "year": "2566", "month": "ตุลาคม",
      "data": {
        "salary": "9,570", "net_received": "9,091",
        "net_received_read": "(เก้าพันเก้าสิบเอ็ดบาทถ้วน)",
        "total_received": "9,570", "total_deduction": "479",
        "social_security": "479", "bank_account": "7020339468",
        "date_transfer": "30-ตุลาคม-2566",
        "loan": null, "electric_bill": null, "other_income": null,
        "other_allowance": null, "backpay": null,
        "working_days": null, "life_insurance": null
      },
      "created_at": "...", "updated_at": "..."
}}
```

**Errors:** `400` field ผิด · `401` otp/token ผิดหรือหมดอายุ · `403` ระงับ/ไม่มีสิทธิ์ · `404` ไม่พบบัญชี/ข้อมูลเงินเดือน/งวดที่เลือก · `409` email/cid ซ้ำ → `{ "success": false, "message": "..." }`

---

## GET /users/self — ดูข้อมูลตัวเอง (ต้อง login)

```
Header: Authorization: Bearer <token>
→ {
    "success": true,
    "data": {
      "email": "a@b.com", "pname": "นาย", "fname": "สมชาย", "lname": "ใจดี",
      "address": {
        "house_no": "45/1", "moo": "4", "village": "บ้านสวน", "road": "",
        "tambon": "เมือง", "amphoe": "เมือง", "province": "ราชบุรี", "zipcode": "70000"
      }
    }
  }
// address: null ถ้ายังไม่มีที่อยู่
```

## POST /users/self — เพิ่มที่อยู่ (ต้อง login, มีแล้ว → 409)

```json
{
  "house_no": "45/1", "moo": "4",
  "village": "บ้านสวน",   // optional
  "road": "สุขุมวิท",     // optional
  "tambon": "เมือง", "amphoe": "เมือง", "province": "ราชบุรี", "zipcode": "70000"
}
→ { "success": true, "message": "บันทึกที่อยู่สำเร็จ" }
// มีที่อยู่แล้ว → 409
```

**Validation:** `house_no` ตัวเลข+`/`หรือ`-` · `moo` 1-3 หลัก · `tambon/amphoe/province` ไทยเท่านั้น · `zipcode` 5 หลัก

## PUT /users/self — แก้ไขที่อยู่/email (ต้อง login)

```json
// ส่งเฉพาะ field ที่ต้องการแก้ — field ไหนไม่ส่ง = คงค่าเดิม
{ "email": "new@example.com", "province": "กรุงเทพมหานคร" }
→ { "success": true, "message": "อัปเดตข้อมูลสำเร็จ" }
// email ซ้ำกับคนอื่น → 409
```

## GET /tax/certificate — ข้อมูลหนังสือรับรองการหักภาษี ณ ที่จ่าย (ต้อง login)

```
GET /tax/certificate?year=2568
Header: Authorization: Bearer <token>
→ {
    "success": true,
    "message": "ดึงข้อมูลสำเร็จ",
    "data": {
      "doc_no": 168490,               // เลขที่ + ลำดับที่ = users.id
      "year": "2568",
      "month_from": "มกราคม",
      "month_to": "ธันวาคม",
      "period": "ข้อมูลตั้งแต่เดือน มกราคม ถึง ธันวาคม",
      "is_full_year": true,           // false = ข้อมูลยังไม่ถึง ธ.ค.

      "payer": {                      // ผู้มีหน้าที่หักภาษี ณ ที่จ่าย (รพ. — จาก env)
        "name":    "โรงพยาบาล บางเลน",
        "address": "80 หมู่ 6 ต.บางเลน อ.บางเลน จ.นครปฐม 73130",
        "tax_id":  "0994000697996"
      },

      "payee": {                      // ผู้ถูกหักภาษี ณ ที่จ่าย (user ที่ login)
        "cid":   "1659900000000",
        "pname": "นางสาว",
        "fname": "ณิชาพัฒน์",
        "lname": "ป้านทอง",
        "address": {
          "house_no": "45", "moo": "4",
          "village": "", "road": "",
          "tambon": "เจ็ดเสมียน", "amphoe": "โพธาราม",
          "province": "ราชบุรี", "zipcode": "70120"
        }
      },

      "total_received":      "615,720",   // รวม "รวมรับทั้งหมด" ทุกเดือนของปี
      "total_received_read": "หกแสนหนึ่งหมื่นห้าพันเจ็ดร้อยยี่สิบบาทถ้วน",
      "social_security":     "18,471.60"  // รวมประกันสังคมทุกเดือนของปี
    }
  }
// admin ยังไม่อนุมัติปีนั้น → 403 "หนังสือรับรองปีนี้ยังไม่ได้รับการอนุมัติจากเจ้าหน้าที่"
// ยังไม่มีที่อยู่/ไม่ครบ → 400 "ต้องระบุที่อยู่ให้ครบถ้วนก่อน"
// ไม่มีข้อมูลปีที่เลือก → 404 "ยังไม่มีข้อมูลในปีที่เลือก"
// ปีไม่ใช่ตัวเลข 4 หลัก → 400
```

`payer` อ่านจาก env: `HOSPITAL_NAME`, `HOSPITAL_ADDRESS`, `HOSPITAL_TAX_ID`

## GET /admin/tax — รายการหนังสือรับรองภาษีทั้งปี (เฉพาะ admin)

ทุกคนใน `employee_finance` ที่มีข้อมูลปีที่เลือก ยอดรวมคิดแบบเดียวกับ `/tax/certificate`

```
GET /admin/tax?year=2568
Header: Authorization: Bearer <token>
→ {
    "success": true,
    "message": "ดึงข้อมูลสำเร็จ",
    "data": {
      "year": "2568",
      "total": 147,
      "list": [
        {
          "user_id": 168490,              // null = ยังไม่ได้สมัครใช้งาน (ไม่มีชื่อ/ที่อยู่)
          "cid": "1659900000000",
          "pname": "นางสาว", "fname": "ณิชาพัฒน์", "lname": "ป้านทอง",
          "address": {                    // null = ยังไม่มีที่อยู่
            "house_no": "45", "moo": "4",
            "village": "", "road": "",
            "tambon": "เจ็ดเสมียน", "amphoe": "โพธาราม",
            "province": "ราชบุรี", "zipcode": "70120"
          },
          "months": ["มกราคม", "กุมภาพันธ์"],   // เดือนที่มีข้อมูลจริง
          "total_received":  "615,720",   // รวม "รวมรับทั้งหมด" ทุกเดือนของปี
          "social_security": "18,471.60", // รวมประกันสังคมทุกเดือนของปี
          "can_approve": true,            // สมัครและใช้งานอยู่ (ที่อยู่ไม่บังคับ)
          "approved": true,
          "approved_at": "2026-12-08 13:20:11"   // null = ยังไม่อนุมัติ
        }
      ]
    }
  }
// ไม่ใช่ admin → 403 · ปีไม่ใช่ตัวเลข 4 หลัก → 400
// เรียงตาม u.id (คนไม่มีบัญชีตามท้าย) · ไม่เอา user role='admin' มาแสดง
```

## GET /admin/tax/month — รายละเอียดเงินเดือน 1 เดือนของคนๆ นั้น (เฉพาะ admin)

เหมือน `/finance/view` แต่ระบุ `cid` ได้ คืน `FinanceResponse` ชุดเดียวกัน

```
GET /admin/tax/month?year=2568&cid=1659900000000&month=12   // month = เลข 1-12
Header: Authorization: Bearer <token>
→ { "success": true, "message": "ดึงข้อมูลสำเร็จ",
    "data": { "year": "2568", "month": "ธันวาคม",
      "data": { "salary": "35,000", "total_received": "36,000", "net_received": "...", ... },
      "created_at": "...", "updated_at": "..." } }
// cid เป็น role='admin' → 404 · ไม่มีข้อมูลเดือนนั้น → 404
```

## POST /admin/tax/approve — อนุมัติ (เฉพาะ admin)

```json
{ "year": "2568", "user_ids": [168490, 168491] }
→ { "success": true, "message": "อนุมัติสำเร็จ", "data": { "approved": 1, "skipped": [168491] } }
// skipped = id ที่อนุมัติไม่ได้ (ไม่มีข้อมูลปีนั้น / บัญชีใช้งานไม่ได้) — ไม่มีที่อยู่อนุมัติได้
// user ที่ไม่มีที่อยู่จะติด error "ต้องระบุที่อยู่ให้ครบถ้วนก่อน" ตอนดู/พิมพ์อยู่แล้ว
// approved นับรวมคนที่อนุมัติอยู่แล้ว · user_ids 1-500 รายการ
```

## DELETE /admin/tax/approve — ยกเลิกอนุมัติ (เฉพาะ admin)

```json
{ "year": "2568", "user_ids": [168490] }
→ { "success": true, "message": "ยกเลิกการอนุมัติสำเร็จ", "data": { "revoked": 1 } }
```

สถานะอนุมัติเก็บในตาราง `tax_approvals` (1 แถว = 1 คน 1 ปี)

**Rate limit:** เกิน → `429` · register 5/10นาที · request-otp 5/5นาที (IP) + 3/5นาที (CID) · verify-otp 10/5นาที · route ที่ login แล้ว 30/นาที (POST /users/self 5, PUT 10, GET /admin/tax/month 60, POST/DELETE /admin/tax/approve 20)
