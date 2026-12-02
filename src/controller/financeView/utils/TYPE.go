package financeViewUtils

// FinanceData - โครงสร้างข้อมูลการเงิน (ทุก field เป็น *string = null ได้หมด)
type FinanceData struct {
	Loan            *string `json:"loan"`              // เงินกู้
	ElectricBill    *string `json:"electric_bill"`     // ค่าไฟฟ้า
	OtherIncome     *string `json:"other_income"`      // เงินอื่นๆ
	Salary          *string `json:"salary"`            // เงินเดือน
	BankAccount     *string `json:"bank_account"`      // บัญชีธนาคาร (ไม่มี comma)
	DateTransfer    *string `json:"date_transfer"`     // วันที่โอนเงิน รูปแบบ "วัน-เดือน-ปี"
	NetReceived     *string `json:"net_received"`      // รวมรับสุทธิ
	NetReceivedRead *string `json:"net_received_read"` // รวมรับสุทธิ (อ่านภาษาไทย)
	OtherAllowance  *string `json:"other_allowance"`   // เงินกยศอื่นๆ
	TotalReceived   *string `json:"total_received"`    // รวมรับทั้งหมด
	TotalDeduction  *string `json:"total_deduction"`   // รวมหักทั้งหมด
	Backpay         *string `json:"backpay"`           // เงินเดือนตกเบิก
	WorkingDays     *string `json:"working_days"`      // จำนวนวันที่ทำงาน
	LifeInsurance   *string `json:"life_insurance"`    // ค่าฌาปนกิจประกันชีวิต
	SocialSecurity  *string `json:"social_security"`   // เงินสมทบประกันสังคมส่วนของลูกจ้าง
}

// FinanceResponse - โครงสร้างข้อมูล response
type FinanceResponse struct {
	Year      string      `json:"year"`
	Month     string      `json:"month"`
	Data      FinanceData `json:"data"`
	CreatedAt string      `json:"created_at"`
	UpdatedAt string      `json:"updated_at"`
}
