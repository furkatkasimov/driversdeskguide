# The Driver’s Desk (driversdeskguide.com)

A static marketing site of plain-English car insurance guides, published by InsureMatch.ai. Six advertorial guides each link to the InsureMatch.ai lead capture form, with supporting pages (How It Works, About Us, FAQ, Contact) and legal pages (Advertising Disclosure, Terms of Use, Privacy Policy).

Built with Vite 8, plain HTML, hand-written CSS and TypeScript. Deployed to Cloudflare Workers as static assets. There is no server code.

## Pages

| Page | URL path | HTML | Entry script | Markdown |
|---|---|---|---|---|
| Landing page (all guides) | `/` | `index.html` | `src/home.ts` | |
| Guide 1: Car Insurance Companies Hate When Drivers Do This | `/car-insurance-companies-hate-this` | `car-insurance-companies-hate-this.html` | `src/guide.ts` | |
| Guide 2: Most Drivers Have No Idea They Overpay for Car Insurance | `/signs-you-overpay-for-car-insurance` | `signs-you-overpay-for-car-insurance.html` | `src/guide.ts` | |
| Guide 3: Do This Before Your Car Insurance Renews | `/before-your-car-insurance-renews` | `before-your-car-insurance-renews.html` | `src/guide.ts` | |
| Guide 4: Drivers Who Do This One Thing Often Pay Less | `/drivers-who-pay-less` | `drivers-who-pay-less.html` | `src/guide.ts` | |
| Guide 5: Clean Driving Record? You May Qualify for a Lower Rate | `/clean-driving-record-discounts` | `clean-driving-record-discounts.html` | `src/guide.ts` | |
| Guide 6: The 5-Minute Move That Could Cut Your Car Insurance Bill | `/five-minute-rate-check` | `five-minute-rate-check.html` | `src/guide.ts` | |
| How It Works | `/how-it-works` | `how-it-works.html` | `src/info.ts` | |
| About Us | `/about-us` | `about-us.html` | `src/info.ts` | |
| FAQ | `/faq` | `faq.html` | `src/info.ts` | |
| Contact | `/contact` | `contact.html` | `src/contact.ts` | |
| Advertising Disclosure | `/advertising-disclosure` | `advertising-disclosure.html` | `src/legal.ts` | `legal/advertising-disclosure.md` |
| Terms of Use | `/terms-of-use` | `terms-of-use.html` | `src/legal.ts` | `legal/terms-of-use.md` |
| Privacy Policy | `/privacy-policy` | `privacy-policy.html` | `src/legal.ts` | `legal/privacy-policy.md` |
| Not found | any unknown address | `404.html` | `src/info.ts` | |

Pages that behave alike share one entry script: the six guides use `src/guide.ts`, the information pages and 404 use `src/info.ts`, and the legal pages use `src/legal.ts`.

## Links to the lead capture form

Every “Compare rates” button on a guide links to the InsureMatch.ai form. Each guide has its own `utm_campaign`, set on its `<body data-campaign="...">` and in the button’s fallback `href`:

| Guide | URL path | utm_campaign |
|---|---|---|
| 1 | `/car-insurance-companies-hate-this` | `advertorial1` |
| 2 | `/signs-you-overpay-for-car-insurance` | `advertorial2` |
| 3 | `/before-your-car-insurance-renews` | `advertorial3` |
| 4 | `/drivers-who-pay-less` | `advertorial4` |
| 5 | `/clean-driving-record-discounts` | `advertorial5` |
| 6 | `/five-minute-rate-check` | `advertorial6` |

For example, guide 1 links to:

```
https://insurematch.ai/our-form/?cuid=b0985f2e-d0a9-4829-bcc3-41ed96a1e45f&utm_source=liveintent&utm_medium=cpc&utm_campaign=advertorial1
```

How the link is built (`src/lead-link/lead-link.ts`):

- **Fixed parameters:** `cuid`, `utm_source` and `utm_medium` come from the `VITE_LEAD_*` variables, and `utm_campaign` comes from the page. These always keep the site’s values; a visitor parameter with the same name is ignored.
- **Visitor parameters:** every other parameter in the address the visitor arrived with (click IDs, sub IDs and so on) is added to the link unchanged.
- **Kept for the visit:** parameters are saved in `sessionStorage`, so a visitor who lands on `/?clickid=abc` and then opens a guide still carries `clickid=abc`. A parameter in the current address replaces an earlier value with the same name.
- **Without JavaScript:** the button’s `href` in the HTML already holds the four fixed parameters, so it still works; only the visitor parameters are lost.

