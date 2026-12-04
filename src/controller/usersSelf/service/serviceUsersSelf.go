package usersSelfService

import (
	"database/sql"
	"fmt"

	conn "finance/src/database"
	utils "finance/src/controller/usersSelf/utils"
)

var (
	ErrNoUser        = fmt.Errorf("ไม่พบข้อมูลผู้ใช้")
	ErrAddressExists = fmt.Errorf("มีข้อมูลที่อยู่แล้ว กรุณาใช้การแก้ไข")
	ErrEmailTaken    = fmt.Errorf("อีเมลนี้ถูกใช้งานแล้ว")
)

// GetSelfInfo - ดึง email + ชื่อ จาก users
func GetSelfInfo(userID int64) (email, pname, fname, lname string, err error) {
	err = conn.DB.QueryRow(`
		SELECT email, COALESCE(pname,''), COALESCE(fname,''), COALESCE(lname,'')
		FROM users
		WHERE id=$1 AND users_status=true AND is_active=true AND deleted_at IS NULL`,
		userID,
	).Scan(&email, &pname, &fname, &lname)
	if err == sql.ErrNoRows {
		return "", "", "", "", ErrNoUser
	}
	return
}

// GetAddress - ดึงที่อยู่ (nil ถ้ายังไม่มี)
func GetAddress(userID int64) (*utils.AddressData, error) {
	var a utils.AddressData
	err := conn.DB.QueryRow(`
		SELECT COALESCE(house_no,''), COALESCE(moo,''), COALESCE(village,''), COALESCE(road,''),
		       COALESCE(tambon,''), COALESCE(amphoe,''), COALESCE(province,''), COALESCE(zipcode,'')
		FROM user_addresses WHERE users_id=$1`, userID,
	).Scan(&a.HouseNo, &a.Moo, &a.Village, &a.Road, &a.Tambon, &a.Amphoe, &a.Province, &a.Zipcode)
	if err == sql.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &a, nil
}

// CreateAddress - เพิ่มที่อยู่ใหม่เท่านั้น (มีแล้ว → ErrAddressExists, ป้องกันด้วย UNIQUE constraint)
func CreateAddress(userID int64, req *utils.AddressRequest) error {
	var id int
	err := conn.DB.QueryRow(`
		INSERT INTO user_addresses (users_id, house_no, moo, village, road, tambon, amphoe, province, zipcode)
		VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
		ON CONFLICT (users_id) DO NOTHING
		RETURNING id`,
		userID, req.HouseNo, req.Moo, req.Village, req.Road, req.Tambon, req.Amphoe, req.Province, req.Zipcode,
	).Scan(&id)
	if err == sql.ErrNoRows {
		return ErrAddressExists // conflict = มีที่อยู่แล้ว insert ไม่สำเร็จ
	}
	return err
}

// UpdateSelf - แก้ไข email (ถ้าส่งมา) + upsert ที่อยู่
func UpdateSelf(userID int64, req *utils.AddressRequest) error {
	// แก้ email ถ้าส่งมา (เช็คซ้ำกับคนอื่นก่อน)
	if req.Email != nil && *req.Email != "" {
		var taken bool
		if err := conn.DB.QueryRow(
			`SELECT EXISTS(SELECT 1 FROM users WHERE email=$1 AND id<>$2)`, *req.Email, userID,
		).Scan(&taken); err != nil {
			return err
		}
		if taken {
			return ErrEmailTaken
		}
		if _, err := conn.DB.Exec(
			`UPDATE users SET email=$1, updated_at=CURRENT_TIMESTAMP WHERE id=$2`, *req.Email, userID,
		); err != nil {
			return err
		}
	}

	// upsert ที่อยู่ — อัปเดตเฉพาะ field ที่ส่งมา (null = คงค่าเดิม)
	_, err := conn.DB.Exec(`
		INSERT INTO user_addresses (users_id, house_no, moo, village, road, tambon, amphoe, province, zipcode)
		VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
		ON CONFLICT (users_id) DO UPDATE SET
			house_no  = COALESCE(EXCLUDED.house_no,  user_addresses.house_no),
			moo       = COALESCE(EXCLUDED.moo,       user_addresses.moo),
			village   = COALESCE(EXCLUDED.village,   user_addresses.village),
			road      = COALESCE(EXCLUDED.road,      user_addresses.road),
			tambon    = COALESCE(EXCLUDED.tambon,    user_addresses.tambon),
			amphoe    = COALESCE(EXCLUDED.amphoe,    user_addresses.amphoe),
			province  = COALESCE(EXCLUDED.province,  user_addresses.province),
			zipcode   = COALESCE(EXCLUDED.zipcode,   user_addresses.zipcode),
			updated_at = CURRENT_TIMESTAMP`,
		userID, req.HouseNo, req.Moo, req.Village, req.Road, req.Tambon, req.Amphoe, req.Province, req.Zipcode,
	)
	return err
}
