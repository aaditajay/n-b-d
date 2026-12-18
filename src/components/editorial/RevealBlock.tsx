import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface RevealBlockProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export function RevealBlock({ children, className = '', delay = 0, y = 26 }: RevealBlockProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

interface PhotoMaskRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function PhotoMaskReveal({ children, className = '', delay = 0 }: PhotoMaskRevealProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, clipPath: 'inset(8% 0% 0% 0%)', scale: 1.02 }}
      whileInView={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 1.1, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
