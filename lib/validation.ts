import { AppError, type FieldErrors } from "@/lib/errors";

export function assertNonEmptyString(
  value: unknown,
  field: string,
  errors: FieldErrors,
) {
  if (typeof value !== "string" || value.trim().length === 0) {
    errors[field] ??= [];
    errors[field].push("Required");
  }
}

export function assertEmail(value: unknown, field: string, errors: FieldErrors) {
  if (typeof value !== "string" || value.trim().length === 0) {
    errors[field] ??= [];
    errors[field].push("Required");
    return;
  }

  // intentionally simple
  if (!/^\S+@\S+\.\S+$/.test(value)) {
    errors[field] ??= [];
    errors[field].push("Invalid email");
  }
}

export function assertPhoneOptional(
  value: unknown,
  field: string,
  errors: FieldErrors,
) {
  if (value == null || value === "") return;
  if (typeof value !== "string") {
    errors[field] ??= [];
    errors[field].push("Invalid phone");
    return;
  }

  // permissive: digits, spaces, +, -, parentheses
  if (!/^[0-9+()\-\s]{7,20}$/.test(value)) {
    errors[field] ??= [];
    errors[field].push("Invalid phone");
  }
}

export function assertPassword(
  value: unknown,
  field: string,
  errors: FieldErrors,
) {
  if (typeof value !== "string" || value.length < 8) {
    errors[field] ??= [];
    errors[field].push("Password must be at least 8 characters");
  }
}

export function throwIfFieldErrors(errors: FieldErrors) {
  if (Object.keys(errors).length > 0) {
    throw new AppError(400, "VALIDATION_ERROR", "Validation error", {
      fieldErrors: errors,
    });
  }
}
