package financeViewUtils

import "strconv"

var monthNames = map[int]string{
	1: "มกราคม", 2: "กุมภาพันธ์", 3: "มีนาคม", 4: "เมษายน",
	5: "พฤษภาคม", 6: "มิถุนายน", 7: "กรกฎาคม", 8: "สิงหาคม",
	9: "กันยายน", 10: "ตุลาคม", 11: "พฤศจิกายน", 12: "ธันวาคม",
}

// GetMonthNameThai - เลข 1-12 → ชื่อเดือนภาษาไทย (คืน "" ถ้าไม่ถูกต้อง)
func GetMonthNameThai(monthNum int) string {
	return monthNames[monthNum]
}

// MonthNumberToThai - string "1"-"12" → ชื่อเดือนภาษาไทย
func MonthNumberToThai(monthStr string) (string, error) {
	n, err := strconv.Atoi(monthStr)
	if err != nil {
		return "", err
	}
	return GetMonthNameThai(n), nil
}
