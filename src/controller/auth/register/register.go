package register

import (
	"strings"

	"github.com/go-playground/validator/v10"
	"github.com/gofiber/fiber/v2"

	service "finance/src/controller/auth/register/service"
	utils "finance/src/controller/auth/register/utils"
	authShared "finance/src/controller/auth/shared"
)

var validate = validator.New()

func Register(c *fiber.Ctx) error {
	var req utils.RegisterRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(utils.Response{Success: false, Message: "ข้อมูลไม่ถูกต้อง"})
	}

	if err := validate.Struct(req); err != nil {
		return c.Status(400).JSON(utils.Response{Success: false, Message: "กรุณากรอกข้อมูลให้ครบถ้วน"})
	}
	req.CID = strings.TrimSpace(req.CID)
	if msg := authShared.ValidateCID(req.CID); msg != "" {
		return c.Status(400).JSON(utils.Response{Success: false, Message: msg})
	}

	if exists, err := service.CIDExists(req.CID); err != nil {
		return c.Status(500).JSON(utils.Response{Success: false, Message: "ระบบขัดข้อง"})
	} else if exists {
		return c.Status(409).JSON(utils.Response{Success: false, Message: "เลขบัตรประชาชนนี้ถูกใช้งานแล้ว"})
	}
	if exists, err := service.EmailExists(req.Email); err != nil {
		return c.Status(500).JSON(utils.Response{Success: false, Message: "ระบบขัดข้อง"})
	} else if exists {
		return c.Status(409).JSON(utils.Response{Success: false, Message: "email นี้ถูกใช้งานแล้ว"})
	}

	if err := service.CreateUser(req); err != nil {
		return c.Status(500).JSON(utils.Response{Success: false, Message: "ลงทะเบียนไม่สำเร็จ"})
	}
	return c.Status(201).JSON(utils.Response{Success: true, Message: "ลงทะเบียนสำเร็จ"})
}
