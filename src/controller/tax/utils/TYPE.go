package taxUtils

import selfUtils "finance/src/controller/usersSelf/utils"

// Payer - ผู้มีหน้าที่หักภาษี ณ ที่จ่าย (รพ. จาก env)
type Payer struct {
	Name    string `json:"name"`
	Address string `json:"address"`
	TaxID   string `json:"tax_id"`
}

// Payee - ผู้ถูกหักภาษี ณ ที่จ่าย (user ที่ login)
type Payee struct {
	CID     string                 `json:"cid"`
	Pname   string                 `json:"pname"`
	Fname   string                 `json:"fname"`
	Lname   string                 `json:"lname"`
	Address *selfUtils.AddressData `json:"address"`
}

// TaxCertificate - GET /tax/certificate
type TaxCertificate struct {
	DocNo             int64  `json:"doc_no"` // เลขที่ + ลำดับที่ = users.id
	Year              string `json:"year"`
	MonthFrom         string   `json:"month_from"`
	MonthTo           string   `json:"month_to"`
	Period            string   `json:"period"`       // "ข้อมูลตั้งแต่เดือน มกราคม ถึง ธันวาคม"
	Months            []string `json:"months"`       // เดือนที่มีข้อมูลจริง
	IsFullYear        bool     `json:"is_full_year"` // ครบถึง ธ.ค. หรือไม่
	Payer             Payer  `json:"payer"`
	Payee             Payee  `json:"payee"`
	TotalReceived     string `json:"total_received"`      // รวมรับทั้งหมดทั้งปี
	TotalReceivedRead string `json:"total_received_read"` // คำอ่านภาษาไทย
	SocialSecurity    string `json:"social_security"`     // ประกันสังคมทั้งปี
}
