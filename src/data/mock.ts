import type {
  AttendanceRecord,
  Expense,
  Member,
  Payment,
  StaffMember,
} from "@/types";
import { addMonthsClamped, toISODate } from "@/lib/utils";

const today = new Date();

/** Calculate a date `days` before or after today ("YYYY-MM-DD"). Negative means earlier. */
function daysFromToday(days: number): string {
  const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + days);
  return toISODate(d);
}

/** Calculate the join date and the date until which the fee is paid together. */
function memberDates(monthsAgo: number, paidUntilOffsetDays: number) {
  const join = addMonthsClamped(
    new Date(today.getFullYear(), today.getMonth(), today.getDate()),
    -monthsAgo
  );
  return {
    joinDate: toISODate(join),
    paidUntil: daysFromToday(paidUntilOffsetDays),
  };
}

export const staff: StaffMember[] = [
  { id: "s1", name: "Kamran Ali", phone: "03001234501", role: "trainer", salary: 40000, joinDate: "2023-03-01" },
  { id: "s2", name: "Bilal Ahmed", phone: "03001234502", role: "trainer", salary: 35000, joinDate: "2024-01-15" },
  { id: "s3", name: "Usman Raza", phone: "03001234503", role: "reception", salary: 28000, joinDate: "2024-06-01" },
  { id: "s4", name: "Faisal Khan", phone: "03001234504", role: "reception", salary: 28000, joinDate: "2024-09-10" },
  { id: "s5", name: "Rashid", phone: "03001234505", role: "cleaner", salary: 20000, joinDate: "2023-08-01" },
];

export const members: Member[] = [
  { id: "m1", memberCode: "IM-0001", name: "Ahmed Raza", fatherName: "Raza Hussain", phone: "03211234501", ...memberDates(8, 12), hasPT: false },
  { id: "m2", memberCode: "IM-0002", name: "Hamza Sheikh", fatherName: "Sheikh Iqbal", phone: "03211234502", ...memberDates(6, 2), hasPT: true, trainerId: "s1" },
  { id: "m3", memberCode: "IM-0003", name: "Zain Malik", fatherName: "Malik Aslam", phone: "03211234503", ...memberDates(10, -5), hasPT: false },
  { id: "m4", memberCode: "IM-0004", name: "Danish Qureshi", fatherName: "Qureshi Nadeem", phone: "03211234504", ...memberDates(3, 20), hasPT: true, trainerId: "s2" },
  { id: "m5", memberCode: "IM-0005", name: "Saad Ansari", fatherName: "Ansari Tariq", phone: "03211234505", ...memberDates(12, 7), hasPT: false },
  { id: "m6", memberCode: "IM-0006", name: "Imran Siddiqui", fatherName: "Siddiqui Farooq", phone: "03211234506", ...memberDates(5, -12), hasPT: false },
  { id: "m7", memberCode: "IM-0007", name: "Talha Mehmood", fatherName: "Mehmood Akhtar", phone: "03211234507", ...memberDates(2, 25), hasPT: true, trainerId: "s1" },
  { id: "m8", memberCode: "IM-0008", name: "Owais Baig", fatherName: "Baig Javed", phone: "03211234508", ...memberDates(9, 1), hasPT: false },
  { id: "m9", memberCode: "IM-0009", name: "Rizwan Chaudhry", fatherName: "Chaudhry Anwar", phone: "03211234509", ...memberDates(4, 15), hasPT: false },
  { id: "m10", memberCode: "IM-0010", name: "Adnan Farooqui", fatherName: "Farooqui Shakeel", phone: "03211234510", ...memberDates(7, -2), hasPT: true, trainerId: "s2" },
  { id: "m11", memberCode: "IM-0011", name: "Kashif Nawaz", fatherName: "Nawaz Sharif Ahmed", phone: "03211234511", ...memberDates(1, 28), hasPT: false },
  { id: "m12", memberCode: "IM-0012", name: "Shahid Lodhi", fatherName: "Lodhi Rafiq", phone: "03211234512", ...memberDates(14, 10), hasPT: false },
];

export const payments: Payment[] = [
  { id: "p1", memberId: "m1", amount: 1500, method: "cash", paidAt: daysFromToday(-18), receiptNo: "R-1001", receivedBy: "Usman Raza", isReversed: false },
  { id: "p2", memberId: "m4", amount: 3500, method: "jazzcash", paidAt: daysFromToday(-10), receiptNo: "R-1002", receivedBy: "Faisal Khan", isReversed: false },
  { id: "p3", memberId: "m5", amount: 1500, method: "cash", paidAt: daysFromToday(-23), receiptNo: "R-1003", receivedBy: "Usman Raza", isReversed: false },
  { id: "p4", memberId: "m7", amount: 3500, method: "easypaisa", paidAt: daysFromToday(-5), receiptNo: "R-1004", receivedBy: "Faisal Khan", isReversed: false },
  { id: "p5", memberId: "m9", amount: 1500, method: "cash", paidAt: daysFromToday(-15), receiptNo: "R-1005", receivedBy: "Usman Raza", isReversed: false },
  { id: "p6", memberId: "m11", amount: 1500, method: "cash", paidAt: daysFromToday(-2), receiptNo: "R-1006", receivedBy: "Faisal Khan", isReversed: false },
  { id: "p7", memberId: "m12", amount: 1500, method: "bank", paidAt: daysFromToday(-20), receiptNo: "R-1007", receivedBy: "Usman Raza", isReversed: false },
  { id: "p8", memberId: "m8", amount: 1500, method: "cash", paidAt: daysFromToday(0), receiptNo: "R-1008", receivedBy: "Usman Raza", isReversed: false },
  { id: "p9", memberId: "m2", amount: 3500, method: "cash", paidAt: daysFromToday(0), receiptNo: "R-1009", receivedBy: "Faisal Khan", isReversed: false },
];

function todayAt(hour: number, minute: number): string {
  return new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
    hour,
    minute
  ).toISOString();
}

export const attendance: AttendanceRecord[] = [
  { id: "a1", memberId: "m1", checkedInAt: todayAt(6, 10) },
  { id: "a2", memberId: "m4", checkedInAt: todayAt(6, 25) },
  { id: "a3", memberId: "m5", checkedInAt: todayAt(7, 0) },
  { id: "a4", memberId: "m7", checkedInAt: todayAt(7, 40) },
  { id: "a5", memberId: "m9", checkedInAt: todayAt(8, 5) },
  { id: "a6", memberId: "m2", checkedInAt: todayAt(17, 30) },
  { id: "a7", memberId: "m10", checkedInAt: todayAt(18, 15) },
  { id: "a8", memberId: "m12", checkedInAt: todayAt(19, 0) },
];

export const expenses: Expense[] = [
  { id: "e1", category: "Electricity", amount: 85000, description: "Electricity bill", date: daysFromToday(-12) },
  { id: "e2", category: "Rent", amount: 120000, description: "Gym rent", date: daysFromToday(-20) },
  { id: "e3", category: "Repair", amount: 12000, description: "Treadmill repair", date: daysFromToday(-7) },
  { id: "e4", category: "Cleaning", amount: 6000, description: "Cleaning supplies", date: daysFromToday(-4) },
  { id: "e5", category: "Salary", amount: 151000, description: "Staff salaries", date: daysFromToday(-3) },
];