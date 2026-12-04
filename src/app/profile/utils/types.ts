export interface AddressData {
  house_no: string;
  moo:      string;
  village:  string;
  road:     string;
  tambon:   string;
  amphoe:   string;
  province: string;
  zipcode:  string;
}

export interface SelfData {
  email:   string;
  pname:   string;
  fname:   string;
  lname:   string;
  address: AddressData | null;
}

export interface AddressForm {
  email:    string;
  house_no: string;
  moo:      string;
  village:  string;
  road:     string;
  tambon:   string;
  amphoe:   string;
  province: string;
  zipcode:  string;
}
