package financeViewUtils

// BuildFinanceData - map JSON key ไทยของเดือน → FinanceData (ใช้ร่วมกัน financeView + adminTax)
func BuildFinanceData(d map[string]interface{}) FinanceData {
	return FinanceData{
		Loan:            FormatMoneyPointer(d["เงินกู้"]),
		ElectricBill:    FormatMoneyPointer(d["ค่าไฟฟ้า"]),
		OtherIncome:     FormatMoneyPointer(d["เงินอื่นๆ"]),
		Salary:          FormatMoneyPointer(d["เงินเดือน"]),
		NetReceived:     FormatMoneyPointer(d["รวมรับสุทธิ"]),
		NetReceivedRead: ConvertNumberToThaiPointer(d["รวมรับสุทธิ"]),
		OtherAllowance:  FormatMoneyPointer(d["เงินกยศอื่นๆ"]),
		TotalReceived:   FormatMoneyPointer(d["รวมรับทั้งหมด"]),
		TotalDeduction:  FormatMoneyPointer(d["รวมหักทั้งหมด"]),
		Backpay:         FormatMoneyPointer(d["เงินเดือนตกเบิก"]),
		LifeInsurance:   FormatMoneyPointer(d["ค่าฌาปนกิจประกันชีวิต"]),
		SocialSecurity:  FormatMoneyPointer(d["เงินสมทบประกันสังคมส่วนของลูกจ้าง"]),
		BankAccount:     FormatBankAccountPointer(d["บัญชีธนาคาร"]),
		DateTransfer:    ParseDateTransferPointer(d["วันที่โอนเงิน"]),
		WorkingDays:     FormatWorkingDaysPointer(d["จำนวนวันที่ทำงาน"]),
	}
}
