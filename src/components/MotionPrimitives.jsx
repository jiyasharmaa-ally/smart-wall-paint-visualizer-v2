import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';

/**
 * Shared architectural deceleration curve — "pigment settling on plaster".
 * Fast intentional entry, long serene settle, zero wobble.
 */
export const ARCHITECTURAL_EASE = [0.22, 1, 0.36, 1];
export const INTERACTION_EASE = [0.2, 0, 0, 1];

/**
 * Calm vertical settle for editorial blocks and copy on scroll or mount.
 */
export function AtelierReveal({
  children,
  delay = 0,
  y = 22,
  duration = 0.7,
  className = '',
  immediate = false,
}) {
  if (immediate) {
    return (
      <motion.div
        initial={{ opacity: 0, y }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration, delay, ease: ARCHITECTURAL_EASE }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration, delay, ease: ARCHITECTURAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Mask-clipped line entrance for large serif display typography.
 */
export function MaskedLine({ children, delay = 0, duration = 0.78, className = '' }) {
  return (
    <span className={`block overflow-hidden pb-[0.06em] -mb-[0.06em] ${className}`}>
      <motion.span
        className="block will-change-transform"
        initial={{ y: '108%', opacity: 0 }}
        animate={{ y: '0%', opacity: 1 }}
        transition={{ duration, delay, ease: ARCHITECTURAL_EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/**
 * Architectural aperture reveal for hero and lookbook photographs.
 */
export function PlateAperture({
  children,
  delay = 0,
  duration = 0.95,
  className = '',
  immediate = false,
}) {
  const initial = { clipPath: 'inset(6% 0% 0% 0%)', scale: 1.045, opacity: 0.85 };
  const target = { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, opacity: 1 };

  if (immediate) {
    return (
      <motion.div
        initial={initial}
        animate={target}
        transition={{ duration, delay, ease: ARCHITECTURAL_EASE }}
        className={`will-change-transform ${className}`}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={initial}
      whileInView={target}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration, delay, ease: ARCHITECTURAL_EASE }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Subtle continuous scroll parallax inside an overflow-hidden image frame.
 * Animates GPU transform only.
 */
export function PlateParallax({
  src,
  alt,
  className = '',
  imgClassName = '',
  hoverClassName = '',
  offset = 32,
  loading = 'lazy',
}) {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  return (
    <div ref={containerRef} className={`relative overflow-hidden ${className}`}>
      <div className={`w-full h-full ${hoverClassName}`}>
        <motion.img
          src={src}
          alt={alt}
          loading={loading}
          style={{ y, scale: 1.12 }}
          className={`w-full h-full object-cover will-change-transform ${imgClassName}`}
        />
      </div>
    </div>
  );
}

/**
 * Delicate 1px hairline rule that draws cleanly from left to right on scroll.
 */
export function HairlineRule({ className = '', delay = 0 }) {
  return (
    <motion.div
      aria-hidden="true"
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: 0.85, delay, ease: ARCHITECTURAL_EASE }}
      className={`h-px origin-left bg-light-outline-variant/75 ${className}`}
    />
  );
}
