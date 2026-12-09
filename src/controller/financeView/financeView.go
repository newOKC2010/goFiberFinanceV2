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

	data := utils.BuildFinanceData(row.RawData)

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
