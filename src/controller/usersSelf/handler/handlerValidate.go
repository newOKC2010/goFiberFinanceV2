package usersSelfHandler

import (
	"fmt"
	"net/mail"
	"regexp"

	utils "finance/src/controller/usersSelf/utils"
)

var (
	reHouseNo = regexp.MustCompile(`^[0-9]{1,10}([/-][0-9]{1,5})?$`) // 45, 45/1, 45-47
	reMoo     = regexp.MustCompile(`^[0-9]{1,3}$`)                   // 4
	reThai    = regexp.MustCompile(`^[\p{Thai}\s]+$`)                // ภาษาไทยเท่านั้น
	reText    = regexp.MustCompile(`^[\p{Thai}A-Za-z0-9\s]+$`)       // ไทย/อังกฤษ/ตัวเลข/เว้นวรรค
	reZipcode = regexp.MustCompile(`^[0-9]{5}$`)                     // 73130
)

// Validate - village/road ไม่บังคับ ที่เหลือบังคับ (เฉพาะ requireAll) + เช็ค format ทีละ field
func Validate(req *utils.AddressRequest, requireAll bool) error {
	if req.Email != nil && *req.Email != "" {
		if _, err := mail.ParseAddress(*req.Email); err != nil {
			return fmt.Errorf("รูปแบบอีเมลไม่ถูกต้อง")
		}
	}

	rules := []struct {
		name     string
		val      *string
		re       *regexp.Regexp
		msg      string
		optional bool
	}{
		{"บ้านเลขที่", req.HouseNo, reHouseNo, "เลขที่ต้องเป็นตัวเลข เช่น 45 หรือ 45/1", false},
		{"หมู่", req.Moo, reMoo, "หมู่ต้องเป็นตัวเลข 1-3 หลัก", false},
		{"หมู่บ้าน", req.Village, reText, "หมู่บ้านมีอักขระที่ไม่อนุญาต", true},
		{"ถนน", req.Road, reText, "ถนนมีอักขระที่ไม่อนุญาต", true},
		{"ตำบล", req.Tambon, reThai, "ตำบลต้องเป็นภาษาไทย", false},
		{"อำเภอ", req.Amphoe, reThai, "อำเภอต้องเป็นภาษาไทย", false},
		{"จังหวัด", req.Province, reThai, "จังหวัดต้องเป็นภาษาไทย", false},
		{"รหัสไปรษณีย์", req.Zipcode, reZipcode, "รหัสไปรษณีย์ต้องเป็นตัวเลข 5 หลัก", false},
	}

	for _, r := range rules {
		if r.val == nil || *r.val == "" {
			if requireAll && !r.optional {
				return fmt.Errorf("กรุณากรอก%s", r.name)
			}
			continue
		}
		if !r.re.MatchString(*r.val) {
			return fmt.Errorf("%s", r.msg)
		}
	}
	return nil
}
