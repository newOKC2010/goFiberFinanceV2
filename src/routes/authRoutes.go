package routes

import (
	"database/sql"
	"time"

	"github.com/gofiber/fiber/v2"

	login "finance/src/controller/auth/login"
	register "finance/src/controller/auth/register"
	statusCtrl "finance/src/controller/auth/status"
	mw "finance/src/middleware"
	rl "finance/src/middleware/rateLimit"
)

func SetupAuthRoutes(app fiber.Router, db *sql.DB) {
	auth := app.Group("/auth")

	// 5 req / 10 min per IP — ป้องกัน spam สมัครสมาชิก
	auth.Post("/register",
		rl.RateLimitByIP(5, 10*time.Minute),
		register.Register,
	)

	// 5 req / 5 min per IP + 3 req / 5 min per CID — ป้องกัน OTP flooding
	auth.Post("/request-otp",
		rl.RateLimitByIP(5, 5*time.Minute),
		rl.RateLimitByCID(3, 5*time.Minute),
		login.RequestOTP,
	)

	// 10 req / 5 min per IP — ป้องกัน brute-force OTP
	auth.Post("/verify-otp",
		rl.RateLimitByIP(10, 5*time.Minute),
		login.VerifyOTP,
	)

	// 60 req / 1 min per IP — เช็ค token บ่อยได้ แต่จำกัดไว้
	auth.Get("/status",
		rl.RateLimitByIP(60, time.Minute),
		mw.AuthGuard("user", "admin"),
		statusCtrl.CheckStatus,
	)
}
