import { AnimatePresence, motion } from 'framer-motion';

/* Faceted silver bird with an accompanying guide speech bubble.
   Wings flap continuously; the body and bubble are positioned by framer-motion. */
export default function Bird({ x, y, scale, scaleX, rotate, duration, message, bubbleAlign = 'left' }) {
  const endX = x[x.length - 1];
  const endY = y[y.length - 1];

  // Keep the guide bubble unflipped, unscaled, and cleanly inside the viewport
  const offsetX =
    bubbleAlign === 'right'
      ? Math.min(endX + 42 * Math.min(scale, 2.2), window.innerWidth - 270)
      : bubbleAlign === 'center'
        ? Math.max(16, Math.min(endX - 125, window.innerWidth - 270))
        : Math.max(16, endX - 275);

  const offsetY =
    bubbleAlign === 'center'
      ? Math.max(88, endY - 96 * Math.min(scale, 1.5))
      : Math.max(88, Math.min(endY - 26, window.innerHeight - 96));

  return (
    <>
      <motion.div
        className="bird"
        aria-hidden="true"
        initial={false}
        animate={{ x: x.map((v) => v - 60), y: y.map((v) => v - 48), scaleX, scaleY: scale, rotate }}
        transition={{
          x: { duration, times: [0, 0.5, 1], ease: 'easeInOut' },
          y: { duration, times: [0, 0.5, 1], ease: 'easeInOut' },
          scaleX: { duration: 0.9, ease: 'easeOut' },
          scaleY: { duration: 0.9, ease: 'easeOut' },
          rotate: { duration: 0.9, ease: 'easeOut' },
        }}
      >
        <svg viewBox="0 0 200 160">
          <g className="wing wing-l">
            <polygon points="100,78 60,40 14,22 26,48 8,60 40,72 26,92 66,88 58,110 100,88" fill="var(--bird-dark)" opacity=".85" />
            <polygon points="100,78 14,22 40,34 30,52 70,66" fill="var(--bird-main)" />
          </g>
          <g className="wing wing-r">
            <polygon points="100,78 140,40 186,22 174,48 192,60 160,72 174,92 134,88 142,110 100,88" fill="var(--bird-dark)" opacity=".85" />
            <polygon points="100,78 186,22 160,34 170,52 130,66" fill="var(--bird-main)" />
          </g>
          <polygon points="100,62 84,78 100,126 116,78" fill="var(--bird-main)" />
          <polygon points="100,62 88,76 100,70" fill="var(--bird-light)" opacity=".9" />
          <polygon points="112,70 132,62 146,76 124,82" fill="var(--bird-main)" />
          <polygon points="92,120 100,150 108,120 100,128" fill="var(--bird-dark)" />
          <polygon points="88,120 80,140 96,132" fill="var(--bird-dark)" />
          <polygon points="112,120 120,140 104,132" fill="var(--bird-dark)" />
        </svg>
      </motion.div>

      <AnimatePresence mode="wait">
        {message && (
          <motion.div
            key={message}
            className="bird-bubble"
            style={{ left: offsetX, top: offsetY }}
            initial={{ opacity: 0, y: 10, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ duration: 0.4, delay: Math.min(duration * 0.55, 0.7), ease: 'easeOut' }}
            aria-live="polite"
          >
            <span className="bird-bubble-dot" aria-hidden="true" />
            <span>{message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
