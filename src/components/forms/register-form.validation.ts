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
  if (
    password.length < 6 ||
    !/[A-Z]/.test(password) ||
    !/[a-z]/.test(password)
  ) {
    return "passwordRequirements";
  }
  return undefined;
}

export function validateRegisterForm(values: RegisterFormState): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!values.fullName.trim()) {
    errors.fullName = "fullNameRequired";
  }
  if (!values.email.trim()) {
    errors.email = "emailRequired";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "validEmail";
  }
  if (!values.password) {
    errors.password = "passwordRequired";
  } else {
    const pwError = passwordError(values.password);
    if (pwError) errors.password = pwError;
  }
  if (!values.phone.trim()) {
    errors.phone = "phoneRequired";
  }
  if (!values.district) {
    errors.district = "districtRequired";
  }
  if (values.accountType === "operator" && !values.farmName.trim()) {
    errors.farmName = "farmNameRequired";
  }

  return errors;
}
