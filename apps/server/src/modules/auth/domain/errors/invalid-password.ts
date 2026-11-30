import { ValidationError } from "@shared/errors/validation-error";

export class InvalidPasswordError extends ValidationError {
  constructor(minLength: number, maxLength: number) {
    super(`Password must have between ${minLength} and ${maxLength} characters`);
  }
}
