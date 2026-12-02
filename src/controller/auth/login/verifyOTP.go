package login

import (
	"strings"
	"time"

	"github.com/gofiber/fiber/v2"

	service "finance/src/controller/auth/login/service"
	utils "finance/src/controller/auth/login/utils"
	authShared "finance/src/controller/auth/shared"
)

func VerifyOTP(c *fiber.Ctx) error {
	var req utils.VerifyRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(utils.Response{Success: false, Message: "ข้อมูลไม่ถูกต้อง"})
	}
	req.CID = strings.TrimSpace(req.CID)
	req.OTP = strings.TrimSpace(req.OTP)
	if msg := authShared.ValidateCID(req.CID); msg != "" {
		return c.Status(400).JSON(utils.Response{Success: false, Message: msg})
	}
	if req.OTP == "" {
		return c.Status(400).JSON(utils.Response{Success: false, Message: "กรุณาระบุ otp"})
	}

	account, err := service.FindByCID(req.CID)
	if err != nil {
		return c.Status(404).JSON(utils.Response{Success: false, Message: "ไม่พบบัญชีในระบบ"})
	}
	if !account.IsActive {
		return c.Status(403).JSON(utils.Response{Success: false, Message: "บัญชีถูกระงับหรือรอการอนุมัติ"})
	}
	if account.OtpCode == nil || *account.OtpCode != req.OTP {
		return c.Status(401).JSON(utils.Response{Success: false, Message: "รหัส OTP ไม่ถูกต้อง"})
	}
	if account.OtpExpiresAt == nil || time.Now().After(*account.OtpExpiresAt) {
		return c.Status(401).JSON(utils.Response{Success: false, Message: "รหัส OTP หมดอายุ"})
	}

	token, err := authShared.GenerateJWT(account.ID, account.Email, account.Role)
	if err != nil {
		return c.Status(500).JSON(utils.Response{Success: false, Message: "ระบบขัดข้อง"})
	}

	if err := service.SaveToken(account.ID, token); err != nil {
		return c.Status(500).JSON(utils.Response{Success: false, Message: "ระบบขัดข้อง"})
	}

	return c.JSON(utils.VerifyResponse{
		Success: true,
		Message: "เข้าสู่ระบบสำเร็จ",
		Token:   token,
		Role:    account.Role,
	})
}
