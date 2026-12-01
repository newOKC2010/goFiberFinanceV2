package handlerMophAlert

import (
	"fmt"

	mophAlertUtils "finance/src/controller/alert/moph/utils"
)

func flexBubble(altText, title, body, footer string) mophAlertUtils.FlexMessage {
	return mophAlertUtils.FlexMessage{
		Type:    "flex",
		AltText: altText,
		Contents: mophAlertUtils.FlexBubble{
			Type: "bubble",
			Header: &mophAlertUtils.FlexBox{
				Type:   "box",
				Layout: "vertical",
				Contents: []interface{}{
					mophAlertUtils.FlexText{Type: "text", Text: title, Weight: "bold", Size: "md", Color: "#6ee778ff"},
				},
			},
			Body: &mophAlertUtils.FlexBox{
				Type:    "box",
				Layout:  "vertical",
				Spacing: "md",
				Contents: []interface{}{
					mophAlertUtils.FlexText{Type: "text", Text: body, Size: "sm", Color: "#555555", Wrap: true},
				},
			},
			Footer: &mophAlertUtils.FlexBox{
				Type:   "box",
				Layout: "vertical",
				Contents: []interface{}{
					mophAlertUtils.FlexText{Type: "text", Text: footer, Size: "xxs", Color: "#888888", Wrap: true},
				},
			},
		},
	}
}

func CreateUserRegisterFlexMessage(fullName, role string) mophAlertUtils.FlexMessage {
	return flexBubble("แจ้งเตือนผู้ใช้ลงทะเบียนใหม่",
		"💰 ระบบดูเงินเดือนออนไลน์",
		fmt.Sprintf("มีผู้ใช้ลงทะเบียนใหม่\nชื่อ: %s\nสิทธิ์: %s\nกรุณาเข้าสู่ระบบเพื่ออนุมัติบัญชี", fullName, role),
		"ระบบดูเงินเดือนออนไลน์")
}

// CreatePayslipFlexMessage แจ้งเตือนเมื่อสลิปเงินเดือนงวดใหม่พร้อมดู
func CreatePayslipFlexMessage(fullName, period string) mophAlertUtils.FlexMessage {
	return flexBubble("สลิปเงินเดือนของคุณพร้อมแล้ว",
		"💵 สลิปเงินเดือนพร้อมแล้ว",
		fmt.Sprintf("สวัสดี คุณ%s\nสลิปเงินเดือนงวด %s พร้อมให้ดูแล้ว\nเข้าสู่ระบบเพื่อดูและดาวน์โหลดได้ทันที", fullName, period),
		"ระบบดูเงินเดือนออนไลน์")
}

func CreateStaffApprovedFlexMessage(staffName string) mophAlertUtils.FlexMessage {
	return flexBubble("บัญชีของคุณได้รับการอนุมัติ",
		"✅ บัญชีได้รับการอนุมัติ",
		fmt.Sprintf("สวัสดี คุณ%s\nบัญชีของคุณได้รับการอนุมัติแล้ว สามารถเข้าสู่ระบบเพื่อดูสลิปเงินเดือนได้ทันที", staffName),
		"ระบบดูเงินเดือนออนไลน์")
}

func CreateStaffSuspendedFlexMessage(staffName string) mophAlertUtils.FlexMessage {
	return flexBubble("บัญชีของคุณถูกระงับการใช้งาน",
		"⚠️ บัญชีถูกระงับการใช้งาน",
		fmt.Sprintf("สวัสดี คุณ%s\nบัญชีของคุณถูกระงับการใช้งาน หากมีข้อสงสัยกรุณาติดต่อผู้ดูแลระบบ", staffName),
		"ระบบดูเงินเดือนออนไลน์")
}
