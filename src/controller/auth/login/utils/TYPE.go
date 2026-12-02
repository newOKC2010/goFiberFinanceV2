package loginUtils

type OTPRequest struct {
	CID string `json:"cid"`
}

type VerifyRequest struct {
	CID string `json:"cid"`
	OTP string `json:"otp"`
}

type Response struct {
	Success bool   `json:"success"`
	Message string `json:"message"`
}

type VerifyResponse struct {
	Success bool   `json:"success"`
	Message string `json:"message"`
	Token   string `json:"token"`
	Role    string `json:"role"`
}
