import { useEffect } from 'react';
import { Link } from 'react-router';
import * as api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useLoad } from '../hooks/useLoad.js';
import { useOneTimeState } from '../hooks/useOneTimeState.js';
import { Compass } from '../components/Compass.jsx';
import { LoadError, ProfileSkeleton } from '../components/Feedback.jsx';
import { GpaSun } from '../components/GpaSun.jsx';
import { GradePath } from '../components/GradePath.jsx';
import { Icon } from '../components/Icon.jsx';
import { Reveal } from '../components/Reveal.jsx';

export function ViewProfile() {
  const { hasProfile } = useAuth();
  return (
    <>
      <title>My profile | Student Portal</title>
      {hasProfile ? <ProfileDetails /> : <EmptyProfile />}
    </>
  );
}

function ProfileDetails() {
  const { withLogin } = useAuth();
  const showToast = useToast();
  const { message } = useOneTimeState(); // sent by the Create and Edit Profile pages
  const { loading, error, data: profile, retry } = useLoad(() => withLogin(api.getProfile));

  useEffect(() => {
    if (message) showToast(message);
  }, [message, showToast]);

  if (loading) return <ProfileSkeleton text="Loading your profile…" />;
  if (error) return <LoadError error={error} onRetry={retry} />;

  const createdOn = new Date(profile.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' });

  return (
    <>
      <Welcome name={profile.fullName} gpa={profile.gpa} text={profile.email}>
        <Link to="/profile/edit" className="button button-light">
          <Icon name="edit" size={18} /> Edit profile
        </Link>
      </Welcome>
      <div className="profile-grid">
        <Reveal order={1} className="card grade-card">
          <h2>Grade</h2>
          <GradePath grade={profile.grade} />
        </Reveal>
        <Reveal order={2} className="card career-card">
          <h2>Career interest</h2>
          <p className="figure">{profile.careerInterest}</p>
          <Compass />
        </Reveal>
        <Reveal order={3} className="card school-card">
          <h2>School</h2>
          <p className="figure">{profile.school}</p>
          <p className="lead">Profile created on {createdOn}</p>
        </Reveal>
        <Reveal order={4} className="card quick-actions">
          <h2>Something changed?</h2>
          <ul>
            <QuickAction field="grade" icon="grade">Update your grade</QuickAction>
            <QuickAction field="gpa" icon="gpa">Update your GPA</QuickAction>
            <QuickAction field="careerInterestId" icon="career">Change your career interest</QuickAction>
          </ul>
        </Reveal>
      </div>
    </>
  );
}

// Opens the edit form with the cursor already in the right field.
function QuickAction({ field, icon, children }) {
  return (
    <li>
      <Link to="/profile/edit" state={{ field }}>
        <Icon name={icon} />
        {children}
        <Icon name="arrow" size={18} />
      </Link>
    </li>
  );
}

const NEEDED = [
  ['school', 'School', 'The name of your school'],
  ['grade', 'Grade', 'From 9 to 12'],
  ['gpa', 'GPA', 'From 0.00 to 4.00'],
  ['career', 'Career interest', 'Choose one from the list'],
];

function EmptyProfile() {
  const { user } = useAuth();
  return (
    <>
      <Welcome
        name={user?.fullName}
        gpa={null}
        text="Your account is ready. You have not created a profile yet."
      >
        <Link to="/profile/new" className="button button-light button-arrow">
          Create my profile <Icon name="arrow" size={18} />
        </Link>
      </Welcome>
      <section className="needed">
        <h2>Have these four details ready</h2>
        <ul>
          {NEEDED.map(([icon, title, text], index) => (
            <li key={icon}>
              <Reveal order={index + 1} className="card">
                <Icon name={icon} size={26} />
                <h3>{title}</h3>
                <p className="lead">{text}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function Welcome({ name, gpa, text, children }) {
  return (
    <header className="welcome">
      <svg className="welcome-hills" viewBox="0 0 1200 200" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 110C160 40 300 90 460 100s260-70 420-50 200 60 320 30v120H0z" fill="#4a2c74" />
        <path d="M0 160c220-60 380-40 560-20s380-10 640-60v120H0z" fill="#2a1c58" />
      </svg>
      <div className="welcome-text">
        <h1>{name ? `Welcome, ${name}` : 'Welcome'}</h1>
        <p>{text}</p>
        {children}
      </div>
      <GpaSun gpa={gpa} />
    </header>
  );
}
