// Adapted from React Bits SplitText-JS-TW for the sign-in heading.
// https://reactbits.dev/text-animations/split-text
import { useRef } from 'react';
import { gsap } from 'gsap';
import { SplitText as GSAPSplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(GSAPSplitText, useGSAP);

export default function SplitText({ text, className }) {
  const heading = useRef(null);

  useGSAP(() => {
    const motion = gsap.matchMedia();
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      const split = GSAPSplitText.create(heading.current, { type: 'words', aria: 'auto' });
      gsap.from(split.words, { opacity: 0.65, y: 4, duration: 0.22, delay: 0.04, stagger: 0.025, ease: 'power2.out' });
      return () => split.revert();
    });
    return () => motion.revert();
  }, { scope: heading });

  return <h1 ref={heading} className={className}>{text}</h1>;
}
