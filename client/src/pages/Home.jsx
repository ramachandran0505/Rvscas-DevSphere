import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useFetch } from '../api';
import { AppIcon, COLLEGE, DEPT, LOCATION, Loader, Reveal, safeUrl, Stars, Tags, Thumb, Avatar } from '../components/Common';
import { Icons } from '../components/Icons';
import RotatingText from '../components/RotatingText';
import { Seo } from '../components/Seo';

const HERO_PHRASES = [
  'Live Products.',
  'Play Store Apps.',
  'Applied AI & Web.',
  'Real-World Impact.',
];

const TRACKS = [
  { label: 'Full-Stack Web', cat: 'Web' },
  { label: 'Mobile & Android', cat: 'Mobile' },
  { label: 'AI & Machine Learning', cat: 'AI/ML' },
  { label: 'Cloud & DevOps', cat: 'Cloud' },
  { label: 'IoT & Embedded', cat: 'IoT' },
  { label: 'Cybersecurity', cat: 'Cybersecurity' },
  { label: 'Data Science', cat: 'Data Science' },
];

const JOURNEY = [
  {
    step: '01',
    title: 'Pitch Concept',
    text: 'Submit the problem statement, architecture outline, and stack to receive a trackable Idea ID.',
  },
  {
    step: '02',
    title: 'Faculty Review',
    text: 'MCA mentors evaluate scope and post actionable guidance directly to your status tracker.',
  },
  {
    step: '03',
    title: 'Mentored Build',
    text: 'Engineer, test, and iterate inside campus labs with dedicated faculty feedback.',
  },
  {
    step: '04',
    title: 'Ship & Showcase',
    text: 'Launch finished software and Google Play apps for peers, alumni, and recruiters.',
  },
];

function AnimatedCounter({ value }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return undefined;
    const target = Number(value);
    if (!Number.isFinite(target)) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || target === 0) {
      setDisplay(target);
      return undefined;
    }
    let start = null;
    let raf = 0;
    const dur = 580;
    const step = (ts) => {
      if (!start) start = ts;
      const p = Math.min(1, (ts - start) / dur);
      setDisplay(Math.round(target * (1 - (1 - p) * (1 - p))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, visible]);

  return <span ref={ref}>{value === null || value === undefined ? '–' : display}</span>;
}

