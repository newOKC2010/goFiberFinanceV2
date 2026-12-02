package loginService

import (
	"database/sql"
	"time"

	authShared "finance/src/controller/auth/shared"
	conn "finance/src/database"
	loadEnv "finance/src/loadenv"
)

type AccountInfo struct {
	ID           int64
	Email        string
	CID          *string
	FirstName    string
	LastName     string
	Role         string // 'user' | 'admin'
	IsActive     bool
	OtpCode      *string
	OtpExpiresAt *time.Time
}

func FindByCID(cid string) (*AccountInfo, error) {
	var a AccountInfo
	var role sql.NullString
	err := conn.DB.QueryRow(
		`SELECT id, cid, email, fname, lname, role, is_active, otp_code, otp_expires_at
		 FROM users WHERE cid=$1 AND deleted_at IS NULL`, cid,
	).Scan(&a.ID, &a.CID, &a.Email, &a.FirstName, &a.LastName, &role, &a.IsActive, &a.OtpCode, &a.OtpExpiresAt)
	if err != nil {
		return nil, err
	}
	a.Role = role.String // NULL → "" (login ได้แต่เข้าถึง route ไม่ได้จนกว่ามี role)
	return &a, nil
}

func SaveOTP(cid, otpCode string) error {
	sec := authShared.GetExpiresInSeconds(loadEnv.LoadOTPExpiresIn(), 300)
	expiresAt := time.Now().Add(time.Duration(sec) * time.Second)
	_, err := conn.DB.Exec(
		`UPDATE users SET otp_code=$1, otp_expires_at=$2, updated_at=NOW()
		 WHERE cid=$3 AND is_active=true`,
		otpCode, expiresAt, cid,
	)
	return err
}

func SaveToken(id int64, token string) error {
	sec := authShared.GetExpiresInSeconds(loadEnv.LoadJWT().ExpireIn, 3600)
	expiresAt := time.Now().Add(time.Duration(sec) * time.Second)
	_, err := conn.DB.Exec(
		`INSERT INTO tokens (users_id, token, expires_at)
		 VALUES ($1,$2,$3)
		 ON CONFLICT (users_id) DO UPDATE SET token=$2, expires_at=$3, login_last=NOW()`,
		id, token, expiresAt,
	)
	return err
}
