package registerUtils

type RegisterRequest struct {
	Email string `json:"email" validate:"required,email"`
	CID   string `json:"cid" validate:"required"`
	Pname string `json:"pname" validate:"required"`
	Fname string `json:"fname" validate:"required"`
	Lname string `json:"lname" validate:"required"`
}

type Response struct {
	Success bool   `json:"success"`
	Message string `json:"message"`
}
