package handlerEmailAlert

import "fmt"

func emailLayout(title, content string) string {
	return fmt.Sprintf(`
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;font-family:Arial,sans-serif;background:#f4f4f4;">
<div style="max-width:600px;margin:40px auto;background:white;border-radius:10px;overflow:hidden;box-shadow:0 2px 10px rgba(0,0,0,0.1);">
  <div style="background:linear-gradient(135deg,#43a047 0%%,#2e7d32 100%%);padding:30px;text-align:center;">
    <h1 style="margin:0;color:white;font-size:24px;">💰 %s</h1>
  </div>
  <div style="padding:40px 30px;">%s</div>
  <div style="background:#f8f9fa;padding:20px;text-align:center;border-top:1px solid #e9ecef;">
    <p style="margin:0;color:#6c757d;font-size:12px;">© ระบบดูเงินเดือนออนไลน์ — กรุณาอย่าตอบกลับอีเมลนี้</p>
  </div>
</div>
</body>
</html>
`, title, content)
}

func CreateUserRegisterEmailHTML(fullName, role string) string {
	return emailLayout("ระบบดูเงินเดือนออนไลน์", fmt.Sprintf(`
    <p style="color:#333;">มีผู้ใช้ลงทะเบียนใหม่ในระบบ</p>
    <p style="color:#555;font-size:14px;">ชื่อ: <strong>%s</strong><br>สิทธิ์การใช้งาน: <strong>%s</strong></p>
    <p style="color:#555;font-size:14px;">กรุณาเข้าสู่ระบบเพื่อตรวจสอบและอนุมัติบัญชี</p>
`, fullName, role))
}

// CreatePayslipEmailHTML แจ้งเตือนเมื่อสลิปเงินเดือนงวดใหม่พร้อมดู
func CreatePayslipEmailHTML(fullName, period string) string {
	return emailLayout("สลิปเงินเดือนของคุณพร้อมแล้ว", fmt.Sprintf(`
    <p style="color:#333;">สวัสดีคุณ <strong>%s</strong></p>
    <p style="color:#555;font-size:14px;">สลิปเงินเดือนประจำงวด <strong>%s</strong> พร้อมให้ดูแล้ว</p>
    <p style="color:#555;font-size:14px;">เข้าสู่ระบบเพื่อดูและดาวน์โหลดสลิปเงินเดือนของคุณได้ทันที</p>
`, fullName, period))
}

func CreateStaffApprovedEmailHTML(staffName string) string {
	return emailLayout("ระบบดูเงินเดือนออนไลน์", fmt.Sprintf(`
    <p style="color:#333;">สวัสดีคุณ <strong>%s</strong></p>
    <p style="color:#555;font-size:14px;">บัญชีของคุณได้รับการอนุมัติแล้ว สามารถเข้าสู่ระบบเพื่อดูสลิปเงินเดือนได้ทันที</p>
`, staffName))
}

func CreateStaffSuspendedEmailHTML(staffName string) string {
	return emailLayout("ระบบดูเงินเดือนออนไลน์", fmt.Sprintf(`
    <p style="color:#333;">สวัสดีคุณ <strong>%s</strong></p>
    <p style="color:#555;font-size:14px;">บัญชีของคุณถูกระงับการใช้งาน หากมีข้อสงสัยกรุณาติดต่อผู้ดูแลระบบ</p>
`, staffName))
}
