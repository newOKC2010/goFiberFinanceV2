package tax

import (
	"regexp"

	authShared "finance/src/controller/auth/shared"
	financeUtils "finance/src/controller/financeView/utils"
	service "finance/src/controller/tax/service"
	utils "finance/src/controller/tax/utils"
	selfService "finance/src/controller/usersSelf/service"
	selfUtils "finance/src/controller/usersSelf/utils"
	loadenv "finance/src/loadenv"

	"github.com/gofiber/fiber/v2"
)

var reYear = regexp.MustCompile(`^[0-9]{4}$`)

// addressComplete - field บังคับของที่อยู่ต้องครบ (village/road ไม่บังคับ)
func addressComplete(a *selfUtils.AddressData) bool {
	return a != nil && a.HouseNo != "" && a.Moo != "" && a.Tambon != "" &&
		a.Amphoe != "" && a.Province != "" && a.Zipcode != ""
}

// GetCertificate - GET /tax/certificate?year=2568
func GetCertificate(c *fiber.Ctx) error {
	year := c.Query("year")
	if !reYear.MatchString(year) {
		return c.Status(400).JSON(fiber.Map{"success": false, "message": "กรุณาระบุปี พ.ศ. 4 หลัก"})
	}

	userID := c.Locals("claims").(*authShared.Claims).ID

	approved, err := service.IsApproved(userID, year)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"success": false, "message": "ระบบขัดข้อง"})
	}
	if !approved {
		return c.Status(403).JSON(fiber.Map{"success": false, "message": "หนังสือรับรองปีนี้ยังไม่ได้รับการอนุมัติจากเจ้าหน้าที่"})
	}

	payee, err := service.GetPayee(userID)
	if err == service.ErrNoUser {
		return c.Status(404).JSON(fiber.Map{"success": false, "message": err.Error()})
	}
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"success": false, "message": "ระบบขัดข้อง"})
	}

	addr, err := selfService.GetAddress(userID)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"success": false, "message": "ระบบขัดข้อง"})
	}
	if !addressComplete(addr) {
		return c.Status(400).JSON(fiber.Map{"success": false, "message": "ต้องระบุที่อยู่ให้ครบถ้วนก่อน"})
	}
	payee.Address = addr

	sum, err := service.GetYearSummary(payee.CID, year)
	if err == service.ErrNoFinance || err == service.ErrNoYear {
		return c.Status(404).JSON(fiber.Map{"success": false, "message": err.Error()})
	}
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"success": false, "message": "ระบบขัดข้อง"})
	}

	monthFrom, monthTo := financeUtils.GetMonthNameThai(1), financeUtils.GetMonthNameThai(sum.LastMonth)
	hospital := loadenv.LoadHospital()

	return c.JSON(fiber.Map{
		"success": true,
		"message": "ดึงข้อมูลสำเร็จ",
		"data": utils.TaxCertificate{
			DocNo:             userID,
			Year:              year,
			MonthFrom:         monthFrom,
			MonthTo:           monthTo,
			Period:            "ข้อมูลตั้งแต่เดือน " + monthFrom + " ถึง " + monthTo,
			Months:            sum.Months,
			IsFullYear:        sum.LastMonth == 12,
			Payer:             utils.Payer{Name: hospital.Name, Address: hospital.Address, TaxID: hospital.TaxID},
			Payee:             *payee,
			TotalReceived:     service.FormatMoney(sum.TotalReceived),
			TotalReceivedRead: financeUtils.ConvertNumberToThaiText(sum.TotalReceived),
			SocialSecurity:    service.FormatMoney(sum.SocialSecurity),
		},
	})
}
