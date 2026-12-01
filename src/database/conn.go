package database

import (
	"database/sql"
	"log"

	loadEnv "finance/src/loadenv"

	_ "github.com/lib/pq"
)

var DB *sql.DB

func ConnectDB() *sql.DB {
	if DB != nil {
		return DB
	}

	if err := loadEnv.Validate(); err != nil {
		log.Fatal(err)
	}

	dbURL := loadEnv.LoadDBUrl()
	if dbURL == "" {
		log.Fatal("DB_URL is not set")
	}

	var err error
	DB, err = sql.Open("postgres", dbURL)
	if err != nil {
		log.Fatalf("connect database failed: %v", err)
	}

	if err = DB.Ping(); err != nil {
		log.Fatalf("connect database failed (ping): %v", err)
	}

	log.Println("connect database success")

	if loadEnv.LoadCreateModel() {
		log.Println("Creating tables...")
		if err := CreateTables(DB); err != nil {
			log.Fatalf("Failed to create tables: %v", err)
		}
		log.Println("Tables created successfully")
	} else {
		log.Println("Model creation skipped (CREATE_MODEL=false)")
	}

	return DB
}
