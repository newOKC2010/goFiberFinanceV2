package routes

import (
	"time"

	"github.com/gofiber/fiber/v2"

	financeView "finance/src/controller/financeView"
	mw "finance/src/middleware"
	rl "finance/src/middleware/rateLimit"
)

func SetupFinanceRoutes(app fiber.Router) {
	finance := app.Group("/finance", mw.AuthGuard("user", "admin"))

	// 30 req / 1 min per user — ดูสลิปได้บ่อย แต่ไม่ควร flood
	finance.Get("/view",
		rl.RateLimitByUser(30, time.Minute),
		financeView.GetFinanceView,
	)
}
