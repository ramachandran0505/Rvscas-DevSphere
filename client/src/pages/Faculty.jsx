import { useMemo, useState } from 'react';
import { useFetch } from '../api';
import { Avatar, Empty, Loader, PageHero } from '../components/Common';
import { Icons } from '../components/Icons';
import { Seo } from '../components/Seo';

export default function Faculty() {
  const { data, loading, error, reload } = useFetch('/faculty');
  const [q, setQ] = useState('');

  const items = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return data || [];
    return (data || []).filter((f) =>
      `${f.name} ${f.designation || ''} ${f.qualification || ''} ${f.specialization || ''}`.toLowerCase().includes(term)
    );
  }, [data, q]);

  return (
    <>
      <Seo
        title="Faculty & Mentors"
        path="/faculty"
        description="Meet the Department of MCA faculty mentors guiding student projects and research at RVSCAS."
      />
      <PageHero
        title="Faculty & Mentors"
        subtitle="Experienced mentors guiding student projects, research, and technical clubs."
      />
      <div className="container section">
        <div className="field" style={{ maxWidth: 420 }}>
          <label htmlFor="fac-search" className="sr-only">Search faculty</label>
          <input
            id="fac-search"
            type="search"
            inputMode="search"
            enterKeyHint="search"
            placeholder="Filter by name, designation, or specialization…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>

        <Loader loading={loading} error={error} onRetry={reload}>
          {!items.length ? (
            <Empty title="No faculty found" text="Try a different search keyword." />
          ) : (
            <div className="grid">
              {items.map((f) => (
                <article className="card hover" key={f._id}>
                  <div className="body">
                    <div className="row nowrap">
                      <Avatar name={f.name.replace(/^(Dr|Prof|Mrs|Mr)\.?\s*/i, '')} src={f.photo} />
                      <div style={{ minWidth: 0 }}>
                        <h3>{f.name}</h3>
                        <span className="muted" style={{ fontSize: '0.88rem' }}>{f.designation}</span>
                      </div>
                    </div>
                    {f.qualification && (
                      <p style={{ margin: '6px 0 0', fontSize: '0.92rem' }}>
                        <b>Qualification:</b> <span className="muted">{f.qualification}</span>
                      </p>
                    )}
                    {f.specialization && (
                      <p style={{ margin: 0, fontSize: '0.92rem' }}>
                        <b>Specialization:</b> <span className="muted">{f.specialization}</span>
                      </p>
                    )}
                    <div className="stack" style={{ gap: 6, marginTop: 'auto', paddingTop: 6 }}>
                      {f.email && (
                        <a href={`mailto:${f.email}`} className="row" style={{ gap: 6, fontSize: '0.9rem' }}>
                          <Icons.Mail size={15} /> {f.email}
                        </a>
                      )}
                      {f.phone && (
                        <a href={`tel:${f.phone}`} className="row" style={{ gap: 6, fontSize: '0.9rem' }}>
                          <Icons.Phone size={15} /> {f.phone}
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </Loader>
      </div>
    </>
  );
}
