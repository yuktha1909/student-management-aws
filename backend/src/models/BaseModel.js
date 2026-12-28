import { ValidationError } from '../errors/errors.js';

// Abstract parent of every model that can be saved.
export class BaseModel {
  constructor() {
    if (new.target === BaseModel) {
      throw new TypeError('BaseModel is abstract and cannot be created directly');
    }
  }

  // Child classes must return an object of errors, for example { school: '...' }.
  getErrors() {
    throw new Error(`${this.constructor.name} must implement getErrors()`);
  }

  // Child classes must return values in the order their insert procedure expects.
  toProcedureParams() {
    throw new Error(`${this.constructor.name} must implement toProcedureParams()`);
  }

  // Shared by all models. Each child supplies its own rules through getErrors().
  validate() {
    const errors = this.getErrors();
    if (Object.keys(errors).length > 0) {
      throw new ValidationError(errors);
    }
  }
}

// Returns an error message for a text field, or null if it is valid.
export function checkText(value, label, maxLength) {
  if (typeof value !== 'string' || value.trim() === '') {
    return `${label} is required`;
  }
  if (value.length > maxLength) {
    return `${label} must be ${maxLength} characters or fewer`;
  }
  if (value.includes('\0')) {
    return `${label} contains an invalid character`; // PostgreSQL cannot store it
  }
  return null;
}

export function trimText(value) {
  return typeof value === 'string' ? value.trim() : value;
}
