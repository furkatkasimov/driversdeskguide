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

function showZipError(form: HTMLFormElement, input: HTMLInputElement, message: string): void {
  const error = form.querySelector<HTMLElement>('[data-zip-error]');
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
  if (error) {
    error.textContent = message;
    error.hidden = message === '';
  }
}

/**
 * ZIP code forms (<form data-lead-form>). Without JavaScript they submit as a
 * normal GET form with hidden cuid/utm_* fields. With JavaScript they check the
 * ZIP code and send the visitor to the same address as the lead links, with
 * the visitor's parameters and the ZIP code added.
 */
export function initLeadForms(root: ParentNode = document): void {
  const forms = root.querySelectorAll<HTMLFormElement>('form[data-lead-form]');
  for (const form of forms) {
    const input = form.querySelector<HTMLInputElement>('input[data-zip]');
    if (!input) {
      continue;
    }
    form.noValidate = true;
    input.addEventListener('input', () => {
      input.value = input.value.replace(/\D/g, '').slice(0, 5);
      if (input.getAttribute('aria-invalid') === 'true' && /^\d{5}$/.test(input.value)) {
        showZipError(form, input, '');
      }
    });
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const zip = input.value.trim();
      if (!/^\d{5}$/.test(zip)) {
        showZipError(form, input, 'Please enter your 5-digit ZIP code.');
        input.focus();
        return;
      }
      showZipError(form, input, '');
      const campaign = form.dataset.campaign ?? document.body.dataset.campaign ?? '';
      const url = new URL(buildLeadUrl(campaign, captureVisitParams()));
      url.searchParams.set(import.meta.env.VITE_LEAD_ZIP_PARAM, zip);
      window.location.assign(url.toString());
    });
  }
}
