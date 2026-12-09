package middleware

import (
	"strings"
	"time"

	"github.com/gofiber/fiber/v2"

	authShared "finance/src/controller/auth/shared"
	conn "finance/src/database"
)

// AuthGuard ตรวจ JWT + role + token ใน DB + is_active
// allowedRoles เช่น "user", "admin"
func AuthGuard(allowedRoles ...string) fiber.Handler {
	return func(c *fiber.Ctx) error {
		// 1. ดึง token
		auth := c.Get("Authorization")
		if !strings.HasPrefix(auth, "Bearer ") {
			return c.Status(401).JSON(fiber.Map{"success": false, "message": "ไม่พบ token"})
		}
		tokenStr := strings.TrimPrefix(auth, "Bearer ")

		// 2. validate JWT signature + expiry
		claims, err := authShared.ValidateJWT(tokenStr)
		if err != nil {
			return c.Status(401).JSON(fiber.Map{"success": false, "message": "token ไม่ถูกต้องหรือหมดอายุ"})
		}

		// 3. ตรวจ token ใน DB (token ต้องตรงและยังไม่หมดอายุ)
		var exists bool
		if err := conn.DB.QueryRow(
			`SELECT EXISTS(SELECT 1 FROM tokens
			 WHERE users_id=$1 AND token=$2 AND expires_at > $3)`,
			claims.ID, tokenStr, time.Now(),
		).Scan(&exists); err != nil || !exists {
			return c.Status(401).JSON(fiber.Map{"success": false, "message": "token หมดอายุหรือถูกยกเลิก"})
		}

		// 4. ตรวจ is_active + role จาก DB — role ที่เปลี่ยนใน DB มีผลทันที ไม่ต้อง login ใหม่
		var active bool
		var role string
		if err := conn.DB.QueryRow(
			`SELECT is_active, COALESCE(role,'') FROM users WHERE id=$1`, claims.ID,
		).Scan(&active, &role); err != nil {
			return c.Status(500).JSON(fiber.Map{"success": false, "message": "ระบบขัดข้อง"})
		}
		if !active {
			return c.Status(403).JSON(fiber.Map{"success": false, "message": "บัญชีถูกระงับ"})
		}

		// 5. ตรวจ role ที่อนุญาต
		allowed := false
		for _, r := range allowedRoles {
			if r == role {
				allowed = true
				break
			}
		}
		if !allowed {
			return c.Status(403).JSON(fiber.Map{"success": false, "message": "ไม่มีสิทธิ์เข้าถึง"})
		}

		claims.Role = role // อัปเดตให้ handler ข้างในเห็น role ล่าสุด
		c.Locals("claims", claims)
		return c.Next()
	}
}
