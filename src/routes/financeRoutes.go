package routes

import (
	"github.com/gofiber/fiber/v2"

	financeView "finance/src/controller/financeView"
	mw "finance/src/middleware"
)

func SetupFinanceRoutes(app fiber.Router) {
	finance := app.Group("/finance", mw.AuthGuard("user", "admin"))
	finance.Get("/view", financeView.GetFinanceView)
}
