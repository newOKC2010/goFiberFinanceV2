package taxService

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"math"

	financeUtils "finance/src/controller/financeView/utils"
	utils "finance/src/controller/tax/utils"
	conn "finance/src/database"
)

var (
	ErrNoUser    = fmt.Errorf("ไม่พบข้อมูลผู้ใช้")
	ErrNoFinance = fmt.Errorf("ไม่พบข้อมูลเงินเดือนของคุณ")
	ErrNoYear    = fmt.Errorf("ยังไม่มีข้อมูลในปีที่เลือก")
)

// YearSummary - ผลรวมทั้งปี (ม.ค. ถึงเดือนสุดท้ายที่มีข้อมูล)
type YearSummary struct {
	Months         []string // เดือนที่มีข้อมูลจริง (ภาษาไทย)
	LastMonth      int
	TotalReceived  float64
	SocialSecurity float64
}

// GetPayee - ดึง cid + ชื่อ ของ user
func GetPayee(userID int64) (*utils.Payee, error) {
	var p utils.Payee
	err := conn.DB.QueryRow(`
		SELECT COALESCE(cid,''), COALESCE(pname,''), COALESCE(fname,''), COALESCE(lname,'')
		FROM users
		WHERE id=$1 AND users_status=true AND is_active=true AND deleted_at IS NULL`,
		userID,
	).Scan(&p.CID, &p.Pname, &p.Fname, &p.Lname)
	if err == sql.ErrNoRows || (err == nil && p.CID == "") {
		return nil, ErrNoUser
	}
	if err != nil {
		return nil, err
	}
	return &p, nil
}

// GetYearSummary - รวม "รวมรับทั้งหมด" และ "ประกันสังคม" ทุกเดือนของปีที่เลือก
func GetYearSummary(cid, year string) (*YearSummary, error) {
	var financeJSON string
	err := conn.DB.QueryRow(`SELECT finance_data FROM employee_finance WHERE cid=$1`, cid).Scan(&financeJSON)
	if err == sql.ErrNoRows {
		return nil, ErrNoFinance
	}
	if err != nil {
		return nil, err
	}

	var allData map[string]map[string]map[string]interface{}
	if err := json.Unmarshal([]byte(financeJSON), &allData); err != nil {
		return nil, err
	}

	return SumYear(allData[year])
}

// IsApproved - admin อนุมัติหนังสือรับรองของ user ในปีนั้นแล้วหรือยัง
func IsApproved(userID int64, year string) (bool, error) {
	var ok bool
	err := conn.DB.QueryRow(
		`SELECT EXISTS(SELECT 1 FROM tax_approvals WHERE users_id=$1 AND year=$2)`, userID, year,
	).Scan(&ok)
	return ok, err
}

// SumYear - รวมยอดจากข้อมูล 1 ปี (key = ชื่อเดือนภาษาไทย)
func SumYear(yearData map[string]map[string]interface{}) (*YearSummary, error) {
	var s YearSummary
	for m := 1; m <= 12; m++ {
		d, ok := yearData[financeUtils.GetMonthNameThai(m)]
		if !ok {
			continue
		}
		s.LastMonth = m
		s.Months = append(s.Months, financeUtils.GetMonthNameThai(m))
		s.TotalReceived += financeUtils.GetFloat64(d["รวมรับทั้งหมด"])
		s.SocialSecurity += financeUtils.GetFloat64(d["เงินสมทบประกันสังคมส่วนของลูกจ้าง"])
	}
	if s.LastMonth == 0 {
		return nil, ErrNoYear
	}

	s.TotalReceived = math.Round(s.TotalReceived*100) / 100
	s.SocialSecurity = math.Round(s.SocialSecurity*100) / 100
	return &s, nil
}

// FormatMoney - "615,720" หรือ "18,471.60" (มีเศษ → ทศนิยม 2 ตำแหน่ง)
func FormatMoney(v float64) string {
	whole := math.Floor(v)
	s := financeUtils.FormatMoney(whole)
	if frac := int(math.Round((v - whole) * 100)); frac > 0 {
		s += fmt.Sprintf(".%02d", frac)
	}
	return s
}
