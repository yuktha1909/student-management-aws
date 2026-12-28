import { Link } from 'react-router';
import { useForm } from '../hooks/useForm.js';
import { validateProfile } from '../utils/validation.js';
import { Message } from './Feedback.jsx';
import { FormField, SubmitButton } from './FormField.jsx';
import { GpaRing } from './GpaRing.jsx';
import { Detail } from './InfoCard.jsx';

const GRADES = [9, 10, 11, 12];

// The form shared by the Create Profile and Edit Profile pages.
// onSave receives the details ready for the backend. cancelTo is optional.
export function ProfileForm({ careers, initialValues, onSave, saveText, cancelTo }) {
  const { values, field, formProps, formError, submitting } = useForm(
    initialValues,
    validateProfile,
    // Form values are always text, but the backend expects numbers.
    (formValues) =>
      onSave({
        school: formValues.school,
        grade: Number(formValues.grade),
        gpa: Number(formValues.gpa),
        careerInterestId: Number(formValues.careerInterestId),
      }),
  );

  return (
    <div className="form-grid">
      <form className="card" {...formProps}>
        {formError && <Message type="error">{formError}</Message>}
        <fieldset>
          <legend>Academic details</legend>
          <FormField
            label="School"
            icon="school"
            autoComplete="organization"
            maxLength={150}
            {...field('school')}
          />
          <div className="field-row">
            <FormField label="Grade" icon="grade" {...field('grade')}>
              <option value="">Select</option>
              {GRADES.map((grade) => (
                <option key={grade} value={grade}>
                  Grade {grade}
                </option>
              ))}
            </FormField>
            <FormField
              label="GPA"
              icon="gpa"
              inputMode="decimal"
              hint="0.00 to 4.00"
              autoComplete="off"
              {...field('gpa')}
            />
          </div>
        </fieldset>
        <fieldset>
          <legend>Future plans</legend>
          <FormField label="Career interest" icon="career" {...field('careerInterestId')}>
            <option value="">Select</option>
            {careers.map((career) => (
              <option key={career.id} value={career.id}>
                {career.name}
              </option>
            ))}
          </FormField>
        </fieldset>
        <div className="form-actions">
          {cancelTo && (
            <Link to={cancelTo} className="button button-secondary">
              Cancel
            </Link>
          )}
          <SubmitButton submitting={submitting} submittingText="Saving…">
            {saveText}
          </SubmitButton>
        </div>
      </form>
      <ProfilePreview values={values} careers={careers} />
    </div>
  );
}

// Shows what the student has typed so far. Nothing here is saved.
function ProfilePreview({ values, careers }) {
  const gpaIsValid = !validateProfile(values).gpa;
  const career = careers.find(({ id }) => String(id) === values.careerInterestId);

  return (
    <aside className="card preview" aria-label="Profile preview">
      <h2>Preview</h2>
      <GpaRing gpa={gpaIsValid ? Number(values.gpa) : null} />
      <dl className="details">
        <Detail icon="school" label="School">{values.school.trim() || '–'}</Detail>
        <Detail icon="grade" label="Grade">{values.grade || '–'}</Detail>
        <Detail icon="career" label="Career interest">{career?.name ?? '–'}</Detail>
      </dl>
    </aside>
  );
}
