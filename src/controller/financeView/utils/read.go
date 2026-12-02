package financeViewUtils

import "fmt"

// ConvertNumberToThaiText - ตัวเลข → คำอ่านภาษาไทย เช่น "เก้าพันเก้าสิบเอ็ดบาทถ้วน"
func ConvertNumberToThaiText(value float64) string {
	if value == 0 {
		return "ศูนย์บาทถ้วน"
	}
	intPart := int64(value)
	decPart := int64((value-float64(intPart))*100 + 0.5)

	result := convertIntThai(intPart) + "บาท"
	if decPart > 0 {
		result += convertDecThai(decPart) + "สตางค์"
	} else {
		result += "ถ้วน"
	}
	return result
}

func convertIntThai(num int64) string {
	if num == 0 {
		return "ศูนย์"
	}
	units := []string{"", "สิบ", "ร้อย", "พัน", "หมื่น", "แสน", "ล้าน"}
	digits := []string{"ศูนย์", "หนึ่ง", "สอง", "สาม", "สี่", "ห้า", "หก", "เจ็ด", "แปด", "เก้า"}

	str := fmt.Sprintf("%d", num)
	n := len(str)
	result := ""
	for i, ch := range str {
		d := int(ch - '0')
		pos := n - i - 1
		if d == 0 {
			continue
		}
		if pos == 1 && d == 1 {
			result += "สิบ"
			continue
		}
		if pos == 1 && d == 2 {
			result += "ยี่สิบ"
			continue
		}
		if pos == 0 && d == 1 && n > 1 {
			result += "เอ็ด"
			continue
		}
		result += digits[d]
		if pos > 0 && pos < len(units) {
			result += units[pos]
		}
	}
	return result
}

func convertDecThai(dec int64) string {
	digits := []string{"ศูนย์", "หนึ่ง", "สอง", "สาม", "สี่", "ห้า", "หก", "เจ็ด", "แปด", "เก้า"}
	if dec < 10 {
		return digits[dec]
	}
	tens, units := dec/10, dec%10
	var result string
	switch tens {
	case 1:
		result = "สิบ"
	case 2:
		result = "ยี่สิบ"
	default:
		result = digits[tens] + "สิบ"
	}
	if units == 1 {
		result += "เอ็ด"
	} else if units > 0 {
		result += digits[units]
	}
	return result
}

// ConvertNumberToThaiPointer - คืน *string "(เก้าพันเก้าสิบเอ็ดบาทถ้วน)"
func ConvertNumberToThaiPointer(value interface{}) *string {
	if value == nil {
		return nil
	}
	if f := GetFloat64(value); f > 0 {
		s := "(" + ConvertNumberToThaiText(f) + ")"
		return &s
	}
	return nil
}
