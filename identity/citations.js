'use strict';
for (const button of document.querySelectorAll('button[data-reference]')) {
 const name = button.dataset.reference;
 const source = document.getElementById('citation-' + name);
 const status = document.getElementById('copied-' + name);
 button.addEventListener('click', () => clip(source.textContent, status));
 button.hidden = false;
}
