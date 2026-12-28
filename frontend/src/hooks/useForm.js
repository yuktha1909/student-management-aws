import { useEffect, useRef, useState } from 'react';

// Shared behaviour for every form: values, errors and the submitting state.
export function useForm(initialValues, validate, submit) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [failedSubmits, setFailedSubmits] = useState(0);
  const formRef = useRef(null);

  // After a failed submit, move the cursor to the first field with an error.
  useEffect(() => {
    if (failedSubmits > 0) {
      formRef.current?.querySelector('[aria-invalid="true"]')?.focus();
    }
  }, [failedSubmits]);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault(); // stop the browser from reloading the page
    if (submitting) return;

    setFormError('');
    const foundErrors = validate(values);
    setErrors(foundErrors);
    if (Object.keys(foundErrors).length > 0) {
      setFailedSubmits((count) => count + 1);
      return;
    }

    setSubmitting(true);
    try {
      await submit(values);
    } catch (error) {
      setErrors(error.fieldErrors ?? {});
      setFormError(error.message);
      setFailedSubmits((count) => count + 1);
    } finally {
      setSubmitting(false);
    }
  }

  // Everything a FormField needs to know about one field.
  const field = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: handleChange,
  });

  return { values, field, formError, submitting, formProps: { ref: formRef, onSubmit: handleSubmit, noValidate: true } };
}
