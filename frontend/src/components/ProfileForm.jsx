import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useForm } from '../hooks/useForm.js';
import { GRADES } from '../utils/grades.js';
import { validateProfile } from '../utils/validation.js';
import { ConfirmDialog } from './ConfirmDialog.jsx';
import { Message } from './Feedback.jsx';
import { FormField, SubmitButton } from './FormField.jsx';
import { GpaSun } from './GpaSun.jsx';
import { SegmentedField } from './SegmentedField.jsx';

// The form shared by the Create Profile and Edit Profile pages.
// onSave receives the details ready for the backend.
// cancelTo and startAt (the field to focus first) are optional.
export function ProfileForm({ careers, initialValues, onSave, saveText, cancelTo, startAt }) {
  const navigate = useNavigate();
  const [askToDiscard, setAskToDiscard] = useState(false);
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

  useEffect(() => {
    if (startAt) document.getElementById(startAt)?.focus();
  }, [startAt]);

  function handleCancel() {
    const changed = Object.keys(initialValues).some((name) => values[name] !== initialValues[name]);
    if (changed) setAskToDiscard(true);
    else navigate(cancelTo);
  }

  const gpaIsValid = !validateProfile(values).gpa;
  const gpaField = field('gpa');

  return (
    <div className="form-grid">
      <form className="card" {...formProps}>
        {formError && <Message type="error">{formError}</Message>}
        <FormField
          label="School"
          icon="school"
          autoComplete="organization"
          maxLength={150}
          {...field('school')}
        />
        <SegmentedField label="Grade" options={GRADES} {...field('grade')} />
        <div className="gpa-field">
          <FormField
            label="GPA"
            icon="gpa"
            inputMode="decimal"
            hint="0.00 to 4.00. Type it or drag the slider."
            autoComplete="off"
            {...gpaField}
          />
          <input
            type="range"
            name="gpa"
            className="gpa-slider"
            aria-label="GPA slider"
            min="0"
            max="4"
            step="0.01"
            value={gpaIsValid ? values.gpa : 0}
            style={{ '--filled': `${((gpaIsValid ? Number(values.gpa) : 0) / 4) * 100}%` }}
            onChange={({ target }) =>
              gpaField.onChange({ target: { name: 'gpa', value: Number(target.value).toFixed(2) } })
            }
          />
        </div>
        <FormField label="Career interest" icon="career" {...field('careerInterestId')}>
          <option value="">Select</option>
          {careers.map((career) => (
            <option key={career.id} value={career.id}>
              {career.name}
            </option>
          ))}
        </FormField>
        <div className="form-actions">
          {cancelTo && (
            <button type="button" className="button button-secondary" onClick={handleCancel}>
              Cancel
            </button>
          )}
          <SubmitButton submitting={submitting} submittingText="Saving…">
            {saveText}
          </SubmitButton>
        </div>
      </form>
      <ProfilePreview values={values} careers={careers} gpa={gpaIsValid ? Number(values.gpa) : null} />
      {cancelTo && (
        <ConfirmDialog
          open={askToDiscard}
          title="Discard your changes?"
          confirmText="Discard changes"
          cancelText="Keep editing"
          onConfirm={() => navigate(cancelTo)}
          onCancel={() => setAskToDiscard(false)}
        >
          The changes on this page have not been saved.
        </ConfirmDialog>
      )}
    </div>
  );
}

// Shows what the student has typed so far. Nothing here is saved.
function ProfilePreview({ values, careers, gpa }) {
  const career = careers.find(({ id }) => String(id) === values.careerInterestId);
  return (
    <aside className="preview" aria-label="Profile preview">
      <h2>Preview</h2>
      <GpaSun gpa={gpa} />
      <dl>
        <div><dt>School</dt><dd>{values.school.trim() || '–'}</dd></div>
        <div><dt>Grade</dt><dd>{values.grade || '–'}</dd></div>
        <div><dt>Career interest</dt><dd>{career?.name ?? '–'}</dd></div>
      </dl>
    </aside>
  );
}
