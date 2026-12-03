// ตรง backend RegisterRequest
export interface RegisterRequest {
  cid:   string;
  pname: string;
  fname: string;
  lname: string;
  email: string;
}

export interface RegisterErrors {
  cid:   string;
  pname: string;
  fname: string;
  lname: string;
  email: string;
}

export interface RegisterModalProps {
  isOpen:  boolean;
  onClose: () => void;
}
