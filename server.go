package main

import (
	"log"

	cors "finance/src/controller/cors"
	conn "finance/src/database"
	loadenv "finance/src/loadenv"
	"finance/src/routes"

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

	routes.SetupAuthRoutes(app, conn.DB)
	routes.SetupFinanceRoutes(app)
	routes.SetupUsersRoutes(app)
	routes.SetupTaxRoutes(app)
	routes.SetupAdminRoutes(app)

	log.Printf("Server started on port: %s", port)

	if err := app.Listen(":" + port); err != nil {
		log.Fatal(err)
	}
}
