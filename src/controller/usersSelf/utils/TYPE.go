package usersSelfUtils

// AddressRequest - body จาก frontend (ทุก field optional สำหรับ PUT)
type AddressRequest struct {
	Email    *string `json:"email"`
	HouseNo  *string `json:"house_no"`
	Moo      *string `json:"moo"`
	Village  *string `json:"village"`
	Road     *string `json:"road"`
	Tambon   *string `json:"tambon"`
	Amphoe   *string `json:"amphoe"`
	Province *string `json:"province"`
	Zipcode  *string `json:"zipcode"`
}

// AddressData - ที่อยู่ใน response
type AddressData struct {
	HouseNo  string `json:"house_no"`
	Moo      string `json:"moo"`
	Village  string `json:"village"`
	Road     string `json:"road"`
	Tambon   string `json:"tambon"`
	Amphoe   string `json:"amphoe"`
	Province string `json:"province"`
	Zipcode  string `json:"zipcode"`
}

// SelfResponse - GET /users/self
type SelfResponse struct {
	Email   string       `json:"email"`
	Pname   string       `json:"pname"`
	Fname   string       `json:"fname"`
	Lname   string       `json:"lname"`
	Address *AddressData `json:"address"` // null ถ้ายังไม่มีที่อยู่
}
