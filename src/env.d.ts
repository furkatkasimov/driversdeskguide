/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Public address of the site, without a trailing slash. Used for canonical and Open Graph URLs. */
  readonly VITE_SITE_URL: string;
  /** Lead capture form the "Compare rates" buttons link to. */
  readonly VITE_LEAD_FORM_URL: string;
  /** Fixed cuid value added to every lead form link. */
  readonly VITE_LEAD_CUID: string;
  /** utm_source added to every lead form link. */
  readonly VITE_LEAD_UTM_SOURCE: string;
  /** utm_medium added to every lead form link. */
  readonly VITE_LEAD_UTM_MEDIUM: string;
  /** Name of the query parameter that carries the ZIP code to the lead form. */
  readonly VITE_LEAD_ZIP_PARAM: string;
  /** Endpoint the contact form posts JSON to. Empty means the form is not connected yet. */
  readonly VITE_CONTACT_ENDPOINT: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
