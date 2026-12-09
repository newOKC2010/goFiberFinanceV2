package adminTaxService

import (
	"database/sql"
	"encoding/json"

	utils "finance/src/controller/adminTax/utils"
	financeViewService "finance/src/controller/financeView/service"
	taxService "finance/src/controller/tax/service"
	selfUtils "finance/src/controller/usersSelf/utils"
	conn "finance/src/database"

	"github.com/lib/pq"
)

// เงื่อนไข user ที่ใช้งานได้
const activeUser = `u.users_status=true AND u.is_active=true AND u.deleted_at IS NULL`

// ListByYear - ทุกคนใน employee_finance ที่มีข้อมูลปีที่เลือก พร้อมยอดรวมทั้งปีและสถานะอนุมัติ
func ListByYear(year string) ([]utils.TaxRow, error) {
	rows, err := conn.DB.Query(`
		SELECT f.cid, f.finance_data->$1, u.id,
		       COALESCE(u.pname,''), COALESCE(u.fname,''), COALESCE(u.lname,''),
		       a.users_id IS NOT NULL,
		       COALESCE(a.house_no,''), COALESCE(a.moo,''), COALESCE(a.village,''), COALESCE(a.road,''),
		       COALESCE(a.tambon,''), COALESCE(a.amphoe,''), COALESCE(a.province,''), COALESCE(a.zipcode,''),
		       u.id IS NOT NULL,
		       to_char(t.approved_at, 'YYYY-MM-DD HH24:MI:SS')
		FROM employee_finance f
		LEFT JOIN users u ON u.cid=f.cid AND `+activeUser+`
		LEFT JOIN user_addresses a ON a.users_id=u.id
		LEFT JOIN tax_approvals t ON t.users_id=u.id AND t.year=$1
		WHERE jsonb_exists(f.finance_data, $1)
		  AND f.cid NOT IN (SELECT cid FROM users WHERE role='admin')
		ORDER BY u.id IS NULL, u.id, f.cid`, year)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	list := []utils.TaxRow{}
	for rows.Next() {
		var (
			r          utils.TaxRow
			yearJSON   []byte
			userID     sql.NullInt64
			hasAddr    bool
			addr       selfUtils.AddressData
			approvedAt sql.NullString
		)
		if err := rows.Scan(&r.CID, &yearJSON, &userID, &r.Pname, &r.Fname, &r.Lname, &hasAddr,
			&addr.HouseNo, &addr.Moo, &addr.Village, &addr.Road,
			&addr.Tambon, &addr.Amphoe, &addr.Province, &addr.Zipcode,
			&r.CanApprove, &approvedAt); err != nil {
			return nil, err
		}

		var yearData map[string]map[string]interface{}
		if err := json.Unmarshal(yearJSON, &yearData); err != nil {
			return nil, err
		}
		sum, err := taxService.SumYear(yearData)
		if err != nil {
			continue // ปีนั้นไม่มีเดือนที่ใช้ได้
		}

		if userID.Valid {
			r.UserID = &userID.Int64
		}
		if hasAddr {
			r.Address = &addr
		}
		if approvedAt.Valid {
			r.Approved, r.ApprovedAt = true, &approvedAt.String
		}
		r.Months = sum.Months
		r.TotalReceived = taxService.FormatMoney(sum.TotalReceived)
		r.SocialSecurity = taxService.FormatMoney(sum.SocialSecurity)
		list = append(list, r)
	}
	return list, rows.Err()
}

// Approve - อนุมัติเฉพาะคนที่ใช้งานได้ + มีข้อมูลปีนั้น (ที่อยู่ไม่บังคับ
// เพราะ user ไม่มีที่อยู่จะติด error ตอนจะดู/พิมพ์อยู่แล้ว)
// คืน id ที่อนุมัติไม่ได้ (skipped) — คนที่อนุมัติอยู่แล้วไม่นับเป็น skipped
func Approve(year string, userIDs []int64, adminID int64) ([]int64, error) {
	if _, err := conn.DB.Exec(`
		INSERT INTO tax_approvals (users_id, year, approved_by)
		SELECT u.id, $1::text, $2
		FROM users u
		JOIN employee_finance f ON f.cid=u.cid
		WHERE u.id = ANY($3) AND u.role<>'admin' AND `+activeUser+`
		  AND jsonb_exists(f.finance_data, $1::text)
		ON CONFLICT (users_id, year) DO NOTHING`,
		year, adminID, pq.Array(userIDs)); err != nil {
		return nil, err
	}

	rows, err := conn.DB.Query(`
		SELECT DISTINCT r.uid FROM unnest($2::int[]) AS r(uid)
		WHERE NOT EXISTS (SELECT 1 FROM tax_approvals t WHERE t.users_id=r.uid AND t.year=$1)
		ORDER BY r.uid`,
		year, pq.Array(userIDs))
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	skipped := []int64{}
	for rows.Next() {
		var id int64
		if err := rows.Scan(&id); err != nil {
			return nil, err
		}
		skipped = append(skipped, id)
	}
	return skipped, rows.Err()
}

// MonthDetail - ข้อมูลเงินเดือน 1 เดือนของ cid (ไม่ให้ดูของ role admin)
func MonthDetail(cid, year, thaiMonth string) (*financeViewService.FinanceRow, error) {
	var isAdmin bool
	if err := conn.DB.QueryRow(
		`SELECT EXISTS(SELECT 1 FROM users WHERE cid=$1 AND role='admin')`, cid).Scan(&isAdmin); err != nil {
		return nil, err
	}
	if isAdmin {
		return nil, financeViewService.ErrNoCIDRow
	}
	return financeViewService.GetFinanceByYearMonth(cid, year, thaiMonth)
}

// Revoke - ยกเลิกอนุมัติ คืนจำนวนที่ยกเลิกได้
func Revoke(year string, userIDs []int64) (int64, error) {
	res, err := conn.DB.Exec(
		`DELETE FROM tax_approvals WHERE year=$1 AND users_id = ANY($2)`, year, pq.Array(userIDs))
	if err != nil {
		return 0, err
	}
	return res.RowsAffected()
}
