import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';
import { SparkleBurst } from './SparkleBurst';

interface WishGift {
  id: string;
  label: string;
  color: 'rose' | 'cherry' | 'gold' | 'pine';
  title: string;
  message: string;
}

const DEFAULT_WISH_GIFTS: WishGift[] = [
  {
    id: 'wg-1',
    label: 'Open me',
    color: 'rose',
    title: 'A quieter mind',
    message: 'I hope this year hands you way more calm mornings and way fewer nights stuck inside your own overthinking.',
  },
  {
    id: 'wg-2',
    label: 'For you',
    color: 'cherry',
    title: 'Gentler days',
    message: 'I hope you stop feeling like every tiny mistake disqualifies you from good things. You deserve softness too.',
  },
  {
    id: 'wg-3',
    label: 'Tiny wish',
    color: 'gold',
    title: 'Proud moments',
    message: 'I hope you surprise yourself this year—and actually pause long enough to feel proud of how far you’ve come.',
  },
  {
    id: 'wg-4',
    label: 'Dec 24',
    color: 'pine',
    title: 'Real warmth',
    message: 'I hope you’re surrounded by people who love the real you—no polishing, no pretending, just warmth.',
  },
];

interface WishPresentClusterProps {
  gifts?: WishGift[];
}

export function WishPresentCluster({ gifts = DEFAULT_WISH_GIFTS }: WishPresentClusterProps) {
  const [openedId, setOpenedId] = useState<string | null>(null);
  const [burstKey, setBurstKey] = useState(0);
  const active = gifts.find((g) => g.id === openedId) ?? null;

  const handleOpen = (id: string) => {
    setOpenedId((cur) => (cur === id ? null : id));
    setBurstKey((k) => k + 1);
  };

  return (
    <div className="wl-gifts-wrap">
      <p className="wl-gifts-hint">
        <Sparkles size={13} strokeWidth={1.6} aria-hidden="true" />
        <span>Tap a wrapped present to open a wish</span>
      </p>

      <div className="wl-gifts-row">
        {gifts.map((gift, idx) => {
          const isOpen = openedId === gift.id;
          return (
            <motion.button
              key={gift.id}
              type="button"
              className={`wl-gift wl-gift--${gift.color} wl-gift--size-${idx % 4} ${
                isOpen ? 'is-open' : ''
              }`}
              onClick={() => handleOpen(gift.id)}
              whileHover={{ y: -8, rotate: idx % 2 === 0 ? -3 : 3 }}
              whileTap={{ scale: 0.94 }}
              aria-expanded={isOpen}
              aria-label={`Open gift: ${gift.title}`}
            >
              <motion.span
                className="wl-gift__lid"
                animate={
                  isOpen
                    ? { y: -26, rotate: idx % 2 === 0 ? -14 : 14, opacity: 0.9 }
                    : { y: 0, rotate: 0, opacity: 1 }
                }
                transition={{ type: 'spring', stiffness: 240, damping: 16 }}
              >
                <span className="wl-gift__bow" aria-hidden="true" />
                <span className="wl-gift__ribbon-lid" aria-hidden="true" />
              </motion.span>
              <span className="wl-gift__box">
                <span className="wl-gift__ribbon-v" aria-hidden="true" />
                <span className="wl-gift__ribbon-h" aria-hidden="true" />
                <span className="wl-gift__tag">{gift.label}</span>
              </span>
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {active && (
          <motion.div
            key={`${active.id}-${burstKey}`}
            className="glass-surface glass-pink wl-gift-reveal"
            initial={{ opacity: 0, y: 14, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            role="status"
          >
            <SparkleBurst triggerKey={burstKey} count={18} />
            <button
              type="button"
              className="wl-gift-reveal__close"
              onClick={() => setOpenedId(null)}
              aria-label="Close wish"
            >
              <X size={14} />
            </button>
            <span className="wl-gift-reveal__title">{active.title}</span>
            <p className="wl-gift-reveal__msg">{active.message}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
