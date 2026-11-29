import { useEffect, useRef, useState } from 'react';
import { NavLink, Link, Outlet, useLocation } from 'react-router-dom';
import { useFetch, fmtDate } from '../api';
import { COLLEGE, DEPT, LOCATION } from './Common';
import { Icons, LogoMark } from './Icons';
import { CommandPalette } from './CommandPalette';

const TOP_NAV_LINKS = [
  ['/', 'Home'],
  ['/projects', 'Projects'],
  ['/apps', 'Apps'],
  ['/events', 'Events'],
  ['/faculty', 'Faculty'],
];

const NAV_LINKS = [
  ['/', 'Home', Icons.Home],
  ['/projects', 'Projects', Icons.Folder],
  ['/apps', 'Apps', Icons.Smartphone],
  ['/events', 'Events', Icons.Calendar],
  ['/achievements', 'Achievements', Icons.Trophy],
  ['/faculty', 'Faculty', Icons.Users],
  ['/alumni', 'Alumni', Icons.GraduationCap],
  ['/feedback', 'Feedback', Icons.MessageSquare],
];

function Announcement() {
  const { data } = useFetch('/events');
  const today = new Date(new Date().toDateString());
  const upcoming = (data || [])
    .filter((e) => new Date(e.date) >= today)
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 4);

  if (!upcoming.length) return null;
  return (
    <div className="announce" role="region" aria-label="Upcoming announcements">
      <div className="track">
        {upcoming.map((e) => (
          <Link key={e._id} to="/events" className="announce-item">
            <b>UPCOMING:</b>
            <span>{e.title} · {fmtDate(e.date)}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

function Header({ theme, toggleTheme, onOpenSearch }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const drawerRef = useRef(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const prevFocus = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const panel = drawerRef.current;
    const focusables = () => panel?.querySelectorAll('a[href], button:not([disabled])');
    focusables()?.[0]?.focus?.();

    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        return;
      }
      if (e.key === 'Tab' && panel) {
        const list = Array.from(focusables() || []);
        if (!list.length) return;
        if (e.shiftKey && document.activeElement === list[0]) {
          e.preventDefault();
          list[list.length - 1].focus();
        } else if (!e.shiftKey && document.activeElement === list[list.length - 1]) {
          e.preventDefault();
          list[0].focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus?.();
    };
  }, [open]);

  return (
    <>
      <header className="header">
        <div className="container bar">
          <Link to="/" className="brand">
            <LogoMark size={38} />
            <span className="brand-text">
              <span><span className="brand-prefix">RVSCAS </span>Tech Space</span>
              <small>{DEPT}</small>
            </span>
          </Link>

          <nav className="nav-desktop" aria-label="Main navigation">
            {TOP_NAV_LINKS.map(([to, label]) => (
              <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'active' : '')}>
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="icon-btn header-search-btn"
              onClick={onOpenSearch}
              aria-label="Open global search (Ctrl+K)"
              title="Search (Ctrl+K)"
            >
              <Icons.Search size={17} />
              <span className="search-trigger-label">Search</span>
              <kbd className="kbd">⌘K</kbd>
            </button>

            <Link to="/submit-idea" className="btn amber small header-cta" aria-label="Submit Idea">
              <Icons.Lightbulb size={16} />
              <span className="cta-text-full">Submit Idea</span>
            </Link>

            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? <Icons.Sun size={18} /> : <Icons.Moon size={18} />}
            </button>

            <button
              type="button"
              className="icon-btn menu-btn"
              onClick={() => setOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={open}
              aria-controls="mobile-drawer"
            >
              <Icons.Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div className="drawer-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div id="mobile-drawer" ref={drawerRef} className="drawer" role="dialog" aria-modal="true" aria-label="Site navigation">
            <div className="drawer-head">
              <span className="row" style={{ gap: 8, fontWeight: 800 }}>
                <LogoMark size={28} /> Tech Space
              </span>
              <button type="button" className="btn small secondary" onClick={() => setOpen(false)} aria-label="Close navigation menu">
                <Icons.Close size={18} />
              </button>
            </div>
            <nav className="drawer-nav" aria-label="Mobile navigation">
              {NAV_LINKS.map(([to, label, Icon]) => (
                <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'active' : '')}>
                  <Icon size={18} /> {label}
                </NavLink>
              ))}
              <NavLink to="/contact" className={({ isActive }) => (isActive ? 'active' : '')}>
                <Icons.MapPin size={18} /> Contact
              </NavLink>
            </nav>
            <div className="drawer-foot">
              <button
                type="button"
                className="btn secondary"
                onClick={() => {
                  setOpen(false);
                  onOpenSearch();
                }}
              >
                <Icons.Search size={18} /> Search Tech Space
              </button>
              <Link to="/submit-idea" className="btn amber">
                <Icons.Lightbulb size={18} /> Submit an Idea
              </Link>
              <button type="button" className="btn secondary" onClick={toggleTheme}>
                {theme === 'dark' ? <Icons.Sun size={18} /> : <Icons.Moon size={18} />}
                {theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="cols">
          <div>
            <div className="row" style={{ gap: 10, marginBottom: 10 }}>
              <LogoMark size={48} />
              <h4 style={{ margin: 0 }}>RVSCAS Tech Space</h4>
            </div>
            <p className="muted" style={{ color: '#d0c8c8' }}>
              The innovation portal of the {DEPT}, {COLLEGE}. Learn, build, and turn student ideas into real software.
            </p>
          </div>
          <div>
            <h4>Explore</h4>
            <ul className="footer-links">
              <li><Link to="/projects">Student Projects</Link></li>
              <li><Link to="/apps">Play Store Apps</Link></li>
              <li><Link to="/events">Events & Hackathons</Link></li>
              <li><Link to="/submit-idea">Submit / Track Idea</Link></li>
              <li><Link to="/faculty">Faculty Mentors</Link></li>
            </ul>
          </div>
          <div>
            <h4>Department</h4>
            <ul className="footer-links">
              <li><Link to="/achievements">Achievements</Link></li>
              <li><Link to="/alumni">Alumni Stories</Link></li>
              <li><Link to="/feedback">Student Feedback</Link></li>
              <li><Link to="/contact">Contact & Location</Link></li>
              <li><Link to="/privacy">Privacy & Terms (Cookie-free)</Link></li>
            </ul>
          </div>
          <div>
            <h4>Contact</h4>
            <p style={{ marginBottom: 8 }}>
              {DEPT}<br />
              {COLLEGE}<br />
              {LOCATION} – 641402
            </p>
            <p style={{ marginBottom: 0 }}>
              <a href="https://rvscasmcafsd2k25.in/" target="_blank" rel="noopener noreferrer">
                https://rvscasmcafsd2k25.in/
              </a>
            </p>
          </div>
        </div>
        <div className="copy">
          <span>© {new Date().getFullYear()} {DEPT} · {COLLEGE}</span>
          <span>Cookie-free portal · Built for students</span>
        </div>
      </div>
    </footer>
  );
}

function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 360);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!show) return null;
  return (
    <button
      type="button"
      className="back-top"
      onClick={() => {
        const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      }}
      aria-label="Back to top"
      title="Back to top"
    >
      <Icons.ArrowUp size={20} />
    </button>
  );
}

export function PublicLayout({ theme, toggleTheme }) {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">Skip to main content</a>
      {!isAdmin && <Announcement />}
      <Header theme={theme} toggleTheme={toggleTheme} onOpenSearch={() => setPaletteOpen(true)} />
      <main id="main" tabIndex={-1}><Outlet /></main>
      {!isAdmin && <Footer />}
      <BackToTop />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  );
}
