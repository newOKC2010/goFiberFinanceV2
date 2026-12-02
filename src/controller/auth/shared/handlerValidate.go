package authShared

import (
	"crypto/sha256"
	"fmt"
	"regexp"
)

var cidRegex = regexp.MustCompile(`^[0-9]{13}$`)

func ValidateCID(cid string) string {
	if !cidRegex.MatchString(cid) {
		return "เลขบัตรประชาชนต้องเป็นตัวเลข 13 หลัก"
	}
	return ""
}

func HashCID(cid string) string {
	hash := sha256.Sum256([]byte(cid))
	return fmt.Sprintf("%x", hash)
}