export default function Home() {
  const stats = useFetch('/stats');
  const featured = useFetch('/projects?featured=true');
  const apps = useFetch('/apps');
  const feedback = useFetch('/feedback');

  const [heroPaused, setHeroPaused] = useState(false);
  const [activeAppIdx, setActiveAppIdx] = useState(0);
  const trackRef = useRef(null);

  const s = stats.data;
  const featuredList = featured.data || [];
  const appsList = apps.data || [];
  const reviews = feedback.data?.items || [];

  const selectedApp = appsList[activeAppIdx % Math.max(1, appsList.length)] || null;
  const leadApp = appsList[0] || null;
  const secondaryApps = appsList.slice(1, 5);

  const jsonLd = useMemo(() => ({
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: `RVSCAS Tech Space — ${DEPT}`,
    parentOrganization: COLLEGE,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Sulur',
      addressRegion: 'Tamil Nadu',
      addressCountry: 'IN',
      streetAddress: 'Trichy Road, Sulur, Coimbatore',
    },
    url: window.location.origin,
  }), []);

  const scrollReviews = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(260, el.clientWidth * 0.85);
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: dir * step, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <>
      <Seo
        path="/"
        description={`RVSCAS Tech Space is the official innovation portal of the ${DEPT}, ${COLLEGE}, ${LOCATION}.`}
        jsonLd={jsonLd}
      />

      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <div className="hero-kicker">
              <span className="hero-dot" aria-hidden="true" />
              <span>{DEPT} · {COLLEGE}</span>
            </div>

            <h1
              onMouseEnter={() => setHeroPaused(true)}
              onMouseLeave={() => setHeroPaused(false)}
              onFocus={() => setHeroPaused(true)}
              onBlur={() => setHeroPaused(false)}
            >
              Student Code.<br />
              <RotatingText words={HERO_PHRASES} interval={3000} paused={heroPaused} />
            </h1>

            <p className="hero-lead">
              An engineering showcase of Google Play releases, applied research, and full-stack software crafted in Sulur, Coimbatore.
            </p>

            <div className="hero-actions">
              <Link to="/apps" className="btn amber hero-btn-main">
                <Icons.Smartphone size={17} /> Explore Play Store Apps <Icons.ArrowRight size={17} />
              </Link>
              <Link to="/submit-idea" className="btn ghost on-dark">
                <Icons.Lightbulb size={17} /> Pitch an Idea
              </Link>
            </div>

            <div className="hero-links-inline" aria-label="Quick directory links">
              <span className="hero-highlight">
                <Icons.Award size={14} /> Built by MCA Students
              </span>
              <span className="hero-sep" aria-hidden="true">·</span>
              <Link to="/projects">Projects</Link>
              <span className="hero-sep" aria-hidden="true">·</span>
              <Link to="/faculty">Faculty</Link>
              <span className="hero-sep" aria-hidden="true">·</span>
              <Link to="/events">Events</Link>
            </div>
          </div>

          <div className="hero-deck" aria-label="Interactive Google Play app preview">
            <div className="deck-chrome">
              <span className="deck-status">
                <span className="deck-pulse" aria-hidden="true" />
                Live on Google Play{appsList.length ? ` · ${appsList.length} Apps` : ''}
              </span>
              <Link to="/apps" className="deck-all-link">
                View all <Icons.ArrowRight size={13} />
              </Link>
            </div>

            {appsList.length > 0 ? (
              <>
                <div className="deck-tabs" role="tablist" aria-label="Select student app">
                  {appsList.map((app, idx) => (
                    <button
                      key={app._id}
                      type="button"
                      role="tab"
                      aria-selected={idx === activeAppIdx}
                      className={`deck-tab${idx === activeAppIdx ? ' on' : ''}`}
                      onClick={() => setActiveAppIdx(idx)}
                    >
                      {app.name}
                    </button>
                  ))}
                </div>

                {selectedApp && (
                  <div className="deck-stage" role="tabpanel">
                    <div className="deck-app-head">
                      <AppIcon app={selectedApp} i={activeAppIdx} />
                      <div style={{ minWidth: 0 }}>
                        <h2 className="deck-app-title">{selectedApp.name}</h2>
                        {selectedApp.tagline && <p className="deck-app-tag">{selectedApp.tagline}</p>}
                      </div>
                    </div>

                    {selectedApp.description && (
                      <p className="deck-app-desc">
                        {selectedApp.description.length > 130
                          ? `${selectedApp.description.slice(0, 130)}…`
                          : selectedApp.description}
                      </p>
                    )}

                    <div className="deck-app-foot">
                      <div className="deck-meta-pills">
                        {selectedApp.developers?.length > 0 && (
                          <span className="deck-pill">By {selectedApp.developers.join(', ')}</span>
                        )}
                        {selectedApp.downloads && <span className="deck-pill">{selectedApp.downloads}</span>}
                      </div>
                      {safeUrl(selectedApp.playStoreUrl) && (
                        <a
                          href={safeUrl(selectedApp.playStoreUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn amber small"
                        >
                          Google Play <Icons.ExternalLink size={14} />
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="deck-fallback">
                <img
                  src="/hero-innovation.png"
                  alt="3D isometric Tech Space illustration with glowing amber globe and AI panels"
                  width={1024}
                  height={764}
                  decoding="async"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="track-band">
        <div className="container">
          <div className="track-scroll" role="navigation" aria-label="Technical engineering tracks">
            <span className="track-label">FOCUS TRACKS</span>
            {TRACKS.map(({ label, cat }) => (
              <Link key={cat} to={`/projects?category=${encodeURIComponent(cat)}`} className="track-pill">
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {(apps.loading || apps.error || appsList.length > 0) && (
        <section className="section">
          <div className="container">
            <Reveal>
              <div className="section-head">
                <div>
                  <span className="section-overline">Production Releases</span>
                  <h2 className="section-title">Published on Google Play</h2>
                  <p className="section-sub">
                    Every app below was architected, tested, and launched to Android users by MCA student developers.
                  </p>
                </div>
                <Link to="/apps" className="btn amber">
                  All {appsList.length ? `${appsList.length} ` : ''}Play Store Apps <Icons.ArrowRight size={16} />
                </Link>
              </div>

              <Loader loading={apps.loading} error={apps.error} onRetry={apps.reload} count={3}>
                <div className="apps-bento">
                  {leadApp && (
                    <article className="app-feature-card">
                      <div className="app-feature-top">
                        <AppIcon app={leadApp} i={0} />
                        <div>
                          <span className="tag amber" style={{ marginBottom: 6 }}>Featured Release</span>
                          <h3>{leadApp.name}</h3>
                          {leadApp.tagline && <p className="muted" style={{ margin: 0 }}>{leadApp.tagline}</p>}
                        </div>
                      </div>

                      {leadApp.description && <p className="app-feature-desc">{leadApp.description}</p>}

                      <div className="row" style={{ gap: 8 }}>
                        {Number(leadApp.rating) > 0 ? (
                          <span className="tag amber"><Stars value={leadApp.rating} /> {leadApp.rating}</span>
                        ) : (
                          <span className="tag ok">Google Play Store</span>
                        )}
                        {leadApp.downloads && <span className="tag">{leadApp.downloads}</span>}
                      </div>

                      <div className="app-feature-foot">
                        {leadApp.developers?.length > 0 && (
                          <span className="muted" style={{ fontSize: '0.88rem' }}>
                            Developer: <b>{leadApp.developers.join(', ')}</b>
                          </span>
                        )}
                        {safeUrl(leadApp.playStoreUrl) && (
                          <a
                            href={safeUrl(leadApp.playStoreUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn"
                          >
                            <Icons.Smartphone size={16} /> Install App <Icons.ExternalLink size={14} />
                          </a>
                        )}
                      </div>
                    </article>
                  )}

                  <div className="apps-compact-list">
                    {secondaryApps.map((app, idx) => (
                      <article className="app-row-card" key={app._id}>
                        <AppIcon app={app} i={idx + 1} />
                        <div className="app-row-info">
                          <h3>{app.name}</h3>
                          <p>{app.tagline || app.description || 'Android mobile release'}</p>
                          {app.developers?.length > 0 && (
                            <small>By {app.developers.join(', ')}</small>
                          )}
                        </div>
                        {safeUrl(app.playStoreUrl) && (
                          <a
                            href={safeUrl(app.playStoreUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn small secondary app-row-btn"
                            aria-label={`Open ${app.name} on Google Play`}
                          >
                            Play Store <Icons.ExternalLink size={13} />
                          </a>
                        )}
                      </article>
                    ))}
                  </div>
                </div>
              </Loader>
            </Reveal>
          </div>
        </section>
      )}

      <section className="section alt">
        <div className="container">
          <Reveal>
            <div className="dept-swiss">
              <div className="dept-statement">
                <span className="section-overline">RVS College of Arts and Science</span>
                <h2 className="dept-headline">Engineered in Sulur.<br />Built for Real Users.</h2>
                <p className="muted" style={{ fontSize: '1.02rem' }}>
                  Inside the {DEPT}, postgraduate students move beyond coursework—shipping production mobile applications, full-stack platforms, and applied research guided by experienced faculty mentors.
                </p>

                <div className="swiss-figures">
                  <Link to="/apps" className="swiss-fig">
                    <b><AnimatedCounter value={s ? s.apps : appsList.length || 5} /></b>
                    <span>Google Play Apps</span>
                  </Link>
                  <Link to="/faculty" className="swiss-fig">
                    <b><AnimatedCounter value={s ? s.faculty : 5} /></b>
                    <span>Faculty Mentors</span>
                  </Link>
                  {s && s.projects > 0 && (
                    <Link to="/projects" className="swiss-fig">
                      <b><AnimatedCounter value={s.projects} /></b>
                      <span>Student Projects</span>
                    </Link>
                  )}
                </div>

                <div className="row" style={{ marginTop: 20 }}>
                  <Link to="/faculty" className="btn">Faculty Directory <Icons.ArrowRight size={16} /></Link>
                  <Link to="/contact" className="btn secondary">Campus &amp; Contact</Link>
                </div>
              </div>

              <div className="dept-pillars-col">
                <article className="pillar-panel">
                  <div className="pillar-head">
                    <Icons.Eye size={18} />
                    <h3>Vision</h3>
                  </div>
                  <p className="muted">
                    To be a leading centre for practical software engineering and applied innovation in computer applications.
                  </p>
                </article>
                <article className="pillar-panel">
                  <div className="pillar-head">
                    <Icons.Target size={18} />
                    <h3>Mission</h3>
                  </div>
                  <p className="muted">
                    To mentor, equip, and empower MCA students to design and deliver reliable real-world software solutions.
                  </p>
                </article>
                <Link to="/submit-idea" className="pillar-cta-tile">
                  <div>
                    <b>Idea Incubation &amp; Tracker</b>
                    <span>Have a concept? Submit online &amp; track mentor feedback step by step.</span>
                  </div>
                  <Icons.ArrowRight size={20} />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <Reveal>
            <div className="section-head">
              <div>
                <span className="section-overline">Build Workflow</span>
                <h2 className="section-title">How Tech Space Works</h2>
              </div>
              <Link to="/submit-idea" className="btn small secondary">Start a submission <Icons.ArrowRight size={15} /></Link>
            </div>

            <div className="process-rail">
              {JOURNEY.map(({ step, title, text }) => (
                <article className="process-step" key={step}>
                  <span className="process-num">{step}</span>
                  <h3>{title}</h3>
                  <p className="muted">{text}</p>
                </article>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {featuredList.length > 0 && (
        <section className="section alt">
          <div className="container">
            <Reveal>
              <div className="section-head">
                <div>
                  <span className="section-overline">Academic Showcase</span>
                  <h2 className="section-title">Featured Student Projects</h2>
                </div>
                <Link to="/projects" className="btn small secondary">View all projects <Icons.ArrowRight size={15} /></Link>
              </div>
              <div className="grid">
                {featuredList.slice(0, 3).map((p, i) => (
                  <Link to={`/projects/${p._id}`} key={p._id} className="card hover" style={{ color: 'inherit', textDecoration: 'none' }}>
                    <Thumb text={p.title} src={p.image} i={i} alt={p.title} />
                    <div className="body">
                      <div className="row" style={{ gap: 6 }}>
                        <span className="tag amber">{p.category}</span>
                        <span className="tag">{p.type}</span>
                      </div>
                      <h3>{p.title}</h3>
                      <p className="muted">{p.description?.length > 96 ? `${p.description.slice(0, 96)}…` : p.description}</p>
                      <div style={{ marginTop: 'auto' }}>
                        <Tags items={(p.techStack || []).slice(0, 4)} />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {reviews.length > 0 && (
        <section className={`section${featuredList.length > 0 ? '' : ' alt'}`}>
          <div className="container">
            <Reveal>
              <div className="section-head">
                <div>
                  <span className="section-overline">Feedback</span>
                  <h2 className="section-title">Student Voices</h2>
                  <p className="section-sub">
                    Average rating {feedback.data?.average || '–'} / 5 from {feedback.data?.count || 0} verified reviews.
                  </p>
                </div>
                <div className="row" style={{ gap: 8 }}>
                  {reviews.length > 1 && (
                    <div className="reviews-nav-btns">
                      <button type="button" className="btn small secondary" onClick={() => scrollReviews(-1)} aria-label="Scroll reviews left">
                        <Icons.ChevronLeft size={16} />
                      </button>
                      <button type="button" className="btn small secondary" onClick={() => scrollReviews(1)} aria-label="Scroll reviews right">
                        <Icons.ChevronRight size={16} />
                      </button>
                    </div>
                  )}
                  <Link to="/feedback" className="btn small ghost">Share feedback</Link>
                </div>
              </div>
              <div
                ref={trackRef}
                className="reviews-track"
                role="region"
                aria-label="Student testimonials"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight') scrollReviews(1);
                  else if (e.key === 'ArrowLeft') scrollReviews(-1);
                }}
              >
                {reviews.slice(0, 6).map((f) => (
                  <article className="card review-slide" key={f._id}>
                    <div className="body">
                      <Stars value={f.rating} />
                      <p style={{ fontStyle: 'italic', marginBlock: '4px 12px' }}>“{f.message}”</p>
                      <div className="row nowrap" style={{ marginTop: 'auto' }}>
                        <Avatar name={f.name} />
                        <div style={{ minWidth: 0 }}>
                          <b>{f.name}</b>
                          <div className="muted" style={{ fontSize: '0.85rem' }}>{f.batch || 'MCA Student'}</div>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </Reveal>
          </div>
        </section>
      )}

      <section className={`section${featuredList.length > 0 && reviews.length > 0 ? ' alt' : reviews.length > 0 || featuredList.length > 0 ? '' : ' alt'}`}>
        <div className="container">
          <Reveal>
            <div className="cta-band">
              <div>
                <span className="eyebrow" style={{ marginBottom: 12 }}><Icons.Lightbulb size={14} /> Ready to Build?</span>
                <h2 style={{ color: '#fff', fontSize: 'var(--text-2xl)', marginBottom: 8 }}>
                  Have an idea? Build it with MCA faculty mentors.
                </h2>
                <p style={{ color: '#f2e0e0', margin: 0 }}>
                  Submit your project proposal online, track review notes, and launch on RVSCAS Tech Space.
                </p>
              </div>
              <div className="row">
                <Link to="/submit-idea" className="btn amber">
                  <Icons.Lightbulb size={17} /> Submit Your Idea
                </Link>
                <Link to="/apps" className="btn ghost on-dark">
                  <Icons.Smartphone size={17} /> Play Store Apps
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
