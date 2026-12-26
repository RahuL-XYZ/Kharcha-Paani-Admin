// Magic UI Number Ticker pattern with locale-aware financial formatting.
import { useEffect } from 'react';
import { animate, m, useMotionValue, useReducedMotion, useTransform } from 'motion/react';

export default function NumberTicker({ value, format }) {
  const reduced = useReducedMotion();
  const amount = useMotionValue(0);
  const display = useTransform(amount, format);
  const exact = format(value);

  useEffect(() => {
    if (reduced) {
      amount.set(value);
      return;
    }
    const animation = animate(amount, value, { duration: .48, ease: [.22, .75, .2, 1] });
    return () => animation.stop();
  }, [amount, reduced, value]);

  if (reduced) return exact;

  return (
    <span className="relative inline-grid max-w-full items-start">
      <span className="sr-only">{exact}</span>
      <span aria-hidden="true" className="invisible col-start-1 row-start-1">{exact}</span>
      <m.span aria-hidden="true" className="col-start-1 row-start-1">{display}</m.span>
    </span>
  );
}
