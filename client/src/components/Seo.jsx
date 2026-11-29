import { useEffect } from 'react';

const SITE = 'RVSCAS Tech Space';
const DEFAULT_DESC = 'Innovation portal of the Department of MCA, RVS College of Arts and Science, Sulur, Coimbatore.';

function setMeta(attr, key, val) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', val);
}

export function Seo({ title, description = DEFAULT_DESC, path = '/', jsonLd }) {
  useEffect(() => {
    const fullTitle = title ? `${title} | ${SITE}` : `${SITE} — Department of MCA Innovation Portal`;
    document.title = fullTitle;
    const url = `${window.location.origin}${path}`;
    setMeta('name', 'description', description);
    setMeta('property', 'og:title', fullTitle);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', url);
    setMeta('name', 'twitter:title', fullTitle);
    setMeta('name', 'twitter:description', description);

    let canon = document.head.querySelector('link[rel="canonical"]');
    if (!canon) {
      canon = document.createElement('link');
      canon.setAttribute('rel', 'canonical');
      document.head.appendChild(canon);
    }
    canon.setAttribute('href', url);

    const scriptId = 'ds-jsonld';
    const prev = document.getElementById(scriptId);
    if (prev) prev.remove();
    if (jsonLd) {
      const s = document.createElement('script');
      s.id = scriptId;
      s.type = 'application/ld+json';
      s.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(s);
    }
    return () => {
      const el = document.getElementById(scriptId);
      if (el) el.remove();
    };
  }, [title, description, path, jsonLd]);

  return null;
}
