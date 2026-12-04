package routes

import (
	"time"

	"github.com/gofiber/fiber/v2"

	tax "finance/src/controller/tax"
	mw "finance/src/middleware"
	rl "finance/src/middleware/rateLimit"
)

func SetupTaxRoutes(app fiber.Router) {
	taxGroup := app.Group("/tax", mw.AuthGuard("user", "admin"))

	// 30 req / 1 min per user
	taxGroup.Get("/certificate",
		rl.RateLimitByUser(30, time.Minute),
		tax.GetCertificate,
	)
}
