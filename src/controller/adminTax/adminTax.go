package adminTax

import (
	"errors"
	"regexp"

	service "finance/src/controller/adminTax/service"
	utils "finance/src/controller/adminTax/utils"
	authShared "finance/src/controller/auth/shared"
	financeViewService "finance/src/controller/financeView/service"
	financeViewUtils "finance/src/controller/financeView/utils"

	"github.com/gofiber/fiber/v2"
)

const maxUserIDs = 500

var (
	reYear     = regexp.MustCompile(`^[0-9]{4}$`)
	reCID      = regexp.MustCompile(`^[0-9]{1,20}$`)
	errHandled = errors.New("handled") // response ส่งไปแล้ว caller ไม่ต้องทำอะไรเพิ่ม
)

func badRequest(c *fiber.Ctx, msg string) error {
	c.Status(400).JSON(fiber.Map{"success": false, "message": msg}) //nolint
	return errHandled
}

func serverError(c *fiber.Ctx) error {
	return c.Status(500).JSON(fiber.Map{"success": false, "message": "ระบบขัดข้อง"})
}

func parseBody(c *fiber.Ctx) (*utils.ApproveRequest, error) {
	var req utils.ApproveRequest
	if err := c.BodyParser(&req); err != nil {
		return nil, badRequest(c, "ข้อมูลไม่ถูกต้อง")
	}
	if !reYear.MatchString(req.Year) {
		return nil, badRequest(c, "กรุณาระบุปี พ.ศ. 4 หลัก")
	}
	if len(req.UserIDs) == 0 || len(req.UserIDs) > maxUserIDs {
		return nil, badRequest(c, "กรุณาระบุ user_ids 1-500 รายการ")
	}
	return &req, nil
}

// GetList - GET /admin/tax?year=2568
func GetList(c *fiber.Ctx) error {
	year := c.Query("year")
	if !reYear.MatchString(year) {
		return c.Status(400).JSON(fiber.Map{"success": false, "message": "กรุณาระบุปี พ.ศ. 4 หลัก"})
	}

	list, err := service.ListByYear(year)
	if err != nil {
		return serverError(c)
	}
	return c.JSON(fiber.Map{
		"success": true,
		"message": "ดึงข้อมูลสำเร็จ",
		"data":    fiber.Map{"year": year, "total": len(list), "list": list},
	})
}

// GetMonth - GET /admin/tax/month?year=2568&cid=...&month=12 — รายละเอียดเงินเดือน 1 เดือนของคนๆ นั้น
func GetMonth(c *fiber.Ctx) error {
	year, cid := c.Query("year"), c.Query("cid")
	if !reYear.MatchString(year) || !reCID.MatchString(cid) {
		return c.Status(400).JSON(fiber.Map{"success": false, "message": "กรุณาระบุปี และเลขประจำตัวประชาชน"})
	}
	thaiMonth, err := financeViewService.ValidateMonth(year, c.Query("month"))
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"success": false, "message": err.Error()})
	}

	row, err := service.MonthDetail(cid, year, thaiMonth)
	if err == financeViewService.ErrNoCIDRow || err == financeViewService.ErrNoPeriod {
		return c.Status(404).JSON(fiber.Map{"success": false, "message": err.Error()})
	}
	if err != nil {
		return serverError(c)
	}
	return c.JSON(fiber.Map{
		"success": true,
		"message": "ดึงข้อมูลสำเร็จ",
		"data": financeViewUtils.FinanceResponse{
			Year: year, Month: thaiMonth,
			Data:      financeViewUtils.BuildFinanceData(row.RawData),
			CreatedAt: row.CreatedAt,
			UpdatedAt: row.UpdatedAt,
		},
	})
}

// Approve - POST /admin/tax/approve
func Approve(c *fiber.Ctx) error {
	req, err := parseBody(c)
	if err != nil {
		return nil // response ส่งไปแล้วใน parseBody
	}

	adminID := c.Locals("claims").(*authShared.Claims).ID
	skipped, err := service.Approve(req.Year, req.UserIDs, adminID)
	if err != nil {
		return serverError(c)
	}
	return c.JSON(fiber.Map{
		"success": true,
		"message": "อนุมัติสำเร็จ",
		"data":    fiber.Map{"approved": len(req.UserIDs) - len(skipped), "skipped": skipped},
	})
}

// Revoke - DELETE /admin/tax/approve
func Revoke(c *fiber.Ctx) error {
	req, err := parseBody(c)
	if err != nil {
		return nil // response ส่งไปแล้วใน parseBody
	}

	n, err := service.Revoke(req.Year, req.UserIDs)
	if err != nil {
		return serverError(c)
	}
	return c.JSON(fiber.Map{
		"success": true,
		"message": "ยกเลิกการอนุมัติสำเร็จ",
		"data":    fiber.Map{"revoked": n},
	})
}
