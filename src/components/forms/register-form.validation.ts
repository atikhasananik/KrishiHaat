/** Pure registration validation (extracted unchanged from RegisterForm).
 *  Mirrors documented rules for UX; the server remains authoritative. */
export type AccountType = "buyer" | "operator";

export interface RegisterFormState {
  fullName: string;
  email: string;
  profileImage: File | null;
  password: string;
  phone: string;
  district: string;
  accountType: AccountType;
  farmName: string;
}


function passwordError(password: string): string | undefined {
  if (!password) return undefined;
  const problems: string[] = [];
  if (password.length < 6) problems.push("at least 6 characters");
  if (!/[A-Z]/.test(password)) problems.push("one uppercase letter");
  if (!/[a-z]/.test(password)) problems.push("one lowercase letter");
  if (problems.length === 0) return undefined;
  return `Password must be ${problems.join(" and ")}.`;
}

export function validateRegisterForm(values: RegisterFormState): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!values.fullName.trim()) {
    errors.fullName = "Full name is required.";
  }
  if (!values.email.trim()) {
    errors.email = "Email address is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }
  if (!values.password) {
    errors.password = "Password is required.";
  } else {
    const pwError = passwordError(values.password);
    if (pwError) errors.password = pwError;
  }
  if (!values.phone.trim()) {
    errors.phone = "Phone number is required.";
  }
  if (!values.district) {
    errors.district = "Please select a district.";
  }
  if (values.accountType === "operator" && !values.farmName.trim()) {
    errors.farmName = "Farm/Group name is required.";
  }

  return errors;
}
