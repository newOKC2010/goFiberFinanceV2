package registerService

import (
	"strings"

	utils "finance/src/controller/auth/register/utils"
	authShared "finance/src/controller/auth/shared"
	conn "finance/src/database"
)

func CIDExists(cid string) (bool, error) {
	var exists bool
	err := conn.DB.QueryRow(
		`SELECT EXISTS(SELECT 1 FROM users WHERE cid=$1 AND deleted_at IS NULL)`, cid,
	).Scan(&exists)
	return exists, err
}

func EmailExists(email string) (bool, error) {
	var exists bool
	err := conn.DB.QueryRow(
		`SELECT EXISTS(SELECT 1 FROM users WHERE LOWER(email)=LOWER($1) AND deleted_at IS NULL)`, email,
	).Scan(&exists)
	return exists, err
}

func CreateUser(req utils.RegisterRequest) error {
	_, err := conn.DB.Exec(
		`INSERT INTO users (cid, hash_cid, pname, fname, lname, email) VALUES ($1,$2,$3,$4,$5,$6)`,
		req.CID,
		authShared.HashCID(req.CID),
		strings.TrimSpace(req.Pname),
		strings.TrimSpace(req.Fname),
		strings.TrimSpace(req.Lname),
		strings.ToLower(strings.TrimSpace(req.Email)),
	)
	return err
}