### Calls to action on each guide

Each guide has five ways to reach the form, all in the green call-to-action style (`.button-cta`, the only green element on the site):

1. **ZIP code panel** under the headline, visible without scrolling on phones and desktops (`form[data-lead-form]`).
2. **Two inline boxes** in the article: one where the article file places it, and one before the last section.
3. **ZIP code panel** at the end of the article.
4. **Sticky bar** at the bottom of the screen (`src/partials/sticky-cta.html`, `src/sticky-cta/sticky-cta.ts`). It appears once the first ZIP panel scrolls out of view and hides when the end panel comes into view.

The ZIP code forms send the visitor to the same address as the buttons, plus the ZIP code in the parameter named by `VITE_LEAD_ZIP_PARAM` (for example `&zip=30301`). They accept 5 digits only. Without JavaScript they still work as a normal GET form with hidden `cuid` and `utm_*` fields. **Confirm with InsureMatch.ai that its form reads the ZIP code from this parameter**, and change `VITE_LEAD_ZIP_PARAM` if it uses another name.

To make any other link a lead link, give it `data-lead-link` (and `data-campaign="..."` if the page’s campaign doesn’t apply).

## Run it

Needs Node 22 or newer and pnpm 10.

```sh
pnpm install
pnpm dev          # http://localhost:5186 (set PORT to change it)
pnpm build        # type-checks, then builds to dist/
pnpm preview      # serves dist/ on http://localhost:5186
pnpm build && pnpm exec wrangler dev   # local check with Cloudflare's own routing and headers
pnpm typecheck    # type-check only
```

### Images

The six guide images are rendered at 2400 × 1256 in `assets-source/`. `pnpm images` turns them into AVIF, WebP and JPEG files at 600, 900, 1200 and 1800 pixels wide in `src/assets/heroes/` (used through `<picture>` with `srcset`), and a 1200 × 628 JPEG per image in `public/og/` for social sharing. The generated files are committed, so a normal build doesn’t need to run it. Run it again after changing a source image.

## Configuration (VITE_* variables)

Values the browser needs are read from `import.meta.env` (typed in `src/env.d.ts`) and, in HTML, as `%VITE_*%`. Both files are committed and hold public values only.

| Variable | Development (`.env.development`) | Production (`.env.production`) | Used for |
|---|---|---|---|
| `VITE_SITE_URL` | `http://localhost:5186` | `https://driversdeskguide.com` | Canonical and Open Graph URLs |
| `VITE_LEAD_FORM_URL` | `https://insurematch.ai/our-form/` | `https://insurematch.ai/our-form/` | Lead capture form address |
| `VITE_LEAD_CUID` | `b0985f2e-d0a9-4829-bcc3-41ed96a1e45f` | `b0985f2e-d0a9-4829-bcc3-41ed96a1e45f` | `cuid` on every lead link |
| `VITE_LEAD_UTM_SOURCE` | `liveintent` | `liveintent` | `utm_source` on every lead link |
| `VITE_LEAD_UTM_MEDIUM` | `cpc` | `cpc` | `utm_medium` on every lead link |
| `VITE_LEAD_ZIP_PARAM` | `zip` | `zip` | Parameter name for the ZIP code from the ZIP forms |
| `VITE_CONTACT_ENDPOINT` | empty | empty (set before launch) | Contact form submit address |

### Contact form endpoint

The contact form (`contact.html`, `src/contact-form/contact-form.ts`) validates in the browser and then sends:

```
POST {VITE_CONTACT_ENDPOINT}
Content-Type: application/json
Accept: application/json

{
  "name": "Jane Driver",
  "email": "jane@example.com",
  "topic": "question" | "problem" | "advertising" | "privacy" | "other",
  "message": "10 to 2,000 characters",
  "page": "/contact"
}
```

Any 2xx response counts as success and clears the form. Any other response, or a network error, shows an error message and keeps what the visitor typed. The endpoint must allow cross-origin `POST` requests from `https://driversdeskguide.com` (CORS). While `VITE_CONTACT_ENDPOINT` is empty, the form tells visitors it isn’t accepting messages yet. A hidden `website` field catches simple spam bots: if it is filled in, nothing is sent.

## Project layout

