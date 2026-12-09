package financeViewUtils

import (
	"fmt"
	"math"
	"strconv"
	"strings"
	"time"
)

// GetFloat64 - แปลง interface{} เป็น float64
func GetFloat64(value interface{}) float64 {
	switch v := value.(type) {
	case float64:
		return v
	case int:
		return float64(v)
	}
	return 0
}

// FormatMoney - ตัวเลข → string มี comma เช่น "9,570"
func FormatMoney(value float64) string {
	str := strconv.FormatFloat(value, 'f', -1, 64)
	if strings.Contains(str, ".") {
		str = strings.TrimRight(str, "0")
		str = strings.TrimRight(str, ".")
	}
	parts := strings.Split(str, ".")
	intPart := parts[0]
	dec := ""
	if len(parts) > 1 {
		dec = "." + parts[1]
	}
	n := len(intPart)
	if n <= 3 {
		return str
	}
	var b strings.Builder
	for i, c := range intPart {
		if i > 0 && (n-i)%3 == 0 {
			b.WriteString(",")
		}
		b.WriteRune(c)
	}
	b.WriteString(dec)
	return b.String()
}

// FormatMoneyPointer - แปลง interface{} → *string รูปแบบเงิน
func FormatMoneyPointer(value interface{}) *string {
	if value == nil {
		return nil
	}
	if f := GetFloat64(value); f > 0 {
		s := FormatMoney(math.Round(f*100) / 100) // กันเศษ float ยาวจาก import เช่น 671.6100000000006
		return &s
	}
	return nil
}

// FormatBankAccountPointer - เลขบัญชีไม่มี comma
func FormatBankAccountPointer(value interface{}) *string {
	if value == nil {
		return nil
	}
	if f := GetFloat64(value); f > 0 {
		s := fmt.Sprintf("%.0f", f)
		return &s
	}
	return nil
}

// FormatWorkingDaysPointer - จำนวนวันทำงาน
func FormatWorkingDaysPointer(value interface{}) *string {
	if value == nil {
		return nil
	}
	if f := GetFloat64(value); f > 0 {
		var s string
		if f == float64(int64(f)) {
			s = fmt.Sprintf("%.0f", f)
		} else {
			s = fmt.Sprintf("%.1f", f)
		}
		return &s
	}
	return nil
}

// ParseDateTransferPointer - แปลง ISO date → "30-ตุลาคม-2566"
func ParseDateTransferPointer(value interface{}) *string {
	if value == nil {
		return nil
	}
	dateStr, ok := value.(string)
	if !ok {
		return nil
	}
	dateStr = strings.Replace(dateStr, "Z", "+00:00", 1)
	t, err := time.Parse("2006-01-02T15:04:05.000-07:00", dateStr)
	if err != nil {
		return nil
	}
	t = t.Add(7 * time.Hour)
	s := fmt.Sprintf("%d-%s-%d", t.Day(), GetMonthNameThai(int(t.Month())), t.Year())
	return &s
}
