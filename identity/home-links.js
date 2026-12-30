'use strict';
// Preserve explicit filenames when opening an extracted archive.
if (location.origin === 'https://mule-m.org') {
  document.addEventListener('DOMContentLoaded', () => {
    for (const link of document.querySelectorAll('a[href^="index.html"]')) {
      const url = new URL(link.href);
      if (url.pathname === '/index.html') link.href = '/' + url.search + url.hash;
    }
  }, {once: true});
}
