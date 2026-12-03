const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MIN_PASSWORD_LENGTH = 8;

export const PASSWORD_RULES = [
  { id: "length", label: `At least ${MIN_PASSWORD_LENGTH} characters`, test: (p) => p.length >= MIN_PASSWORD_LENGTH },
  { id: "number", label: "One number", test: (p) => /\d/.test(p) },
  { id: "special", label: "One special character (!@#$…)", test: (p) => /[^A-Za-z0-9\s]/.test(p) },
];

export function validateAuthForm({ email, password, confirmPassword = "" }, { isSignup = false } = {}) {
  const errors = {};

  if (!email.trim()) errors.email = "Enter your email.";
  else if (!EMAIL_RE.test(email.trim())) errors.email = "Enter a valid email, e.g. name@mail.com.";

  if (!password) errors.password = "Enter your password.";
  else if (isSignup) {
    const failed = PASSWORD_RULES.find((rule) => !rule.test(password));
    if (failed) errors.password = `Password needs: ${failed.label.toLowerCase()}.`;
  }

  if (isSignup) {
    if (!confirmPassword) errors.confirmPassword = "Repeat your password.";
    else if (confirmPassword !== password) errors.confirmPassword = "Passwords do not match.";
  }

  return errors;
}
