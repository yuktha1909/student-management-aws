import { useState } from 'react';
import { Navigate } from 'react-router';
import * as api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLoad } from '../hooks/useLoad.js';
import { LoadError, LoadingCards } from '../components/Feedback.jsx';
import { ProfileForm } from '../components/ProfileForm.jsx';

const EMPTY_FORM = { school: '', grade: '', gpa: '', careerInterestId: '' };

export function CreateProfile() {
  const { hasProfile, markProfileCreated, withLogin } = useAuth();
  const [created, setCreated] = useState(false);
  const careers = useLoad(() => withLogin(api.getCareerInterests));

  async function save(details) {
    try {
      const { profile } = await withLogin(() => api.createProfile(details));
      setCreated(true);
      markProfileCreated(profile);
    } catch (error) {
      // 409: a profile was already created, perhaps in another tab. Show it.
      if (error.status === 409) markProfileCreated();
      else throw error;
    }
  }

  // Each student has one profile, so this page is only for those without one.
  if (hasProfile) {
    const state = created ? { message: 'Your profile has been created.' } : null;
    return <Navigate to="/profile" replace state={state} />;
  }

  return (
    <>
      <title>Create profile | Student Portal</title>
      <header className="page-header">
        <h1>Create your profile</h1>
        <p className="lead">Tell us about your studies and where you want them to lead.</p>
      </header>
      {careers.loading && <LoadingCards text="Loading form…" count={2} />}
      {careers.error && <LoadError error={careers.error} onRetry={careers.retry} />}
      {careers.data && (
        <ProfileForm
          careers={careers.data}
          initialValues={EMPTY_FORM}
          onSave={save}
          saveText="Save profile"
        />
      )}
    </>
  );
}
