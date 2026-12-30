'use strict';
function languageLinks() {
 for (const link of document.querySelectorAll('nav a[hreflang]')) {
  const url = new URL(link.href);
  url.search = location.search;
  url.searchParams.delete('lang');
  url.hash = location.hash;
  link.href = url.href;
 }
}
languageLinks();
window.addEventListener('hashchange', languageLinks);
window.addEventListener('pageshow', languageLinks);
