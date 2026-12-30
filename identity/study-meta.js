'use strict';
(() => {
  // The head and the initial text already belong to this edition.
  const other = document.documentElement.lang === 'es' ? 'en' : 'es';
  const alternate = document.querySelector('link[rel="alternate"][hreflang="' + other + '"]');
  const filename = new URL(alternate.href).pathname.split('/').pop();
  if (!/^[a-z0-9-]+\.html$/.test(filename)) return;
  const sibling = new URL(filename, location.href);

  // Older links carry their language in the query, including in extracted archives.
  if (new URLSearchParams(location.search).get('lang') === other) {
    sibling.search = location.search;
    sibling.hash = location.hash;
    location.replace(sibling.href);
    return;
  }

  // The ST and Gx controls rebuild their switch link as the experiment changes.
  // Keep the entire selection, including the fragment, on the sibling page.
  document.addEventListener('DOMContentLoaded', () => {
    const link = document.getElementById('lng') || document.getElementById('language');
    if (!link) return;
    link.hreflang = other;
    function sync() {
      sibling.search = link.search;
      sibling.searchParams.delete('lang');
      sibling.hash = location.hash;
      if (link.href !== sibling.href) link.href = sibling.href;
    }
    sync();
    new MutationObserver(sync).observe(link, {attributes: true, attributeFilter: ['href']});
    window.addEventListener('hashchange', sync);
    window.addEventListener('pageshow', sync);
  }, {once: true});
})();
