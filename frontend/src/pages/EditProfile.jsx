import { Navigate, useNavigate } from 'react-router';
import * as api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLoad } from '../hooks/useLoad.js';
import { useOneTimeState } from '../hooks/useOneTimeState.js';
import { FormSkeleton, LoadError } from '../components/Feedback.jsx';
import { ProfileForm } from '../components/ProfileForm.jsx';

// Loads the saved profile and the dropdown options at the same time.
async function loadForm() {
  const [profile, careers] = await Promise.all([api.getProfile(), api.getCareerInterests()]);
  // The profile has the career's name (names are unique), but the dropdown needs its ID.
  const career = careers.find(({ name }) => name === profile.careerInterest);
  return {
    careers,
    initialValues: {
      school: profile.school,
      grade: String(profile.grade),
      gpa: profile.gpa.toFixed(2),
      careerInterestId: String(career?.id ?? ''),
    },
  };
}

export function EditProfile() {
  const { hasProfile } = useAuth();
  return hasProfile ? <EditForm /> : <Navigate to="/profile/new" replace />;
}

function EditForm() {
  const { withLogin } = useAuth();
  const navigate = useNavigate();
  const { field: startAt } = useOneTimeState(); // sent by the links on the profile page
  const { loading, error, data, retry } = useLoad(() => withLogin(loadForm));

  async function save(details) {
    await withLogin(() => api.updateProfile(details));
    navigate('/profile', { state: { message: 'Your changes have been saved.' } });
  }

  return (
    <>
      <title>Edit profile | Student Portal</title>
      <header className="page-header">
        <h1>Edit your profile</h1>
        <p className="lead">Update your details, then save your changes.</p>
      </header>
      {loading && <FormSkeleton text="Loading your details…" />}
      {error && <LoadError error={error} onRetry={retry} />}
      {data && (
        <ProfileForm
          careers={data.careers}
          initialValues={data.initialValues}
          onSave={save}
          saveText="Save changes"
          cancelTo="/profile"
          startAt={startAt}
        />
      )}
    </>
  );
}
