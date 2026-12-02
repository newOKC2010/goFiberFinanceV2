package login

import (
	"log"
	"strings"

	"github.com/gofiber/fiber/v2"

	emailAlert "finance/src/controller/alert/email"
	mophAlert "finance/src/controller/alert/moph"
	service "finance/src/controller/auth/login/service"
	utils "finance/src/controller/auth/login/utils"
	authShared "finance/src/controller/auth/shared"
)

func RequestOTP(c *fiber.Ctx) error {
	var req utils.OTPRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(utils.Response{Success: false, Message: "ข้อมูลไม่ถูกต้อง"})
	}
	req.CID = strings.TrimSpace(req.CID)
	if msg := authShared.ValidateCID(req.CID); msg != "" {
		return c.Status(400).JSON(utils.Response{Success: false, Message: msg})
	}

	account, err := service.FindByCID(req.CID)
	if err != nil {
		return c.Status(404).JSON(utils.Response{Success: false, Message: "ไม่พบบัญชีในระบบ"})
	}
	if !account.IsActive {
		return c.Status(403).JSON(utils.Response{Success: false, Message: "บัญชีถูกระงับหรือรอการอนุมัติ"})
	}

	otp, err := authShared.GenerateOTP()
	if err != nil {
		log.Printf("❌ GenerateOTP: %v", err)
		return c.Status(500).JSON(utils.Response{Success: false, Message: "ระบบขัดข้อง"})
	}

	if err := service.SaveOTP(req.CID, otp); err != nil {
		log.Printf("❌ SaveOTP: %v", err)
		return c.Status(500).JSON(utils.Response{Success: false, Message: "ระบบขัดข้อง"})
	}

	fullName := account.FirstName + " " + account.LastName
	go emailAlert.SendOTPEmail(account.Email, otp, fullName)
	go mophAlert.SendMophOTP(req.CID, otp, fullName)

	return c.JSON(utils.Response{Success: true, Message: "ส่งรหัส OTP ไปยัง email หรือ line หมอพร้อม เรียบร้อย"})
}
