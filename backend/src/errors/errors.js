// Errors we expect and can safely explain to the user.
// Each class supplies its own HTTP status, so the error handler
// treats them all the same way (polymorphism).

export class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
  }

  toResponse() {
    return { message: this.message };
  }
}

export class ValidationError extends AppError {
  // fieldErrors example: { gpa: 'GPA must be between 0.00 and 4.00' }
  constructor(fieldErrors) {
    super('Please correct the highlighted fields', 400);
    this.fieldErrors = fieldErrors;
  }

  // Overrides the parent version to add details for each form field.
  toResponse() {
    return { ...super.toResponse(), errors: this.fieldErrors };
  }
}

export class ResetLinkError extends AppError {
  constructor() {
    super('This reset link is invalid or has expired. Please request a new one.', 400);
  }
}

export class UnavailableError extends AppError {
  constructor(message) {
    super(message, 503);
  }
}

export class AuthenticationError extends AppError {
  constructor(message = 'Please log in to continue') {
    super(message, 401);
  }
}

export class ForbiddenError extends AppError {
  constructor(message) {
    super(message, 403);
  }
}

export class NotFoundError extends AppError {
  constructor(message) {
    super(message, 404);
  }
}

export class ConflictError extends AppError {
  constructor(message) {
    super(message, 409);
  }
}