```
index.html, <page-name>.html, 404.html   one file per page, served at /<page-name>
legal/*.md                               legal text, rendered at build time
src/<entry>.ts                           entry scripts (home, guide, info, contact, legal)
src/site/site.ts                         shared start-up: current-page links, footer year, visit parameters
src/lead-link/lead-link.ts               lead form links, ZIP code forms and visitor parameters
src/sticky-cta/sticky-cta.ts             bottom call-to-action bar on guides
src/contact-form/contact-form.ts         contact form validation and submission
src/styles/base.css                      design tokens (:root), header, footer, buttons, typography
src/styles/<page>.css                    page styles, imported from the entry script
src/partials/*.html                      shared markup (see below)
src/assets/heroes/                       responsive guide images (generated by pnpm images)
assets-source/                           full-size source images for pnpm images
public/                                  _headers, favicons, robots.txt, sitemap.xml, og/ images
scripts/images.mjs                       image pre-processing (sharp)
vite.config.ts, vite-plugin-site.ts, wrangler.jsonc, tsconfig.json
```

### Shared markup

`vite-plugin-site.ts` replaces these comments in every page before Vite processes the HTML, and makes the dev server reload the page when a partial or legal file changes:

| Comment | Replaced with |
|---|---|
| `<!-- @head-common -->` | `src/partials/head-common.html` (charset, viewport, favicons, shared Open Graph tags) |
| `<!-- @header -->` | `src/partials/header.html` (skip link, masthead, main navigation) |
| `<!-- @footer -->` | `src/partials/footer.html` |
| `<!-- @ad-notice -->` | `src/partials/ad-notice.html` (the “Advertisement” bar on guides) |
| `<!-- @guide-about -->` | `src/partials/guide-about.html` (the “About this guide” box) |
| `<!-- @more-guides -->` | `src/partials/more-guides.html` (links to all six guides) |
| `<!-- @sticky-cta -->` | `src/partials/sticky-cta.html` (bottom call-to-action bar on guides) |
| `<!-- @legal name -->` | `legal/name.md`, rendered with `marked` |

All legal pages use Markdown. Partials can use `%VITE_*%` values.

## Add a new page

1. Create `<page-name>.html` in the project root (kebab-case). Start from a similar page: keep `<!-- @head-common -->`, `<!-- @header -->` and `<!-- @footer -->`, and give it a unique `<title>`, meta description, canonical link and Open Graph tags (`og:title`, `og:description`, `og:type`, `og:url`).
2. Add `'<page-name>'` to the `pages` list in `vite.config.ts` (it feeds `build.rollupOptions.input`).
3. Give it an entry script: reuse one (`src/info.ts`, `src/guide.ts`, `src/legal.ts`) or create `src/<page-name>.ts` that imports `./styles/base.css`, its own `./styles/<page-name>.css` and calls `initSite()`. Load it with `<script type="module" src="/src/<page-name>.ts"></script>`.
4. Link to it from the header, the footer or another page, using a clean root-relative URL with no `.html` (`href="/<page-name>"`). No page may be left without a link.
5. Add it to `public/sitemap.xml` and to the page table in this README.
6. For a new guide: copy a guide page, set a new `data-campaign` on `<body>`, in the buttons’ fallback `href` and in the ZIP forms’ hidden `utm_campaign` field, add it to `src/partials/more-guides.html`, the footer and the landing page, and put its 2400 × 1256 image in `assets-source/` before running `pnpm images`.

## Before launch

- Fill in the bracketed placeholders in `legal/terms-of-use.md` and `legal/privacy-policy.md`: `[LEGAL ENTITY NAME]` and `[STATE]`. Have the legal pages and the advertising disclosure reviewed by a lawyer.
- Set `VITE_CONTACT_ENDPOINT` in `.env.production`.
- Analytics, tag managers and tracking pixels are added after handover. Update the privacy policy when they are.

## Cloudflare deployment

Set up by the site owner:

- **Service:** Cloudflare Workers & Pages, connected to this GitHub repository (Workers Builds).
- **Build command:** `pnpm run build`
- **Deploy command:** `npx wrangler deploy` (production branch: `main`)
- **Preview command:** `npx wrangler preview` (other branches)
- **Root path:** `/`

`wrangler.jsonc` serves `dist/` as static assets with `auto-trailing-slash` HTML handling (so `/about-us` serves `about-us.html`, and `/about-us.html` and `/about-us/` redirect to `/about-us`) and `404-page` not-found handling. `public/_headers` sets long-term caching for fingerprinted files in `/assets/` and security headers for every response.
