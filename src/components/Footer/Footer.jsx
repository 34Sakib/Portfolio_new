import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ArrowUp } from 'lucide-react';
import './footer.css';

const WORDMARK_NAME = 'SAKIB AL MAHAMUD';
const WORDMARK_CHARS = WORDMARK_NAME.split('');

export const Footer = () => {
  const footerRef = useRef(null);
  const wordmarkRef = useRef(null);
  const wordmarkMeasureRef = useRef(null);
  const charWrapRefs = useRef([]);
  const lastTouchCharRef = useRef(null);

  const [scrollProgress, setScrollProgress] = useState(0);
  const [isRevealed, setIsRevealed] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });
  const rafId = useRef(null);

  // Dynamically size full-name wordmark ("SAKIB AL MAHAMUD.") to span 94% of container/viewport width
  const fitWordmark = useCallback(() => {
    if (!wordmarkRef.current || !wordmarkMeasureRef.current) return;
    const measuredWidth = wordmarkMeasureRef.current.offsetWidth;
    if (!measuredWidth) return;

    const viewportWidth = window.innerWidth;
    const targetWidth = Math.min(viewportWidth, 1440) * 0.94;
    const computedFontSize = (100 * targetWidth) / measuredWidth;
    wordmarkRef.current.style.fontSize = `${Math.min(computedFontSize, 130)}px`;
  }, []);

  useEffect(() => {
    fitWordmark();
    window.addEventListener('resize', fitWordmark);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(fitWordmark);
    }

    return () => {
      window.removeEventListener('resize', fitWordmark);
    };
  }, [fitWordmark]);

  // Calculate SVG progress ring & wordmark parallax drift in requestAnimationFrame
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const updateScrollState = () => {
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollY = window.scrollY;
      const progress = scrollHeight > 0 ? Math.min(Math.max(scrollY / scrollHeight, 0), 1) : 0;
      setScrollProgress(progress);

      // Update parallax using CSS `translate` property so it won't conflict with `transform`
      if (footerRef.current && wordmarkRef.current) {
        if (prefersReducedMotion) {
          wordmarkRef.current.style.translate = '0px 0px';
          return;
        }

        const rect = footerRef.current.getBoundingClientRect();
        const vh = window.innerHeight;
        if (rect.top < vh && rect.bottom > 0) {
          const visibilityRatio = Math.min(Math.max((vh - rect.top) / rect.height, 0), 1);
          const offset = (1 - visibilityRatio) * 40;
          wordmarkRef.current.style.translate = `0px ${offset.toFixed(2)}px`;
        }
      }
    };

    const onScroll = () => {
      if (rafId.current) cancelAnimationFrame(rafId.current);
      rafId.current = requestAnimationFrame(updateScrollState);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateScrollState();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, []);

  // Reveal animations when footer scrolls into view (threshold: 0.2, fires once)
  useEffect(() => {
    if (isRevealed) return;
    const target = footerRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsRevealed(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.2 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [isRevealed]);

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Trigger bouncy spring physics on any letter or dot without triggering React re-renders
  const triggerLetterBounce = useCallback((idx) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = charWrapRefs.current[idx];
    if (!el) return;
    el.classList.remove('is-bouncing');
    // Force reflow so rapid consecutive touches cleanly replay the animation
    void el.offsetWidth;
    el.classList.add('is-bouncing');
  }, []);

  const handleTouchMove = useCallback(
    (e) => {
      if (!e.touches || e.touches.length === 0) return;
      const touch = e.touches[0];
      const target = document.elementFromPoint(touch.clientX, touch.clientY);
      const charEl = target?.closest?.('[data-char-idx]');
      if (!charEl) {
        lastTouchCharRef.current = null;
        return;
      }
      const idx = Number(charEl.getAttribute('data-char-idx'));
      if (!Number.isNaN(idx) && lastTouchCharRef.current !== idx) {
        lastTouchCharRef.current = idx;
        triggerLetterBounce(idx);
      }
    },
    [triggerLetterBounce]
  );

  // Circle radius = 22 -> circumference = 2 * pi * 22 = 138.23 (~138.2)
  const strokeDashoffset = 138.2 * (1 - scrollProgress);
  const dotIndex = WORDMARK_CHARS.length;

  return (
    <footer ref={footerRef} className="footer-premium" role="contentinfo">
      {/* Ambient breathing glow behind footer content */}
      <div className="footer-ambient-glow" aria-hidden="true" />

      {/* Offscreen measurement element pinned to 100px font-size */}
      <div ref={wordmarkMeasureRef} className="footer-wordmark-measure" aria-hidden="true">
        {WORDMARK_CHARS.map((char, idx) =>
          char === ' ' ? (
            <span key={idx} className="footer-wordmark-space">
              &nbsp;
            </span>
          ) : (
            <span key={idx} className="footer-wordmark-char-wrap">
              <span className="footer-wordmark-char">{char}</span>
            </span>
          )
        )}
        <span className="footer-wordmark-char-wrap">
          <span className="footer-wordmark-dot">.</span>
        </span>
      </div>

      {/* Centered Back-to-Top SVG Scroll Progress Ring */}
      <div className="footer-inner-container">
        <div className={`footer-action-row footer-fade-row ${isRevealed ? 'is-revealed' : ''}`}>
          <button
            type="button"
            className="footer-back-to-top"
            onClick={handleBackToTop}
            aria-label="Back to top"
            title="Scroll back to top"
          >
            <svg className="back-to-top-ring" viewBox="0 0 52 52" aria-hidden="true">
              <circle className="ring-track" cx="26" cy="26" r="22" />
              <circle
                className="ring-progress"
                cx="26"
                cy="26"
                r="22"
                style={{ strokeDashoffset }}
              />
            </svg>
            <div className="back-to-top-arrow-box">
              <ArrowUp size={18} className="back-to-top-arrow" />
            </div>
          </button>
        </div>
      </div>

      {/* Full-Width Fitted Wordmark with Per-Letter Touch & Hover Bounce */}
      <div
        className="footer-wordmark-stage"
        onTouchMove={handleTouchMove}
        onTouchEnd={() => {
          lastTouchCharRef.current = null;
        }}
      >
        <div
          ref={wordmarkRef}
          className={`footer-giant-wordmark ${isRevealed ? 'is-revealed' : ''}`}
          aria-hidden="true"
        >
          {WORDMARK_CHARS.map((char, idx) =>
            char === ' ' ? (
              <span key={idx} className="footer-wordmark-space">
                &nbsp;
              </span>
            ) : (
              <span
                key={idx}
                ref={(el) => {
                  charWrapRefs.current[idx] = el;
                }}
                data-char-idx={idx}
                className="footer-wordmark-char-wrap"
                onPointerEnter={(e) => {
                  if (e.pointerType !== 'touch') triggerLetterBounce(idx);
                }}
                onTouchStart={() => {
                  lastTouchCharRef.current = idx;
                  triggerLetterBounce(idx);
                }}
                onClick={() => triggerLetterBounce(idx)}
                onAnimationEnd={(e) => {
                  if (e.animationName === 'letterBounce') {
                    e.currentTarget.classList.remove('is-bouncing');
                  }
                }}
              >
                <span className="footer-wordmark-char">{char}</span>
              </span>
            )
          )}

          {/* Accent Dot (also bounces when touched) */}
          <span
            ref={(el) => {
              charWrapRefs.current[dotIndex] = el;
            }}
            data-char-idx={dotIndex}
            className="footer-wordmark-char-wrap"
            onPointerEnter={(e) => {
              if (e.pointerType !== 'touch') triggerLetterBounce(dotIndex);
            }}
            onTouchStart={() => {
              lastTouchCharRef.current = dotIndex;
              triggerLetterBounce(dotIndex);
            }}
            onClick={() => triggerLetterBounce(dotIndex)}
            onAnimationEnd={(e) => {
              if (e.animationName === 'letterBounce') {
                e.currentTarget.classList.remove('is-bouncing');
              }
            }}
          >
            <span className="footer-wordmark-dot">.</span>
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
