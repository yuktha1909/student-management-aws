import { BaseModel, checkText, trimText } from './BaseModel.js';

const MAX_INT = 2147483647; // largest value a PostgreSQL INT can hold

export class StudentProfile extends BaseModel {
  constructor({ userId, school, grade, gpa, careerInterestId }) {
    super();
    this.userId = userId;
    this.school = trimText(school);
    this.grade = grade;
    this.gpa = gpa;
    this.careerInterestId = careerInterestId;
  }

  getErrors() {
    const errors = {};
    const schoolError = checkText(this.school, 'School', 150);
    if (schoolError) errors.school = schoolError;

    if (!Number.isInteger(this.grade) || this.grade < 9 || this.grade > 12) {
      errors.grade = 'Grade must be a whole number from 9 to 12';
    }

    if (!Number.isFinite(this.gpa) || this.gpa < 0 || this.gpa > 4) {
      errors.gpa = 'GPA must be a number between 0.00 and 4.00';
    } else if (Number(this.gpa.toFixed(2)) !== this.gpa) {
      errors.gpa = 'GPA can have at most two decimal places';
    }

    const careerId = this.careerInterestId;
    if (!Number.isInteger(careerId) || careerId < 1 || careerId > MAX_INT) {
      errors.careerInterestId = 'Choose a career interest';
    }
    return errors;
  }

  toProcedureParams() {
    return [this.userId, this.school, this.grade, this.gpa, this.careerInterestId];
  }
}
