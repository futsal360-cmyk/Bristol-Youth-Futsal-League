const seniorStaffEmails = [
  "futsal360@futsoul.info",
  "office@futsoul.info",
  "troymatthewcarruthers@gmail.com",
] as const;

export function isSeniorStaff(email: string) {
  return seniorStaffEmails.some((item) => item === email.trim().toLowerCase());
}
