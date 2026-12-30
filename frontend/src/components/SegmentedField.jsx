import * as m from 'motion/react-m';

// Radio buttons shown side by side. The highlight slides to the chosen one.
export function SegmentedField({ label, options, name, value, error, onChange }) {
  const labelId = `${name}-label`;
  const noteId = `${name}-note`;
  return (
    <div className={error ? 'field field-invalid' : 'field'}>
      <span className="label" id={labelId}>{label}</span>
      <div
        id={name}
        className="segments"
        role="radiogroup"
        tabIndex={-1}
        aria-labelledby={labelId}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? noteId : undefined}
      >
        {options.map((option) => {
          const checked = value === String(option);
          return (
            <label key={option} className={checked ? 'checked' : undefined}>
              {checked && (
                <m.span
                  layoutId={`${name}-highlight`}
                  className="segment-highlight"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                />
              )}
              <input type="radio" name={name} value={option} checked={checked} onChange={onChange} />
              <span>{option}</span>
            </label>
          );
        })}
      </div>
      {error && <p id={noteId} className="field-note">{error}</p>}
    </div>
  );
}
