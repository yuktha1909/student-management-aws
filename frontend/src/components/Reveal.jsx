import * as m from 'motion/react-m';

// Fades content in with a small rise. order staggers items shown together.
export function Reveal({ order = 0, className, children }) {
  return (
    <m.div
      className={className}
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 130, damping: 20, delay: order * 0.07 }}
    >
      {children}
    </m.div>
  );
}
