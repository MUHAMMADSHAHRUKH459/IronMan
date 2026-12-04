// Supabase database rows (column names match the tables)

export interface MemberRow {
  id: string;
  member_code: string;
  name: string;
  father_name: string | null;
  phone: string | null;
  join_date: string;
  paid_until: string;
  has_pt: boolean;
  trainer_id: string | null;
}

export interface PaymentRow {
  id: string;
  amount: number;
  method: "cash" | "jazzcash" | "easypaisa" | "bank";
  months_covered: number;
  paid_at: string;
  receipt_no: string;
  is_reversed: boolean;
}

export interface PickerMember {
  id: string;
  member_code: string;
  name: string;
  phone: string | null;
  paid_until: string;
  has_pt: boolean;
}

export interface AttendanceToday {
  out_attendance_id: string;
  out_member_id: string;
  out_member_name: string;
  out_member_code: string;
  out_paid_until: string;
  out_has_pt: boolean;
  out_checked_in_at: string;
}

export interface AttendanceRow {
  id: string;
  checked_in_at: string;
}
