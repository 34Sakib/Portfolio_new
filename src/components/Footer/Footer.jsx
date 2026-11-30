import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ArrowUp } from 'lucide-react';
import './footer.css';

// Footer navigation links mapped to portfolio sections
const FOOTER_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Experience', href: '#experience' },
  { label: 'Projects', href: '#projects' },
  { label: 'Credentials', href: '#credentials' },
  { label: 'Contact', href: '#contact' }
];

export const Footer = ({ currentRoute = '/', onNavigateHome }) => {
  const footerRef = useRef(null);
  const wordmarkRef = useRef(null);
  const wordmarkMeasureRef = useRef(null);

  const [scrollProgress, setScrollProgress] = useState(0);
  const [isRevealed, setIsRevealed] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });
  const rafId = useRef(null);

  // Dynamically size wordmark ("SAKIB.") proportionally so it stays bold yet compact
  const fitWordmark = useCallback(() => {
    if (!wordmarkRef.current || !wordmarkMeasureRef.current) return;
    const measuredWidth = wordmarkMeasureRef.current.offsetWidth;
    if (!measuredWidth) return;

    const viewportWidth = window.innerWidth;
    const targetWidth = Math.min(viewportWidth * 0.88, 720);
    const rawFontSize = (100 * targetWidth) / measuredWidth;
    const clampedFontSize = Math.min(Math.max(rawFontSize, 56), 175);
    wordmarkRef.current.style.fontSize = `${clampedFontSize}px`;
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
          const offset = (1 - visibilityRatio) * 36;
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

  const handleLinkClick = (e, href) => {
    e.preventDefault();
    const id = href.replace('#', '');

    if (currentRoute === '/projects' && onNavigateHome) {
      onNavigateHome(id);
      return;
    }

    const el = document.getElementById(id);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  // Circle radius = 22 -> circumference = 2 * pi * 22 = 138.23 (~138.2)
  const strokeDashoffset = 138.2 * (1 - scrollProgress);

  return (
    <footer ref={footerRef} className="footer-premium" role="contentinfo">
      {/* Ambient breathing glow behind footer content */}
      <div className="footer-ambient-glow" aria-hidden="true" />

      {/* Offscreen measurement element pinned to 100px font-size */}
      <div ref={wordmarkMeasureRef} className="footer-wordmark-measure" aria-hidden="true">
        <span>SAKIB</span>
        <span className="footer-wordmark-dot">.</span>
      </div>

      {/* Main Content Container (max-width 1240px) */}
      <div className="footer-inner-container">
        {/* 1. Top Row: Navigation links on left, Back-to-Top SVG progress button on right */}
        <div className={`footer-top-row footer-fade-row ${isRevealed ? 'is-revealed' : ''}`}>
          {/* Using <div> instead of <nav> so global fixed `nav` styles do not capture it */}
          <div className="footer-links-group" aria-label="Footer navigation">
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="footer-nav-link"
                data-t={link.label}
                onClick={(e) => handleLinkClick(e, link.href)}
              >
                <span className="nav-link-text">{link.label}</span>
              </a>
            ))}
          </div>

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

        {/* 1px Hairline Divider */}
        <div className="footer-hairline" />

        {/* 2. Meta Row: Copyright & location on left, gold-shimmer tagline on right */}
        <div
          className={`footer-meta-row footer-fade-row ${isRevealed ? 'is-revealed' : ''}`}
          style={{ transitionDelay: '0.12s' }}
        >
          <div className="footer-meta-left">
            <span>&copy; {new Date().getFullYear()} Sakib Al Mahamud &middot; Dhaka, Bangladesh</span>
          </div>
          <div className="footer-meta-right">
            <span className="footer-shimmer-tagline">
              Crafting High-Performance Web Architecture
            </span>
          </div>
        </div>
      </div>

      {/* 3. Giant Full-Width Fitted Wordmark */}
      <div className="footer-wordmark-stage">
        <div
          ref={wordmarkRef}
          className={`footer-giant-wordmark ${isRevealed ? 'is-revealed' : ''}`}
          aria-hidden="true"
        >
          <span className="footer-wordmark-letters">SAKIB</span>
          <span className="footer-wordmark-dot">.</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
