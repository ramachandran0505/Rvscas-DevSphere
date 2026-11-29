import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useFetch } from '../api';
import { AppIcon, COLLEGE, DEPT, LOCATION, Empty, Loader, Reveal, safeUrl, Stars, Tags, Thumb, Avatar } from '../components/Common';
import { Icons } from '../components/Icons';
import RotatingText from '../components/RotatingText';
import { Seo } from '../components/Seo';

const HERO_PHRASES = [
  'Real-World Solutions',
  'Digital Innovation',
  "Tomorrow's Technology",
  'Digital Experiences',
  'Innovation That Matters',
];

const HOW_IT_WORKS = [
  {
    step: 1,
    title: 'Submit Idea',
    text: 'Pitch the problem, proposed solution, and preferred tech stack to receive a trackable Idea ID.',
    Icon: Icons.Lightbulb,
  },
  {
    step: 2,
    title: 'Faculty Review',
    text: 'Department mentors review feasibility, update status, and leave actionable feedback in your tracker.',
    Icon: Icons.Shield,
  },
  {
    step: 3,
    title: 'Build with a Mentor',
    text: 'Collaborate in our computing labs and iterate on your prototype with dedicated MCA faculty guidance.',
    Icon: Icons.Code,
  },
  {
    step: 4,
    title: 'Showcase on Tech Space',
    text: 'Publish your finished project or Google Play app to inspire peers, alumni, and recruiters.',
    Icon: Icons.Sparkles,
  },
];

