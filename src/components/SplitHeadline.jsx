import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { animateLineMasks, gsap } from '../motion/gsapAnimations.js';

/**
 * Reusable line-masked Cormorant Garamond editorial headline (React Bits SplitText pattern,
 * rebuilt locally with KORA typography tokens and GSAP ScrollTrigger cleanup).
 * Visible by default in markup so content stays accessible if animations fail or are reduced.
 */
export function SplitHeadline({
  lines = [],
  as: Tag = 'h2',
  id,
  className = '',
  lineClassName = 'split-line-inner',
  autoReveal = false,
  delay = 0,
  stagger = 0.12,
}) {
  const rootRef = useRef(null);

  useGSAP(
    () => {
      if (!autoReveal || !rootRef.current) return undefined;

      const targets = rootRef.current.querySelectorAll('[data-split-line]');
      if (!targets.length) return undefined;

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        animateLineMasks(targets, {
          delay,
          stagger,
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top 86%',
            once: true,
          },
        });
      });

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set(targets, { yPercent: 0, opacity: 1, clearProps: 'transform,opacity' });
      });

      return undefined;
    },
    { scope: rootRef, dependencies: [autoReveal, delay, stagger] },
  );

  return (
    <Tag id={id} ref={rootRef} className={className}>
      {lines.map((line, index) => (
        <span key={`${line}-${index}`} className="block overflow-hidden pb-[0.08em]">
          <span
            data-split-line="true"
            className={`block will-change-transform ${lineClassName}`}
          >
            {line}
            {index < lines.length - 1 ? <span className="sr-only"> </span> : null}
          </span>
        </span>
      ))}
    </Tag>
  );
}
