import { useEffect, useState } from 'react';

export default function Footer({ minimal, profile }) {
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    const h = () => setShowTop(window.scrollY > 600);
    window.addEventListener('scroll', h, { passive: true });
    h();
    return () => window.removeEventListener('scroll', h);
  }, []);
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <p>© 2026 <strong>{profile.name}</strong> · Built with discipline &amp; caffeine
          {!minimal && <span> · <a href="#/admin" className="admin-link">Admin</a></span>}</p>
        <div className="social-row sm">
          <a href={profile.github} target="_blank" rel="noopener" aria-label="GitHub"><i className="fab fa-github" /></a>
          <a href={profile.linkedin} target="_blank" rel="noopener" aria-label="LinkedIn"><i className="fab fa-linkedin-in" /></a>
          <a href={`mailto:${profile.email}`} aria-label="Email"><i className="fas fa-envelope" /></a>
        </div>
        {showTop && (
          <button className="icon-btn" aria-label="Back to top"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <i className="fas fa-arrow-up" />
          </button>
        )}
      </div>
    </footer>
  );
}
