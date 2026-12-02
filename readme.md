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
