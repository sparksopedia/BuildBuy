export interface PasswordValidation {
  valid: boolean;
  errors: string[];
}

export function validatePassword(password: string): PasswordValidation {
  const errors: string[] = [];

  if (password.length < 12) errors.push("At least 12 characters");
  if (!/[a-z]/.test(password)) errors.push("A lowercase letter");
  if (!/[A-Z]/.test(password)) errors.push("An uppercase letter");
  if (!/[0-9]/.test(password)) errors.push("A number");
  if (!/[^a-zA-Z0-9]/.test(password)) errors.push("A special character");

  return { valid: errors.length === 0, errors };
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
