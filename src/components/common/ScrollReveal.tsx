import React, { useEffect, useRef, useState } from 'react';

export type RevealVariant = 'fade-up' | 'fade-right' | 'fade-left' | 'scale-in';

interface ScrollRevealProps {
  children: React.ReactNode;
  variant?: RevealVariant;
  delay?: number;
  className?: string;
}

/**
 * Reveals editorial sections and cards with smooth scroll-triggered motion.
 * Honors prefers-reduced-motion and ensures items remain visible once revealed.
 */
export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  variant = 'fade-up',
  delay = 0,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return true;
    if (!('IntersectionObserver' in window)) return true;
    return false;
  });

  useEffect(() => {
    if (visible) return;
    const node = ref.current;
    if (!node) return;

    // Immediately reveal if already within viewport or scrolled past it
    const rect = node.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.96) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight * 0.96) {
            setVisible(true);
            observer.unobserve(entry.target);
            break;
          }
        }
      },
      {
        threshold: 0.05,
        rootMargin: '0px 0px -24px 0px',
      },
    );

    observer.observe(node);

    // Extra scroll safety check for rapid jumps (e.g. anchor links / programmatic scrolls)
    const onScroll = () => {
      const currentRect = node.getBoundingClientRect();
      if (currentRect.top <= window.innerHeight * 0.98) {
        setVisible(true);
        observer.unobserve(node);
        window.removeEventListener('scroll', onScroll);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [visible]);

  return (
    <div
      ref={ref}
      data-reveal={variant}
      data-reveal-state={visible ? 'visible' : 'hidden'}
      style={delay > 0 ? { transitionDelay: `${delay}ms` } : undefined}
      className={`scroll-reveal scroll-reveal-${variant} ${visible ? 'is-visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
};
