import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useFetch } from '../api';
import { AppIcon, COLLEGE, DEPT, LOCATION, Loader, Reveal, safeUrl, Stars, Tags, Thumb, Avatar } from '../components/Common';
import { Icons } from '../components/Icons';
import RotatingText from '../components/RotatingText';
import { Seo } from '../components/Seo';

const HERO_PHRASES = [
  'Real-World Solutions',
  'Production Mobile Apps',
  'Applied AI & Web Systems',
  'Digital Innovation',
];

const FOCUS_AREAS = [
  'Web',
  'AI/ML',
  'Mobile',
  'IoT',
  'Cloud',
  'Cybersecurity',
  'Data Science',
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Submit Your Idea',
    text: 'Share the problem, solution approach, and tech stack to get a trackable Idea ID.',
    Icon: Icons.Lightbulb,
  },
  {
    step: '02',
    title: 'Faculty Review',
    text: 'MCA mentors evaluate feasibility and share structured guidance in your tracker.',
    Icon: Icons.Shield,
  },
  {
    step: '03',
    title: 'Mentored Build',
    text: 'Build and refine your software in campus labs alongside dedicated faculty mentors.',
    Icon: Icons.Code,
  },
  {
    step: '04',
    title: 'Publish & Showcase',
    text: 'Ship finished applications and Google Play releases for peers and recruiters.',
    Icon: Icons.Sparkles,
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
    const dur = 600;
    const step = (ts) => {
      if (!start) start = ts;
      const p = Math.min(1, (ts - start) / dur);
      setDisplay(Math.round(target * (1 - (1 - p) * (1 - p))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, visible]);

  return <b ref={ref}>{value === null || value === undefined ? '–' : display}</b>;
}

export default function Home() {
  const stats = useFetch('/stats');
  const featured = useFetch('/projects?featured=true');
  const apps = useFetch('/apps');
  const feedback = useFetch('/feedback');

  const [heroPaused, setHeroPaused] = useState(false);
  const trackRef = useRef(null);

  const s = stats.data;
  const featuredList = featured.data || [];
  const appsList = apps.data || [];
  const reviews = feedback.data?.items || [];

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

  const quickPillars = [
    {
      key: 'apps',
      to: '/apps',
      Icon: Icons.Smartphone,
      value: s ? s.apps : null,
      label: 'Google Play Apps',
      sub: 'Live student releases',
      featured: true,
    },
    {
      key: 'faculty',
      to: '/faculty',
      Icon: Icons.Users,
      value: s ? s.faculty : null,
      label: 'Faculty Mentors',
      sub: 'Department guidance',
    },
    {
      key: 'projects',
      to: '/projects',
      Icon: Icons.Folder,
      value: s && s.projects > 0 ? s.projects : null,
      titleFallback: 'MCA Archive',
      label: 'Student Projects',
      sub: 'Web, AI/ML & IoT',
    },
    {
      key: 'ideas',
      to: '/submit-idea',
      Icon: Icons.Lightbulb,
      titleFallback: 'Idea Hub',
      label: 'Submit & Track',
      sub: 'Pitch project concepts',
    },
  ];

  return (
    <>
      <Seo
        path="/"
        description={`RVSCAS Tech Space is the official innovation portal of the ${DEPT}, ${COLLEGE}, ${LOCATION}.`}
        jsonLd={jsonLd}
      />

      <section className="hero">
        <div className="hero-grid" aria-hidden="true" />
        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="eyebrow">
              <Icons.Code size={14} /> {DEPT} · {COLLEGE}
            </span>
            <h1
              onMouseEnter={() => setHeroPaused(true)}
              onMouseLeave={() => setHeroPaused(false)}
              onFocus={() => setHeroPaused(true)}
              onBlur={() => setHeroPaused(false)}
            >
              Turning Student Ideas Into{' '}
              <RotatingText words={HERO_PHRASES} interval={3000} paused={heroPaused} />
            </h1>
            <p className="hero-lead">
              Official MCA engineering portal showcasing Google Play mobile apps, applied research, and full-stack software{' '}
              <span className="hero-lead-accent">built by MCA students</span> under faculty mentorship.
            </p>

            <div className="hero-actions">
              <Link to="/apps" className="btn amber hero-btn-main">
                <Icons.Smartphone size={17} /> Google Play Apps <Icons.ArrowRight size={17} />
              </Link>
              <Link to="/projects" className="btn hero-apps-btn">
                <Icons.Folder size={17} /> Explore Projects
              </Link>
              <Link to="/submit-idea" className="btn ghost on-dark">
                <Icons.Lightbulb size={17} /> Submit Idea
              </Link>
            </div>

            <div className="hero-trust">
              <span className="hero-highlight">
                <Icons.Award size={14} /> Built by MCA Students
              </span>
              <span>{LOCATION} · Tamil Nadu</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-visual-card">
              <div className="hero-visual-glow" aria-hidden="true" />
              <img
                src="/hero-innovation.png"
                alt="3D isometric Tech Space illustration with glowing amber globe, code panels, and connected AI network nodes"
                width={1024}
                height={764}
                decoding="async"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="metrics-band">
        <div className="container">
          <nav className="stats-pillars" aria-label="Portal quick access" aria-live="polite">
            {quickPillars.map(({ key, to, Icon, value, titleFallback, label, sub, featured: isFeatured }) => (
              <Link key={key} to={to} className={`stat pillar-card${isFeatured ? ' stat-featured' : ''}`}>
                <div className="stat-ico" aria-hidden="true"><Icon size={20} /></div>
                <div className="pillar-meta">
                  {value !== undefined && value !== null ? (
                    <AnimatedCounter value={value} />
                  ) : (
                    <b className="pillar-title">{titleFallback || 'Explore'}</b>
                  )}
                  <span className="pillar-label">{label}</span>
                  <small className="pillar-sub">{sub}</small>
                </div>
              </Link>
            ))}
          </nav>
        </div>
      </div>

      {(apps.loading || apps.error || appsList.length > 0) && (
        <section className="section">
          <div className="container">
            <Reveal>
              <div className="section-head">
                <div>
                  <span className="section-overline">Google Play Store</span>
                  <h2 className="section-title">Google Play Applications</h2>
                  <p className="section-sub">
                    Production mobile apps designed, built, and published by MCA student developers.
                  </p>
                </div>
                <Link to="/apps" className="btn amber">
                  View All Apps {appsList.length ? `(${appsList.length})` : ''} <Icons.ArrowRight size={16} />
                </Link>
              </div>

              <Loader loading={apps.loading} error={apps.error} onRetry={apps.reload} count={3}>
                <div className="grid">
                  {appsList.slice(0, 3).map((a, i) => (
                    <article className="card hover" key={a._id}>
                      <div className="body">
                        <div className="row nowrap" style={{ alignItems: 'center' }}>
                          <AppIcon app={a} i={i} />
                          <div style={{ minWidth: 0 }}>
                            <h3>{a.name}</h3>
                            {a.tagline && <span className="muted" style={{ fontSize: '0.88rem' }}>{a.tagline}</span>}
                          </div>
                        </div>

                        <div className="row" style={{ gap: 6 }}>
                          {Number(a.rating) > 0 ? (
                            <span className="tag amber"><Stars value={a.rating} /> {a.rating}</span>
                          ) : (
                            <span className="tag ok">Google Play</span>
                          )}
                          {a.downloads && <span className="tag">{a.downloads}</span>}
                        </div>

                        {a.developers?.length > 0 && (
                          <p className="muted" style={{ margin: 0, fontSize: '0.88rem' }}>
                            Developed by <b>{a.developers.join(', ')}</b>
                          </p>
                        )}

                        {safeUrl(a.playStoreUrl) && (
                          <div style={{ marginTop: 'auto', paddingTop: 6 }}>
                            <a className="btn small" href={safeUrl(a.playStoreUrl)} target="_blank" rel="noopener noreferrer">
                              <Icons.Smartphone size={15} /> Get on Google Play <Icons.ExternalLink size={13} />
                            </a>
                          </div>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </Loader>
            </Reveal>
          </div>
        </section>
      )}

      {featuredList.length > 0 && (
        <section className="section alt">
          <div className="container">
            <Reveal>
              <div className="section-head">
                <div>
                  <span className="section-overline">Student Builds</span>
                  <h2 className="section-title">Featured Student Projects</h2>
                  <p className="section-sub">Selected mini and major software engineering builds from recent MCA batches.</p>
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

      <section className={`section${featuredList.length > 0 ? '' : ' alt'}`}>
        <div className="container">
          <Reveal>
            <div className="section-head">
              <div>
                <span className="section-overline">Department Overview</span>
                <h2 className="section-title">Department of MCA Innovation Hub</h2>
                <p className="section-sub">Bridging postgraduate coursework with real-world product engineering and applied research.</p>
              </div>
            </div>
            <div className="bento-dept">
              <div className="panel dept-feature">
                <h3 style={{ fontSize: 'var(--text-xl)', marginBottom: 10 }}>From Classroom Labs to Production Releases</h3>
                <p>
                  Students in the {DEPT} at {COLLEGE} architect full-stack web applications, Android mobile apps, AI/ML models, and IoT prototypes guided by experienced faculty mentors.
                </p>
                <div className="domain-strip" role="navigation" aria-label="Explore project focus areas">
                  {FOCUS_AREAS.map((cat) => (
                    <Link key={cat} to={`/projects?category=${encodeURIComponent(cat)}`} className="chip domain-chip">
                      {cat}
                    </Link>
                  ))}
                </div>
                <div className="row" style={{ marginTop: 'auto' }}>
                  <Link to="/faculty" className="btn">Meet Faculty Mentors <Icons.ArrowRight size={16} /></Link>
                  <Link to="/contact" className="btn secondary">Campus &amp; Contact</Link>
                </div>
              </div>
              <div className="vm">
                <div className="vm-card vm-accent-primary">
                  <div className="ico-badge"><Icons.Eye size={22} /></div>
                  <div>
                    <h3>Our Vision</h3>
                    <p className="muted" style={{ margin: 0 }}>To be a leading centre for practical software engineering and applied innovation in computer applications.</p>
                  </div>
                </div>
                <div className="vm-card vm-accent-amber">
                  <div className="ico-badge"><Icons.Target size={22} /></div>
                  <div>
                    <h3>Our Mission</h3>
                    <p className="muted" style={{ margin: 0 }}>To mentor, equip, and empower MCA students to ship reliable real-world software solutions.</p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className={`section${featuredList.length > 0 ? ' alt' : ''}`}>
        <div className="container">
          <Reveal>
            <div className="section-head">
              <div>
                <span className="section-overline">Workflow</span>
                <h2 className="section-title">From Idea to Launch</h2>
                <p className="section-sub">Four structured stages connecting student proposals with faculty mentorship.</p>
              </div>
            </div>
            <div className="steps-grid">
              {HOW_IT_WORKS.map(({ step, title, text, Icon }) => (
                <article className="step-card" key={step}>
                  <div className="row between" style={{ marginBottom: 14 }}>
                    <span className="step-code">STEP {step}</span>
                    <div className="ico-badge"><Icon size={19} /></div>
                  </div>
                  <h3>{title}</h3>
                  <p className="muted" style={{ margin: 0 }}>{text}</p>
                </article>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {reviews.length > 0 && (
        <section className={`section${featuredList.length > 0 ? '' : ' alt'}`}>
          <div className="container">
            <Reveal>
              <div className="section-head">
                <div>
                  <span className="section-overline">Testimonials</span>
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

      <section className="section alt">
        <div className="container">
          <Reveal>
            <div className="cta-band">
              <div>
                <span className="eyebrow" style={{ marginBottom: 12 }}><Icons.Lightbulb size={14} /> Build With Us</span>
                <h2 style={{ color: '#fff', fontSize: 'var(--text-2xl)', marginBottom: 8 }}>
                  Ready to build your next MCA software project?
                </h2>
                <p style={{ color: '#f2e0e0', margin: 0 }}>
                  Submit your project concept in minutes, collaborate with faculty mentors, and publish your work.
                </p>
              </div>
              <div className="row">
                <Link to="/submit-idea" className="btn amber">
                  <Icons.Lightbulb size={17} /> Submit Your Idea
                </Link>
                <Link to="/apps" className="btn hero-apps-btn">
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
