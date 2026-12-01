package emailAlertSend

import (
	"net/smtp"

	handlerEmailAlert "finance/src/controller/alert/email/handler"
	loadEnv "finance/src/loadenv"
)

func SendEmailSMTP(to, subject, body string) error {
	emailConfig := loadEnv.LoadEmail()
	from := emailConfig.Email
	password := emailConfig.Password

	smtpHost := "mail.privateemail.com"
	smtpPort := "587"

	msg := []byte(
		"From: " + from + "\r\n" +
			"To: " + to + "\r\n" +
			"Subject: " + subject + "\r\n" +
			"MIME-Version: 1.0\r\n" +
			"Content-Type: text/html; charset=UTF-8\r\n" +
			"\r\n" +
			body + "\r\n",
	)

	auth := smtp.PlainAuth("", from, password, smtpHost)
	return smtp.SendMail(smtpHost+":"+smtpPort, auth, from, []string{to}, msg)
}

func SendOTPEmail(to, otpCode, fullName string) error {
	subject := "รหัส OTP สำหรับระบบดูเงินเดือนออนไลน์"
	body := handlerEmailAlert.CreateOTPEmailHTML(otpCode, fullName,
		"รหัส OTP นี้สำหรับยืนยันการเข้าสู่ระบบของคุณ")
	return SendEmailSMTP(to, subject, body)
}

// SendRegisterOTPEmail — OTP สำหรับยืนยัน claim บัญชีที่ staff ลงทะเบียนให้
func SendRegisterOTPEmail(to, otpCode, fullName string) error {
	subject := "รหัส OTP สำหรับยืนยันการลงทะเบียน — ระบบดูเงินเดือนออนไลน์"
	body := handlerEmailAlert.CreateOTPEmailHTML(otpCode, fullName,
		"มีเจ้าหน้าที่ลงทะเบียนข้อมูลให้คุณแล้ว กรุณานำรหัส OTP นี้ไปยืนยันการลงทะเบียนภายในเวลาที่กำหนด")
	return SendEmailSMTP(to, subject, body)
}

func SendUserRegisterAlert(to, fullName, role string) error {
	subject := "แจ้งเตือน: มีผู้ใช้ลงทะเบียนใหม่"
	body := handlerEmailAlert.CreateUserRegisterEmailHTML(fullName, role)
	return SendEmailSMTP(to, subject, body)
}

// SendPayslipAlert แจ้งเตือนเมื่อสลิปเงินเดือนงวดใหม่พร้อมดู
func SendPayslipAlert(to, fullName, period string) error {
	subject := "สลิปเงินเดือนของคุณพร้อมแล้ว — ระบบดูเงินเดือนออนไลน์"
	body := handlerEmailAlert.CreatePayslipEmailHTML(fullName, period)
	return SendEmailSMTP(to, subject, body)
}

func SendStaffApprovedAlert(to, staffName string) error {
	subject := "บัญชีของคุณได้รับการอนุมัติ — ระบบดูเงินเดือนออนไลน์"
	body := handlerEmailAlert.CreateStaffApprovedEmailHTML(staffName)
	return SendEmailSMTP(to, subject, body)
}

func SendStaffSuspendedAlert(to, staffName string) error {
	subject := "บัญชีของคุณถูกระงับการใช้งาน — ระบบดูเงินเดือนออนไลน์"
	body := handlerEmailAlert.CreateStaffSuspendedEmailHTML(staffName)
	return SendEmailSMTP(to, subject, body)
}
