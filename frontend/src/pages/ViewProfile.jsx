import { Link } from 'react-router';
import * as api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLoad } from '../hooks/useLoad.js';
import { useOneTimeState } from '../hooks/useOneTimeState.js';
import { Avatar } from '../components/Avatar.jsx';
import { LoadError, LoadingCards, Message } from '../components/Feedback.jsx';
import { GpaRing } from '../components/GpaRing.jsx';
import { Icon } from '../components/Icon.jsx';
import { EmptyProfileIllustration } from '../components/Illustrations.jsx';
import { Detail, InfoCard } from '../components/InfoCard.jsx';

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
  const { message } = useOneTimeState(); // sent by the Create Profile page
  const { loading, error, data: profile, retry } = useLoad(() => withLogin(api.getProfile));

  if (loading) return <LoadingCards text="Loading your profile…" count={3} />;
  if (error) return <LoadError error={error} onRetry={retry} />;

  const createdOn = new Date(profile.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' });

  return (
    <>
      {message && <Message type="success">{message}</Message>}
      <Welcome
        name={profile.fullName}
        action={
          <Link to="/profile/edit" className="button button-light">
            <Icon name="edit" size={18} /> Edit profile
          </Link>
        }
      >
        {profile.email}
      </Welcome>
      <div className="profile-grid">
        <section className="card gpa-card">
          <h2>GPA</h2>
          <GpaRing gpa={profile.gpa} />
        </section>
        <InfoCard title="Academic details" icon="school">
          <dl className="details">
            <Detail icon="school" label="School">{profile.school}</Detail>
            <Detail icon="grade" label="Grade">{profile.grade}</Detail>
            <Detail icon="calendar" label="Profile created">{createdOn}</Detail>
          </dl>
        </InfoCard>
        <InfoCard title="Career interest" icon="career" className="career-card">
          <p className="career-name">{profile.careerInterest}</p>
        </InfoCard>
      </div>
    </>
  );
}

function EmptyProfile() {
  const { user } = useAuth();
  return (
    <>
      <Welcome name={user?.fullName}>Your account is ready. Your profile is the next step.</Welcome>
      <section className="card empty">
        <EmptyProfileIllustration />
        <h2>You have not created a profile yet</h2>
        <p className="lead">Have these four details ready. It is one short form.</p>
        <ul>
          <li><Icon name="school" size={18} /> School</li>
          <li><Icon name="grade" size={18} /> Grade</li>
          <li><Icon name="gpa" size={18} /> GPA</li>
          <li><Icon name="career" size={18} /> Career interest</li>
        </ul>
        <Link to="/profile/new" className="button button-primary button-arrow">
          Create my profile <Icon name="arrow" size={18} />
        </Link>
      </section>
    </>
  );
}

function Welcome({ name, action, children }) {
  return (
    <header className="welcome">
      <Avatar name={name} large />
      <div>
        <h1>{name ? `Welcome, ${name}` : 'Welcome'}</h1>
        <p>{children}</p>
      </div>
      {action}
    </header>
  );
}
