/**
 * Builds the links from the guides to the lead capture form.
 *
 * Every link gets four fixed parameters (cuid, utm_source, utm_medium and
 * utm_campaign). Every other parameter the visitor arrived with is passed
 * through unchanged, so click IDs and sub IDs from the ad reach the form.
 *
 * Parameters are kept in sessionStorage for the rest of the visit, so a visitor
 * who lands on one page and then opens another still carries them.
 */

const STORAGE_KEY = 'driversdesk:visit-params';
const FIXED_KEYS: readonly string[] = ['cuid', 'utm_source', 'utm_medium', 'utm_campaign'];

function readStored(): URLSearchParams {
  try {
    return new URLSearchParams(window.sessionStorage.getItem(STORAGE_KEY) ?? '');
  } catch {
    return new URLSearchParams();
  }
}

function writeStored(params: URLSearchParams): void {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, params.toString());
  } catch {
    // Storage can be blocked (private mode, strict settings). Links still work with this page's parameters.
  }
}

/**
 * Returns the visitor's parameters: those saved earlier in this visit, with
 * any parameter in the current address replacing an earlier value of the same name.
 */
export function captureVisitParams(search: string = window.location.search): URLSearchParams {
  const merged = readStored();
  const current = new URLSearchParams(search);
  const keys = new Set(current.keys());
  for (const key of keys) {
    merged.delete(key);
    for (const value of current.getAll(key)) {
      merged.append(key, value);
    }
  }
  writeStored(merged);
  return merged;
}

/** Builds the lead form address for one campaign, adding the visitor's parameters. */
export function buildLeadUrl(campaign: string, visitParams: URLSearchParams): string {
  const url = new URL(import.meta.env.VITE_LEAD_FORM_URL);
  url.search = '';
  url.searchParams.set('cuid', import.meta.env.VITE_LEAD_CUID);
  url.searchParams.set('utm_source', import.meta.env.VITE_LEAD_UTM_SOURCE);
  url.searchParams.set('utm_medium', import.meta.env.VITE_LEAD_UTM_MEDIUM);
  url.searchParams.set('utm_campaign', campaign);
  for (const [key, value] of visitParams) {
    if (!FIXED_KEYS.includes(key)) {
      url.searchParams.append(key, value);
    }
  }
  return url.toString();
}

/**
 * Updates every <a data-lead-link> on the page. The campaign comes from the
 * link's data-campaign, or else from <body data-campaign>.
 */
export function initLeadLinks(root: ParentNode = document): void {
  const links = root.querySelectorAll<HTMLAnchorElement>('a[data-lead-link]');
  if (links.length === 0) {
    return;
  }
  const visitParams = captureVisitParams();
  for (const link of links) {
    const campaign = link.dataset.campaign ?? document.body.dataset.campaign;
    if (campaign) {
      link.href = buildLeadUrl(campaign, visitParams);
    }
  }
}

