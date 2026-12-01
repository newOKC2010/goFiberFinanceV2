package alertShared

import (
	"fmt"
	"strconv"
)

// GetExpiresInSeconds แปลงค่า env เช่น "2m", "30s", "1h" เป็นวินาที
func GetExpiresInSeconds(env string, fallback int) int {
	if len(env) < 2 {
		return fallback
	}
	n, err := strconv.Atoi(env[:len(env)-1])
	if err != nil {
		return fallback
	}
	switch env[len(env)-1] {
	case 's':
		return n
	case 'm':
		return n * 60
	case 'h':
		return n * 3600
	}
	return fallback
}

// FormatExpiryText แปลงวินาทีเป็นข้อความภาษาไทย
func FormatExpiryText(sec int) string {
	if sec%3600 == 0 {
		return fmt.Sprintf("%d ชั่วโมง", sec/3600)
	}
	if sec%60 == 0 {
		return fmt.Sprintf("%d นาที", sec/60)
	}
	return fmt.Sprintf("%d วินาที", sec)
}
