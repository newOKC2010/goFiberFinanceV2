package main

import (
	"log"

	cors "finance/src/controller/cors"
	conn "finance/src/database"
	loadenv "finance/src/loadenv"

	"github.com/gofiber/fiber/v2"
)

func main() {
	port := loadenv.LoadPort()
	if port == "" {
		log.Fatal("PORT is not set")
	}

	conn.ConnectDB()

	app := fiber.New()
	cors.CorsConfig(app)

	// routes.SetupAuthDMRoutes(app, conn.DB)
	// routes.SetupRecordDMRoutes(app)
	// routes.SetupDashboardDMRoutes(app)

	log.Printf("Server started on port: %s", port)

	if err := app.Listen(":" + port); err != nil {
		log.Fatal(err)
	}
}
