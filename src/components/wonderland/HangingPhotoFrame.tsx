import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface HangingPhotoFrameProps {
  src: string;
  alt: string;
  focalPoint?: string;
  variant: 'clip' | 'ornament' | 'vintage' | 'wreath';
  caption?: string;
  sticker?: string;
  tilt?: string;
  swingDelay?: number;
  className?: string;
  children?: ReactNode;
}

/**
 * Presents Kalyani's photographs as living objects inside the Christmas world:
 * wooden clothespin Polaroid, hanging glass ornament, vintage heirloom frame,
 * or festive blush-and-pine wreath frame.
 */
export function HangingPhotoFrame({
  src,
  alt,
  focalPoint = '50% 28%',
  variant,
  caption,
  sticker,
  tilt = '0deg',
  swingDelay = 0,
  className = '',
  children,
}: HangingPhotoFrameProps) {
  if (variant === 'ornament') {
    return (
      <motion.figure
        className={`wl-photo-ornament ${className}`}
        style={{ animationDelay: `${swingDelay}s` }}
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      >
        <span className="wl-photo-ornament__thread" aria-hidden="true" />
        <span className="wl-photo-ornament__cap" aria-hidden="true" />
        <span className="wl-photo-ornament__bow" aria-hidden="true" />
        <div className="wl-photo-ornament__sphere">
          <img
            src={src}
            alt={alt}
            style={{ objectPosition: focalPoint }}
            className="editorial-img"
            loading="lazy"
          />
          <span className="wl-photo-ornament__gloss" aria-hidden="true" />
        </div>
        {caption && (
          <figcaption className="glass-surface glass-burgundy wl-photo-ornament__cap-text">
            {caption}
          </figcaption>
        )}
      </motion.figure>
    );
  }

  if (variant === 'wreath') {
    return (
      <motion.figure
        className={`wl-photo-wreath ${className}`}
        initial={{ opacity: 0, scale: 0.96 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Layered Pine & Berry Wreath Ring */}
        <svg className="wl-photo-wreath__ring" viewBox="0 0 420 500" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="wreathGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f8e3b8" />
              <stop offset="50%" stopColor="#c49456" />
              <stop offset="100%" stopColor="#f5dfb8" />
            </linearGradient>
          </defs>
          {/* Decorative evergreen arc framing bottom & sides */}
          <path
            d="M42 290 C26 420 120 478 210 478 C300 478 394 420 378 290"
            stroke="#1f543e"
            strokeWidth="22"
            strokeLinecap="round"
            opacity="0.92"
          />
          <path
            d="M48 296 C34 414 124 470 210 470 C296 470 386 414 372 296"
            stroke="#367a5c"
            strokeWidth="12"
            strokeDasharray="16 10"
            strokeLinecap="round"
          />
          {/* Gold inner heirloom frame */}
          <rect
            x="38"
            y="24"
            width="344"
            height="430"
            rx="172"
            stroke="url(#wreathGold)"
            strokeWidth="3.5"
          />
          {/* Holly berry accents along the bottom arc */}
          <g transform="translate(88, 424)">
            <circle cx="-6" cy="2" r="5" fill="#c92e54" />
            <circle cx="5" cy="4" r="5" fill="#e6456c" />
            <circle cx="0" cy="-5" r="5.2" fill="#9e1e3c" />
          </g>
          <g transform="translate(332, 424)">
            <circle cx="-6" cy="2" r="5" fill="#c92e54" />
            <circle cx="5" cy="4" r="5" fill="#e6456c" />
            <circle cx="0" cy="-5" r="5.2" fill="#9e1e3c" />
          </g>
          {/* Top festive silk bow */}
          <g transform="translate(210, 26)">
            <path d="M0 0 C-36 -28 -52 14 -4 8 Z" fill="#d9446a" />
            <path d="M0 0 C36 -28 52 14 4 8 Z" fill="#d9446a" />
            <path d="M-4 6 L-18 42 M4 6 L18 42" stroke="#d9446a" strokeWidth="8" strokeLinecap="round" />
            <circle cx="0" cy="4" r="9" fill="#f7e2bc" />
          </g>
          {/* Twinkling fairy bulbs along bottom */}
          <circle cx="140" cy="466" r="4.5" fill="#ffe8a8" className="wl-tree-light" />
          <circle cx="210" cy="476" r="5" fill="#ffc4d5" className="wl-tree-light" style={{ animationDelay: '0.8s' }} />
          <circle cx="280" cy="466" r="4.5" fill="#ffe8a8" className="wl-tree-light" style={{ animationDelay: '1.4s' }} />
        </svg>

        <div className="wl-photo-wreath__inner">
          <img
            src={src}
            alt={alt}
            style={{ objectPosition: focalPoint }}
            className="editorial-img"
            loading="lazy"
          />
          {caption && (
            <figcaption className="glass-surface glass-crystal cover-blush__caption">
              <span>{caption}</span>
            </figcaption>
          )}
        </div>
        {children}
      </motion.figure>
    );
  }

  if (variant === 'vintage') {
    return (
      <motion.figure
        className={`wl-photo-vintage ${className}`}
        style={{ animationDelay: `${swingDelay}s` }}
        initial={{ opacity: 0, y: 26 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="wl-photo-vintage__hook" aria-hidden="true">
          <span className="wl-photo-vintage__nail" />
          <span className="wl-photo-vintage__wire wl-photo-vintage__wire--l" />
          <span className="wl-photo-vintage__wire wl-photo-vintage__wire--r" />
        </div>
        <div className="wl-photo-vintage__frame">
          <span className="wl-photo-vintage__corner wl-photo-vintage__corner--tl" aria-hidden="true" />
          <span className="wl-photo-vintage__corner wl-photo-vintage__corner--tr" aria-hidden="true" />
          <span className="wl-photo-vintage__corner wl-photo-vintage__corner--bl" aria-hidden="true" />
          <span className="wl-photo-vintage__corner wl-photo-vintage__corner--br" aria-hidden="true" />
          <div className="wl-photo-vintage__mat">
            <img
              src={src}
              alt={alt}
              style={{ objectPosition: focalPoint }}
              className="editorial-img"
              loading="lazy"
            />
          </div>
          {caption && (
            <figcaption className="wl-photo-vintage__caption">{caption}</figcaption>
          )}
        </div>
        {children}
      </motion.figure>
    );
  }

  // Default: Wooden clothespin hanging Polaroid on a twinkling string!
  return (
    <motion.figure
      className={`wl-photo-clip ${className}`}
      style={{ '--tilt': tilt, animationDelay: `${swingDelay}s` } as React.CSSProperties}
      initial={{ opacity: 0, y: 28, rotate: parseFloat(tilt) || 0 }}
      whileInView={{ opacity: 1, y: 0, rotate: parseFloat(tilt) || 0 }}
      whileHover={{ rotate: 0, y: -8, scale: 1.025 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Wooden clothespin gripping top of Polaroid */}
      <span className="wl-clothespin" aria-hidden="true">
        <span className="wl-clothespin__spring" />
      </span>

      <div className="wl-photo-clip__photo">
        <img
          src={src}
          alt={alt}
          style={{ objectPosition: focalPoint }}
          className="editorial-img"
          loading="lazy"
        />
        {sticker && (
          <span className="glass-surface glass-crystal polaroid-sticker">{sticker}</span>
        )}
      </div>

      {caption && (
        <figcaption className="polaroid-caption">
          <p>{caption}</p>
        </figcaption>
      )}
      {children}
    </motion.figure>
  );
}
