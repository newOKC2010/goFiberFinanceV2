package routes

import (
	"time"

	"github.com/gofiber/fiber/v2"

	adminTax "finance/src/controller/adminTax"
	mw "finance/src/middleware"
	rl "finance/src/middleware/rateLimit"
)

func SetupAdminRoutes(app fiber.Router) {
	admin := app.Group("/admin", mw.AuthGuard("admin"))

	// 30 req / 1 min per user
	admin.Get("/tax",
		rl.RateLimitByUser(30, time.Minute),
		adminTax.GetList,
	)

	// 60 req / 1 min per user — กดดูรายละเอียดเดือนได้บ่อย
	admin.Get("/tax/month",
		rl.RateLimitByUser(60, time.Minute),
		adminTax.GetMonth,
	)

	// 20 req / 1 min per user — อนุมัติ/ยกเลิกได้ครั้งละหลายคน
	admin.Post("/tax/approve",
		rl.RateLimitByUser(20, time.Minute),
		adminTax.Approve,
	)
	admin.Delete("/tax/approve",
		rl.RateLimitByUser(20, time.Minute),
		adminTax.Revoke,
	)
}
