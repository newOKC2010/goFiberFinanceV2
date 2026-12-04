package status

import (
	"database/sql"
	"finance/src/database"
	authShared "finance/src/controller/auth/shared"

	"github.com/gofiber/fiber/v2"
)

func CheckStatus(c *fiber.Ctx) error {
	claims := c.Locals("claims").(*authShared.Claims)

	var pname, fname, lname string
	err := database.DB.QueryRow(
		`SELECT COALESCE(pname,''), COALESCE(fname,''), COALESCE(lname,'')
		   FROM users WHERE id = $1`, claims.ID,
	).Scan(&pname, &fname, &lname)
	if err != nil && err != sql.ErrNoRows {
		return c.Status(500).JSON(fiber.Map{"success": false, "message": "เกิดข้อผิดพลาด"})
	}

	return c.JSON(fiber.Map{
		"success": true,
		"user": fiber.Map{
			"id":    claims.ID,
			"email": claims.Email,
			"role":  claims.Role,
			"pname": pname,
			"fname": fname,
			"lname": lname,
		},
	})
}
