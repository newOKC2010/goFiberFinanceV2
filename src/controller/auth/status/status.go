package status

import (
	authShared "finance/src/controller/auth/shared"

	"github.com/gofiber/fiber/v2"
)

func CheckStatus(c *fiber.Ctx) error {
	claims := c.Locals("claims").(*authShared.Claims)
	return c.JSON(fiber.Map{
		"success": true,
		"user": fiber.Map{
			"id":    claims.ID,
			"email": claims.Email,
			"role":  claims.Role,
		},
	})
}
