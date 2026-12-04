package routes

import (
	"time"

	"github.com/gofiber/fiber/v2"

	usersSelf "finance/src/controller/usersSelf"
	mw "finance/src/middleware"
	rl "finance/src/middleware/rateLimit"
)

func SetupUsersRoutes(app fiber.Router) {
	users := app.Group("/users", mw.AuthGuard("user", "admin"))

	// 30 req / 1 min per user — ดูข้อมูลตัวเองบ่อยได้
	users.Get("/self",
		rl.RateLimitByUser(30, time.Minute),
		usersSelf.GetSelf,
	)

	// 5 req / 1 min per user — เพิ่มที่อยู่ทำครั้งเดียว ไม่ต้องบ่อย
	users.Post("/self",
		rl.RateLimitByUser(5, time.Minute),
		usersSelf.CreateSelf,
	)

	// 10 req / 1 min per user — แก้ข้อมูลได้บ้าง
	users.Put("/self",
		rl.RateLimitByUser(10, time.Minute),
		usersSelf.UpdateSelf,
	)
}
