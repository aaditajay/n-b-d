import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gift, Sparkles } from 'lucide-react';

interface InteractiveGiftBoxProps {
  label: string;
  openLabel: string;
  closeLabel: string;
  noteTitle: string;
  noteBody: string;
}

export function InteractiveGiftBox({
  label,
  openLabel,
  closeLabel,
  noteTitle,
  noteBody,
}: InteractiveGiftBoxProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="gift-widget">
      <p className="gift-widget__hint">{label}</p>

      <div className="gift-widget__stage">
        <button
          type="button"
          className={`gift-box ${open ? 'is-open' : ''}`}
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? closeLabel : openLabel}
        >
          {/* Floating lid + satin ribbon bow */}
          <motion.div
            className="gift-box__lid"
            animate={
              open
                ? { y: -42, rotate: -11, x: -8, opacity: 0.96 }
                : { y: 0, rotate: 0, x: 0, opacity: 1 }
            }
            transition={{ type: 'spring', stiffness: 220, damping: 18 }}
          >
            <div className="gift-box__bow" aria-hidden="true">
              <span className="gift-box__bow-loop gift-box__bow-loop--l" />
              <span className="gift-box__bow-loop gift-box__bow-loop--r" />
              <span className="gift-box__bow-knot" />
            </div>
            <div className="gift-box__lid-ribbon" />
          </motion.div>

          {/* Gift box base */}
          <div className="gift-box__body">
            <div className="gift-box__body-ribbon-v" />
            <div className="gift-box__body-ribbon-h" />
            <span className="gift-box__sparkle" aria-hidden="true">
              <Sparkles size={15} strokeWidth={1.6} />
            </span>
          </div>
        </button>

        <button
          type="button"
          className="glass-btn gift-widget__btn"
          onClick={() => setOpen((v) => !v)}
        >
          <Gift size={15} strokeWidth={1.6} aria-hidden="true" />
          <span>{open ? closeLabel : openLabel}</span>
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className="glass-surface glass-pine gift-note"
            initial={{ opacity: 0, y: 18, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            role="status"
          >
            <span className="gift-note__title">{noteTitle}</span>
            <p className="gift-note__body">{noteBody}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
