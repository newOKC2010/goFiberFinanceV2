package financeViewService

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"time"

	conn "finance/src/database"
)

var (
	ErrNoCIDRow = fmt.Errorf("ไม่พบข้อมูลเงินเดือนของคุณ")
	ErrNoPeriod = fmt.Errorf("ยังไม่มีข้อมูลในช่วงปีและเดือนที่เลือก")
)

type FinanceRow struct {
	RawData   map[string]interface{}
	CreatedAt string
	UpdatedAt string
}

// GetCIDByUserID - ดึง cid จาก users.id
func GetCIDByUserID(userID int64) (string, error) {
	var cid sql.NullString
	err := conn.DB.QueryRow(
		`SELECT cid FROM users WHERE id=$1 AND users_status=true AND is_active=true AND deleted_at IS NULL`,
		userID,
	).Scan(&cid)
	if err == sql.ErrNoRows {
		return "", fmt.Errorf("ไม่พบข้อมูลผู้ใช้")
	}
	if err != nil {
		return "", err
	}
	if !cid.Valid || cid.String == "" {
		return "", fmt.Errorf("ไม่พบข้อมูลผู้ใช้")
	}
	return cid.String, nil
}

// GetFinanceByYearMonth - ดึงข้อมูลตาม cid, ปี, เดือน(ไทย)
func GetFinanceByYearMonth(cid, year, thaiMonth string) (*FinanceRow, error) {
	var financeJSON, createdAt, updatedAt string

	err := conn.DB.QueryRow(`
		SELECT finance_data,
		       TO_CHAR(created_at, 'YYYY-MM-DD HH24:MI:SS'),
		       TO_CHAR(updated_at, 'YYYY-MM-DD HH24:MI:SS')
		FROM employee_finance WHERE cid=$1`, cid,
	).Scan(&financeJSON, &createdAt, &updatedAt)

	if err == sql.ErrNoRows {
		return nil, ErrNoCIDRow
	}
	if err != nil {
		return nil, err
	}

	var allData map[string]map[string]map[string]interface{}
	if err := json.Unmarshal([]byte(financeJSON), &allData); err != nil {
		return nil, err
	}

	yearData, ok := allData[year]
	if !ok {
		return nil, ErrNoPeriod
	}
	monthData, ok := yearData[thaiMonth]
	if !ok {
		return nil, ErrNoPeriod
	}

	return &FinanceRow{RawData: monthData, CreatedAt: createdAt, UpdatedAt: updatedAt}, nil
}

// ValidateMonth - เช็ค year, month และคืน thaiMonth
func ValidateMonth(year, month string) (thaiMonth string, err error) {
	if year == "" {
		return "", fmt.Errorf("กรุณาระบุปี")
	}
	if month == "" {
		return "", fmt.Errorf("กรุณาระบุเดือน")
	}
	var t time.Time
	_, err = fmt.Sscanf(year, "%d", new(int))
	if err != nil {
		return "", fmt.Errorf("รูปแบบปีไม่ถูกต้อง")
	}
	_ = t

	monthNames := map[string]string{
		"1": "มกราคม", "2": "กุมภาพันธ์", "3": "มีนาคม", "4": "เมษายน",
		"5": "พฤษภาคม", "6": "มิถุนายน", "7": "กรกฎาคม", "8": "สิงหาคม",
		"9": "กันยายน", "10": "ตุลาคม", "11": "พฤศจิกายน", "12": "ธันวาคม",
	}
	thai, ok := monthNames[month]
	if !ok {
		return "", fmt.Errorf("เดือนต้องอยู่ระหว่าง 1-12")
	}
	return thai, nil
}
