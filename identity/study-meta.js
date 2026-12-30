'use strict';
(() => {
  const root = document.documentElement;
  const initial = root.lang;
  const title = document.querySelector('title[data-title-en]');
  const description = document.querySelector('meta[name="description"]');
  const image = document.querySelector('meta[property="og:image:alt"]');
  const canonical = document.querySelector('link[rel="canonical"]');
  const locales = {en: 'en_US', es: 'es_ES'};
  const variants = {};
  for (const lang of ['en', 'es']) {
    variants[lang] = {
      url: document.querySelector('link[rel="alternate"][hreflang="' + lang + '"]').href,
      title: title.getAttribute('data-title-' + lang),
      description: description.getAttribute('data-description-' + lang) || description.content,
      alt: image.getAttribute('data-alt-' + lang) || image.content
    };
  }

  function apply(lang) {
    const variant = variants[lang];
    if (!variant) return;
    if (document.title !== variant.title) document.title = variant.title;
    canonical.href = variant.url;
    description.content = variant.description;
    const set = (key, value) => {
      document.querySelector('meta[property="og:' + key + '"]').content = value;
    };
    set('url', variant.url);
    set('locale', locales[lang]);
    set('locale:alternate', locales[lang === 'es' ? 'en' : 'es']);
    for (const key of ['title', 'description', 'image:alt']) {
      const value = key === 'image:alt' ? variant.alt : variant[key];
      set(key, value);
      document.querySelector('meta[name="twitter:' + key + '"]').content = value;
    }
  }

  // Keep the experiment's parameters and fragment in the address bar.
  const requested = new URLSearchParams(location.search).get('lang');
  const lang = requested === 'en' || requested === 'es' ? requested : initial;
  root.lang = lang;
  apply(lang);
  document.querySelectorAll('[data-study-overview] [lang]').forEach(node => {
    node.hidden = node.lang !== lang;
  });

  // Interactive views may set their own title when they initialise.
  document.addEventListener('DOMContentLoaded', () => {
    apply(root.lang);
    const toggle = document.getElementById('lang');
    if (toggle) toggle.addEventListener('click', () => apply(root.lang));
  }, {once: true});
})();
