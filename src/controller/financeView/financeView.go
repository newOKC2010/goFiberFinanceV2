package financeView

import (
	authShared "finance/src/controller/auth/shared"
	service "finance/src/controller/financeView/service"
	utils "finance/src/controller/financeView/utils"

	"github.com/gofiber/fiber/v2"
)

func GetFinanceView(c *fiber.Ctx) error {
	year := c.Query("year")
	month := c.Query("month")

	// validate + แปลงเดือนเป็นภาษาไทย
	thaiMonth, err := service.ValidateMonth(year, month)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"success": false, "message": err.Error()})
	}

	claims := c.Locals("claims").(*authShared.Claims)

	cid, err := service.GetCIDByUserID(claims.ID)
	if err != nil {
		return c.Status(404).JSON(fiber.Map{"success": false, "message": err.Error()})
	}

	row, err := service.GetFinanceByYearMonth(cid, year, thaiMonth)
	if err == service.ErrNoCIDRow || err == service.ErrNoPeriod {
		return c.Status(404).JSON(fiber.Map{"success": false, "message": err.Error()})
	}
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"success": false, "message": "ระบบขัดข้อง"})
	}

	d := row.RawData
	data := utils.FinanceData{
		Loan:            utils.FormatMoneyPointer(d["เงินกู้"]),
		ElectricBill:    utils.FormatMoneyPointer(d["ค่าไฟฟ้า"]),
		OtherIncome:     utils.FormatMoneyPointer(d["เงินอื่นๆ"]),
		Salary:          utils.FormatMoneyPointer(d["เงินเดือน"]),
		NetReceived:     utils.FormatMoneyPointer(d["รวมรับสุทธิ"]),
		NetReceivedRead: utils.ConvertNumberToThaiPointer(d["รวมรับสุทธิ"]),
		OtherAllowance:  utils.FormatMoneyPointer(d["เงินกยศอื่นๆ"]),
		TotalReceived:   utils.FormatMoneyPointer(d["รวมรับทั้งหมด"]),
		TotalDeduction:  utils.FormatMoneyPointer(d["รวมหักทั้งหมด"]),
		Backpay:         utils.FormatMoneyPointer(d["เงินเดือนตกเบิก"]),
		LifeInsurance:   utils.FormatMoneyPointer(d["ค่าฌาปนกิจประกันชีวิต"]),
		SocialSecurity:  utils.FormatMoneyPointer(d["เงินสมทบประกันสังคมส่วนของลูกจ้าง"]),
		BankAccount:     utils.FormatBankAccountPointer(d["บัญชีธนาคาร"]),
		DateTransfer:    utils.ParseDateTransferPointer(d["วันที่โอนเงิน"]),
		WorkingDays:     utils.FormatWorkingDaysPointer(d["จำนวนวันที่ทำงาน"]),
	}

	return c.JSON(fiber.Map{
		"success": true,
		"message": "ดึงข้อมูลสำเร็จ",
		"data": utils.FinanceResponse{
			Year:      year,
			Month:     thaiMonth,
			Data:      data,
			CreatedAt: row.CreatedAt,
			UpdatedAt: row.UpdatedAt,
		},
	})
}
