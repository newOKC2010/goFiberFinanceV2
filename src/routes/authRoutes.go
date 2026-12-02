package routes

import (
	"database/sql"

	"github.com/gofiber/fiber/v2"

	login "finance/src/controller/auth/login"
	register "finance/src/controller/auth/register"
	statusCtrl "finance/src/controller/auth/status"
	mw "finance/src/middleware"
)

func SetupAuthRoutes(app fiber.Router, db *sql.DB) {
	// Auth — ทุก role ใช้ route เดียวกัน (ค้นหาจาก email อัตโนมัติ)
	auth := app.Group("/auth")
	auth.Post("/register", register.Register)
	auth.Post("/request-otp", login.RequestOTP)
	auth.Post("/verify-otp", login.VerifyOTP)
	auth.Get("/status", mw.AuthGuard("user", "admin"), statusCtrl.CheckStatus)
}
