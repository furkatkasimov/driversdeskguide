import { captureVisitParams } from '../lead-link/lead-link';

function normalizePath(path: string): string {
  const trimmed = path.replace(/\/index(\.html)?$/, '/').replace(/\.html$/, '');
  return trimmed.length > 1 ? trimmed.replace(/\/$/, '') : '/';
}

/** Marks the link to the current page in the main navigation and the footer. */
function markCurrentLinks(): void {
  const here = normalizePath(window.location.pathname);
  const links = document.querySelectorAll<HTMLAnchorElement>('.site-nav a, .site-footer__columns a, .more-guides a');
  for (const link of links) {
    if (normalizePath(new URL(link.href).pathname) === here) {
      link.setAttribute('aria-current', 'page');
    }
  }
}

function setYear(): void {
  const year = String(new Date().getFullYear());
  for (const element of document.querySelectorAll<HTMLElement>('[data-year]')) {
    element.textContent = year;
  }
}

/** Shared start-up for every page. */
export function initSite(): void {
  captureVisitParams();
  markCurrentLinks();
  setYear();
}
