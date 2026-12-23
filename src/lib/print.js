/** Prints just one element, on the same page (reliable on iPhone Safari, no pop-ups). */
export function printNode(node, { landscape = false, css = '' } = {}) {
  if (!node) return;
  document.getElementById('print-root')?.remove();
  const root = document.createElement('div');
  root.id = 'print-root';
  root.appendChild(node.cloneNode(true));
  const style = document.createElement('style');
  style.textContent = `@page{size:A4 ${landscape ? 'landscape' : 'portrait'};margin:${landscape ? '0' : '14mm'}}${css}`;
  root.appendChild(style);
  document.body.appendChild(root);
  const done = () => { root.remove(); removeEventListener('afterprint', done); };
  addEventListener('afterprint', done);
  setTimeout(done, 60000);
  window.print();
}

export const isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
