// ตรง backend FinanceData / FinanceResponse
export interface FinanceData {
  loan:              string | null;
  electric_bill:     string | null;
  other_income:      string | null;
  salary:            string | null;
  bank_account:      string | null;
  date_transfer:     string | null;
  net_received:      string | null;
  net_received_read: string | null;
  other_allowance:   string | null;
  total_received:    string | null;
  total_deduction:   string | null;
  backpay:           string | null;
  working_days:      string | null;
  life_insurance:    string | null;
  social_security:   string | null;
}

export interface FinanceResult {
  year:       string;
  month:      string;
  data:       FinanceData;
  created_at: string;
  updated_at: string;
}
