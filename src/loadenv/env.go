package loadEnv

import (
	"fmt"
	"os"
	"strconv"
	"strings"

	"github.com/joho/godotenv"
)

func init() {
	godotenv.Load()
}

func LoadPort() string {
	return os.Getenv("PORT")
}

func LoadCreateModel() bool {
	v, _ := strconv.ParseBool(os.Getenv("CREATE_MODEL"))
	return v
}

// LoadDBUrl เลือก DB_URL ตาม SELECT_START_DB (DEV/PROD)
func LoadDBUrl() string {
	if strings.EqualFold(os.Getenv("SELECT_START_DB"), "PROD") {
		return os.Getenv("DB_URL_PROD")
	}
	return os.Getenv("DB_URL_DEV")
}

func LoadJWT() JWT {
	return JWT{
		Secret:   os.Getenv("JWT_SECRET"),
		ExpireIn: os.Getenv("JWT_EXPIRES_IN"),
	}
}

func LoadOTPExpiresIn() string {
	return os.Getenv("OTP_EXPIRES_IN")
}

func LoadEmail() EmailConfig {
	return EmailConfig{
		Email:    os.Getenv("EMAIL"),
		Password: os.Getenv("EMAIL_PASSWORD"),
	}
}

func LoadMOPHAlert() MOPHAlertConfig {
	return MOPHAlertConfig{
		URL:       os.Getenv("MOPH_ALERT_URL"),
		Method:    os.Getenv("MOPH_ALERT_METHOD"),
		ClientID:  os.Getenv("MOPH_ALERT_CLIENT_ID"),
		SecretKey: os.Getenv("MOPH_ALERT_SECRET_KEY"),
	}
}

// LoadHospital - ข้อมูล รพ. (ผู้มีหน้าที่หักภาษี ณ ที่จ่าย)
func LoadHospital() Hospital {
	return Hospital{
		Name:    os.Getenv("HOSPITAL_NAME"),
		Address: os.Getenv("HOSPITAL_ADDRESS"),
		TaxID:   os.Getenv("HOSPITAL_TAX_ID"),
	}
}

func LoadCORS() CORS {
	credentials, _ := strconv.ParseBool(os.Getenv("CORS_CREDENTIALS"))
	return CORS{
		Origins:     strings.Split(os.Getenv("CORS_ORIGIN"), ","),
		Credentials: credentials,
		Methods:     strings.Split(os.Getenv("CORS_METHODS"), ","),
		Headers:     strings.Split(os.Getenv("CORS_ALLOWED_HEADERS"), ","),
	}
}

// Validate ตรวจ env ที่จำเป็น คืน error รวม key ที่ขาด
func Validate() error {
	required := []string{"PORT", "JWT_SECRET", "EMAIL", "EMAIL_PASSWORD"}
	dbKey := "DB_URL_DEV"
	if strings.EqualFold(os.Getenv("SELECT_START_DB"), "PROD") {
		dbKey = "DB_URL_PROD"
	}
	required = append(required, dbKey)

	var missing []string
	for _, k := range required {
		if os.Getenv(k) == "" {
			missing = append(missing, k)
		}
	}
	if len(missing) > 0 {
		return fmt.Errorf("missing env: %s", strings.Join(missing, ", "))
	}
	return nil
}
