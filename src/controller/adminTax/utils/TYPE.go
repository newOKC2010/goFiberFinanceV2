package adminTaxUtils

import selfUtils "finance/src/controller/usersSelf/utils"

// TaxRow - 1 คนในรายการ GET /admin/tax
type TaxRow struct {
	UserID         *int64                 `json:"user_id"` // null = ยังไม่ได้สมัครใช้งาน
	CID            string                 `json:"cid"`
	Pname          string                 `json:"pname"`
	Fname          string                 `json:"fname"`
	Lname          string                 `json:"lname"`
	Address        *selfUtils.AddressData `json:"address"`         // null = ยังไม่มีที่อยู่
	Months         []string               `json:"months"`          // เดือนที่มีข้อมูลจริง
	TotalReceived  string                 `json:"total_received"`  // รวมรับทั้งหมดทั้งปี
	SocialSecurity string                 `json:"social_security"` // ประกันสังคมทั้งปี
	CanApprove     bool                   `json:"can_approve"`     // สมัครและใช้งานอยู่ (ที่อยู่ไม่บังคับ)
	Approved       bool                   `json:"approved"`
	ApprovedAt     *string                `json:"approved_at"`
}

// ApproveRequest - body ของ POST/DELETE /admin/tax/approve
type ApproveRequest struct {
	Year    string  `json:"year"`
	UserIDs []int64 `json:"user_ids"`
}
