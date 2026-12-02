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

**Errors:** `400` field ผิด · `401` otp/token ผิดหรือหมดอายุ · `403` ระงับ/ไม่มีสิทธิ์ · `404` ไม่พบบัญชี · `409` email/cid ซ้ำ → `{ "success": false, "message": "..." }`
