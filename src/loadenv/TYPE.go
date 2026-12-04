package loadEnv

type CORS struct {
	Origins     []string
	Credentials bool
	Methods     []string
	Headers     []string
}

type JWT struct {
	Secret   string
	ExpireIn string
}

type EmailConfig struct {
	Email    string
	Password string
}

type Hospital struct {
	Name    string
	Address string
	TaxID   string
}

type MOPHAlertConfig struct {
	URL       string
	Method    string
	ClientID  string
	SecretKey string
}
