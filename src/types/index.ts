export type Role = "owner" | "reception" | "trainer";
export type MemberStatus = "active" | "due" | "expired";
export type PaymentMethod = "cash" | "jazzcash" | "easypaisa" | "bank";

export interface Member {
  id: string;
  memberCode: string;
  name: string;
  fatherName: string;
  phone: string;
  joinDate: string; // "YYYY-MM-DD"
  paidUntil: string; // "YYYY-MM-DD", the date until which the fee is paid
  hasPT: boolean;
  trainerId?: string;
}

export interface Payment {
  id: string;
  memberId: string;
  amount: number;
  method: PaymentMethod;
  paidAt: string; // "YYYY-MM-DD"
  receiptNo: string;
  receivedBy: string;
  isReversed: boolean;
}

export interface AttendanceRecord {
  id: string;
  memberId: string;
  checkedInAt: string; // ISO date-time
}

export interface Expense {
  id: string;
  category: string;
  amount: number;
  description: string;
  date: string; // "YYYY-MM-DD"
}

export interface StaffMember {
  id: string;
  name: string;
  phone: string;
  role: "trainer" | "reception" | "cleaner" | "other";
  salary: number;
  joinDate: string; // "YYYY-MM-DD"
}