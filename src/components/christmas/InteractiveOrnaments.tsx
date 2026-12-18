import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

interface OrnamentItem {
  id: string;
  color: 'rose' | 'gold' | 'berry';
  label: string;
  title: string;
  text: string;
}

interface InteractiveOrnamentsProps {
  hint: string;
  items: readonly OrnamentItem[];
}

export function InteractiveOrnaments({ hint, items }: InteractiveOrnamentsProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const activeItem = items.find((i) => i.id === selectedId) ?? null;

  return (
    <div className="ornaments-block">
      <p className="ornaments-block__hint">{hint}</p>

      <div className="ornaments-row">
        {items.map((item, idx) => {
          const isSelected = selectedId === item.id;
          return (
            <motion.button
              key={item.id}
              type="button"
              className={`ornament ornament--${item.color} ${isSelected ? 'is-active' : ''}`}
              onClick={() => setSelectedId((cur) => (cur === item.id ? null : item.id))}
              whileHover={{ rotate: idx % 2 === 0 ? 7 : -7, y: 4 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 260, damping: 14 }}
              aria-expanded={isSelected}
              aria-label={`Open ${item.label}: ${item.title}`}
            >
              <span className="ornament__string" aria-hidden="true" />
              <span className="ornament__cap" aria-hidden="true" />
              <span className="ornament__bauble">
                <span className="ornament__shine" aria-hidden="true" />
                <span className="ornament__label">{item.label}</span>
              </span>
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {activeItem && (
          <motion.div
            key={activeItem.id}
            className="glass-surface glass-burgundy ornament-message"
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            role="status"
          >
            <button
              type="button"
              className="ornament-message__close"
              onClick={() => setSelectedId(null)}
              aria-label="Close note"
            >
              <X size={15} />
            </button>
            <span className="ornament-message__kicker">{activeItem.title}</span>
            <p className="ornament-message__text">{activeItem.text}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
