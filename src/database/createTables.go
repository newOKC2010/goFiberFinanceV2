package database

import (
	"database/sql"
	"log"
)

func CreateTables(db *sql.DB) error {
	schema := `
	CREATE TABLE IF NOT EXISTS users (
		id SERIAL PRIMARY KEY,
		email VARCHAR(100) NOT NULL UNIQUE,
		pname VARCHAR(20),
		fname VARCHAR(100) NOT NULL,
		lname VARCHAR(100) NOT NULL,
		otp_code VARCHAR(6),
		otp_expires_at TIMESTAMP,
		cid VARCHAR(50),
		role VARCHAR(50) DEFAULT 'user',
		hash_cid VARCHAR(255),
		users_status BOOLEAN DEFAULT TRUE,
		is_active BOOLEAN DEFAULT TRUE,
		deleted_at TIMESTAMP NULL,
		created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
		updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
	);

	CREATE TABLE IF NOT EXISTS tokens (
		id SERIAL PRIMARY KEY,
		users_id INTEGER NOT NULL UNIQUE,
		token TEXT NOT NULL,
		expires_at TIMESTAMP NOT NULL,
		login_last TIMESTAMP DEFAULT CURRENT_TIMESTAMP
	);

	CREATE TABLE IF NOT EXISTS user_addresses (
		id SERIAL PRIMARY KEY,
		users_id INTEGER NOT NULL UNIQUE,
		house_no VARCHAR(20),
		moo VARCHAR(10),
		village VARCHAR(100),
		road VARCHAR(100),
		tambon VARCHAR(100),
		amphoe VARCHAR(100),
		province VARCHAR(100),
		zipcode VARCHAR(10),
		created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
		updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
	);

	CREATE TABLE IF NOT EXISTS tax_approvals (
		id SERIAL PRIMARY KEY,
		users_id INTEGER NOT NULL,
		year VARCHAR(4) NOT NULL,
		approved_by INTEGER NOT NULL,
		approved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
		UNIQUE (users_id, year)
	);
	`

	_, err := db.Exec(schema)
	if err != nil {
		log.Printf("Error creating tables: %v", err)
		return err
	}

	return nil
}