const FAQS = [
  {
    q: 'Who can submit a project idea on Tech Space?',
    a: 'Any student of the Department of MCA at RVS College of Arts and Science can submit an idea—individual or team—for mini projects, major projects, or hackathons.',
  },
  {
    q: 'How do I track my submitted idea?',
    a: 'After submitting the form on the Submit Idea page, you receive a unique Idea ID. Enter that ID along with your email in the tracker on the same page to see live status updates and faculty notes.',
  },
  {
    q: 'Can external visitors view student projects and apps?',
    a: 'Yes! Public visitors, recruiters, and alumni can browse featured projects, Play Store apps, upcoming events, achievements, and faculty mentors without logging in.',
  },
  {
    q: 'How do faculty mentors review ideas?',
    a: 'Department faculty review submissions in the Admin portal, update status (Under Review, Approved, In Progress, Completed), and leave actionable guidance visible in the student tracker.',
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
    const dur = 750;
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
          <div>
            <span className="eyebrow"><Icons.Code size={14} /> Learn · Build · Innovate</span>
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
              Explore real-world software, Google Play apps, and applied research <span className="hero-lead-accent">built by MCA students</span> at {COLLEGE}, {LOCATION}.
            </p>
            <div className="row">
              <Link to="/projects" className="btn amber">
                Explore Projects <Icons.ArrowRight size={17} />
              </Link>
              <Link to="/apps" className="btn hero-apps-btn">
                <Icons.Smartphone size={17} /> Google Play Apps
              </Link>
              <Link to="/submit-idea" className="btn ghost on-dark">
                <Icons.Lightbulb size={17} /> Submit Your Idea
              </Link>
            </div>
            <p className="hero-trust">
              <span className="hero-highlight">Built by MCA Students</span>
              <span>{COLLEGE}, Coimbatore</span>
            </p>
          </div>

          <div className="hero-visual">
            <img
              src="/hero-innovation.png"
              alt="3D isometric Tech Space illustration with glowing amber globe, code panels, and connected AI network nodes"
              width={1024}
              height={764}
              decoding="async"
            />
          </div>
        </div>
      </section>

      <div className="container">
        <div className="stats" aria-live="polite">
          {[
            ['projects', 'Projects', Icons.Folder],
            ['apps', 'Published Apps', Icons.Smartphone],
            ['events', 'Events', Icons.Calendar],
            ['awards', 'Achievements', Icons.Trophy],
            ['alumni', 'Alumni Stories', Icons.GraduationCap],
          ].map(([k, label, Icon]) => (
            <div className="stat" key={k}>
              <div className="stat-ico" aria-hidden="true"><Icon size={20} /></div>
              <AnimatedCounter value={s ? s[k] : null} />
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>

      <section className="section">
        <div className="container">
          <Reveal>
            <div className="section-head">
              <div>
                <h2 className="section-title">About the Department</h2>
                <p className="section-sub">A hub for software engineering, applied research, and student-led innovation.</p>
              </div>
            </div>
            <div className="grid-two">
              <div className="panel">
                <p>
                  The {DEPT} at {COLLEGE} empowers postgraduate students to learn modern stacks, collaborate across teams, and ship impactful software. Under dedicated faculty guidance, students build full-stack applications, AI systems, IoT prototypes, and Google Play apps.
                </p>
                <div className="row" style={{ marginTop: 16 }}>
                  <Link to="/faculty" className="btn">Meet our faculty <Icons.ArrowRight size={16} /></Link>
                  <Link to="/contact" className="btn secondary">Visit campus</Link>
                </div>
              </div>
              <div className="vm">
                <div className="vm-card">
                  <div className="ico-badge"><Icons.Eye size={22} /></div>
                  <div>
                    <h3>Our Vision</h3>
                    <p className="muted" style={{ margin: 0 }}>To be a leading centre for technology and practical innovation in computer applications.</p>
                  </div>
                </div>
                <div className="vm-card">
                  <div className="ico-badge"><Icons.Target size={22} /></div>
                  <div>
                    <h3>Our Mission</h3>
                    <p className="muted" style={{ margin: 0 }}>To educate, mentor, and empower students to build reliable solutions that matter.</p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section alt">
        <div className="container">
          <Reveal>
            <div className="apps-spotlight">
              <div className="section-head" style={{ marginBottom: 20 }}>
                <div>
                  <span className="tag amber" style={{ marginBottom: 8 }}>
                    <Icons.Smartphone size={13} /> Live on Google Play Store
                  </span>
                  <h2 className="section-title">Google Play Applications</h2>
                  <p className="section-sub">Mobile apps designed, built, and published by our MCA student developers.</p>
                </div>
                <Link to="/apps" className="btn amber">
                  Explore All Apps {apps.data?.length ? `(${apps.data.length})` : ''} <Icons.ArrowRight size={16} />
                </Link>
              </div>
              <Loader loading={apps.loading} error={apps.error} onRetry={apps.reload} count={3}>
                {!apps.data?.length ? (
                  <Empty
                    title="Google Play Apps"
                    text="Discover mobile applications built and published by MCA students."
                    action={<Link to="/apps" className="btn amber">Open Google Play Apps</Link>}
                  />
                ) : (
                  <div className="grid">
                    {apps.data.slice(0, 3).map((a, i) => (
                      <article className="card hover" key={a._id}>
                        <div className="body">
                          <div className="row nowrap" style={{ alignItems: 'center' }}>
                            <AppIcon app={a} i={i} />
                            <div style={{ minWidth: 0 }}>
                              <h3>{a.name}</h3>
                              {a.tagline && <span className="muted" style={{ fontSize: '0.88rem' }}>{a.tagline}</span>}
                            </div>
                          </div>
                          {a.developers?.length > 0 && (
                            <p className="muted" style={{ margin: 0, fontSize: '0.88rem' }}>
                              Developed by {a.developers.join(', ')}
                            </p>
                          )}
                          <div className="row" style={{ marginTop: 'auto', paddingTop: 6 }}>
                            {safeUrl(a.playStoreUrl) && (
                              <a className="btn small" href={safeUrl(a.playStoreUrl)} target="_blank" rel="noopener noreferrer">
                                <Icons.Smartphone size={15} /> Google Play <Icons.ExternalLink size={13} />
                              </a>
                            )}
                            <Link to="/apps" className="btn small secondary">
                              View all
                            </Link>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </Loader>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <Reveal>
            <div className="section-head">
              <div>
                <h2 className="section-title">Featured Student Projects</h2>
                <p className="section-sub">Hand-picked mini and major projects from recent MCA batches.</p>
              </div>
              <Link to="/projects" className="btn small secondary">View all projects <Icons.ArrowRight size={15} /></Link>
            </div>
            <Loader loading={featured.loading} error={featured.error} onRetry={featured.reload} count={3}>
              {!featured.data?.length ? (
                <Empty
                  title="No featured projects yet"
                  text="Browse the complete project archive to see student work."
                  action={<Link to="/projects" className="btn">Explore Projects</Link>}
                />
              ) : (
                <div className="grid">
                  {featured.data.slice(0, 3).map((p, i) => (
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
              )}
            </Loader>
          </Reveal>
        </div>
      </section>

      <section className="section alt">
        <div className="container">
          <Reveal>
            <div className="section-head">
              <div>
                <h2 className="section-title">How It Works</h2>
                <p className="section-sub">From classroom spark to mentored software in four steps.</p>
              </div>
            </div>
            <div className="steps-grid">
              {HOW_IT_WORKS.map(({ step, title, text, Icon }) => (
                <article className="step-card" key={step}>
                  <div className="row between" style={{ marginBottom: 12 }}>
                    <div className="step-num" style={{ marginBottom: 0 }}>{step}</div>
                    <div className="ico-badge"><Icon size={20} /></div>
                  </div>
                  <h3>{title}</h3>
                  <p className="muted" style={{ margin: 0 }}>{text}</p>
                </article>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <Reveal>
            <div className="section-head">
              <div>
                <h2 className="section-title">What Students Say</h2>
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
            <Loader loading={feedback.loading} error={feedback.error} onRetry={feedback.reload} count={3}>
              {!reviews.length ? (
                <Empty title="No reviews published yet" text="Be the first student to share feedback!" action={<Link to="/feedback" className="btn">Give Feedback</Link>} />
              ) : (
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
              )}
            </Loader>
          </Reveal>
        </div>
      </section>

      <section className="section alt">
        <div className="container">
          <Reveal>
            <div className="section-head">
              <div>
                <h2 className="section-title">Frequently Asked Questions</h2>
                <p className="section-sub">Quick answers about projects, idea tracking, and mentoring.</p>
              </div>
            </div>
            <div className="accordion" style={{ maxWidth: 820 }}>
              {FAQS.map((item, idx) => (
                <details className="acc-item" key={item.q} open={idx === 0}>
                  <summary className="acc-summary">
                    <span>{item.q}</span>
                    <Icons.ChevronDown size={18} className="acc-chevron" />
                  </summary>
                  <div className="acc-panel">{item.a}</div>
                </details>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <Reveal>
            <div className="cta-band">
              <div>
                <span className="eyebrow" style={{ marginBottom: 12 }}><Icons.Lightbulb size={14} /> Start Building</span>
                <h2 style={{ color: '#fff', fontSize: 'var(--text-2xl)', marginBottom: 8 }}>
                  Have an idea? Turn it into your next MCA project.
                </h2>
                <p style={{ color: '#f2e0e0', margin: 0 }}>
                  Submit your concept in under two minutes, track faculty review online, and build with our mentors.
                </p>
              </div>
              <div className="row">
                <Link to="/submit-idea" className="btn amber">
                  <Icons.Lightbulb size={17} /> Submit Your Idea
                </Link>
                <Link to="/events" className="btn ghost on-dark">
                  Upcoming Events
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
