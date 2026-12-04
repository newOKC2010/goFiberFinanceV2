package usersSelf

import (
	"errors"

	authShared "finance/src/controller/auth/shared"
	handler "finance/src/controller/usersSelf/handler"
	service "finance/src/controller/usersSelf/service"
	utils "finance/src/controller/usersSelf/utils"

	"github.com/gofiber/fiber/v2"
)

// errHandled — response ส่งไปแล้ว caller ไม่ต้องทำอะไรเพิ่ม
var errHandled = errors.New("handled")

func claims(c *fiber.Ctx) *authShared.Claims {
	return c.Locals("claims").(*authShared.Claims)
}

func parseBody(c *fiber.Ctx, requireAll bool) (*utils.AddressRequest, error) {
	var req utils.AddressRequest
	if err := c.BodyParser(&req); err != nil {
		c.Status(400).JSON(fiber.Map{"success": false, "message": "ข้อมูลไม่ถูกต้อง"}) //nolint
		return nil, errHandled
	}
	if err := handler.Validate(&req, requireAll); err != nil {
		c.Status(400).JSON(fiber.Map{"success": false, "message": err.Error()}) //nolint
		return nil, errHandled
	}
	return &req, nil
}

// GetSelf - GET /users/self
func GetSelf(c *fiber.Ctx) error {
	userID := claims(c).ID

	email, pname, fname, lname, err := service.GetSelfInfo(userID)
	if err == service.ErrNoUser {
		return c.Status(404).JSON(fiber.Map{"success": false, "message": err.Error()})
	}
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"success": false, "message": "ระบบขัดข้อง"})
	}

	addr, err := service.GetAddress(userID)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"success": false, "message": "ระบบขัดข้อง"})
	}

	return c.JSON(fiber.Map{
		"success": true,
		"data": utils.SelfResponse{
			Email: email, Pname: pname, Fname: fname, Lname: lname, Address: addr,
		},
	})
}

// CreateSelf - POST /users/self (เพิ่มที่อยู่ครั้งแรก)
func CreateSelf(c *fiber.Ctx) error {
	req, err := parseBody(c, true)
	if err != nil {
		return nil // response ส่งไปแล้วใน parseBody
	}

	err = service.CreateAddress(claims(c).ID, req)
	if err == service.ErrAddressExists {
		return c.Status(409).JSON(fiber.Map{"success": false, "message": err.Error()})
	}
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"success": false, "message": "ระบบขัดข้อง"})
	}
	return c.Status(201).JSON(fiber.Map{"success": true, "message": "บันทึกที่อยู่สำเร็จ"})
}

// UpdateSelf - PUT /users/self (แก้ไขที่อยู่ + email)
func UpdateSelf(c *fiber.Ctx) error {
	req, err := parseBody(c, false)
	if err != nil {
		return nil // response ส่งไปแล้วใน parseBody
	}

	err = service.UpdateSelf(claims(c).ID, req)
	if err == service.ErrEmailTaken {
		return c.Status(409).JSON(fiber.Map{"success": false, "message": err.Error()})
	}
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"success": false, "message": "ระบบขัดข้อง"})
	}
	return c.JSON(fiber.Map{"success": true, "message": "อัปเดตข้อมูลสำเร็จ"})
}
