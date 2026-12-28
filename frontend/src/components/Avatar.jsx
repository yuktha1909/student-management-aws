import { Icon } from './Icon.jsx';

// "Asha Rao" becomes "AR". Shows a person icon when there is no name.
function getInitials(name) {
  const words = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;
  const chosen = words.length === 1 ? [words[0]] : [words[0], words.at(-1)];
  return chosen.map((word) => Array.from(word)[0].toUpperCase()).join('');
}

export function Avatar({ name, large = false }) {
  return (
    <span className={large ? 'avatar avatar-large' : 'avatar'} aria-hidden="true">
      {getInitials(name) ?? <Icon name="user" size={large ? 36 : 20} />}
    </span>
  );
}
