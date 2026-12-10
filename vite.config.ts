import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import { site } from './vite-plugin-site';

// Every page of the site. Add a new page here as well as creating its .html file.
const pages = [
  'index',
  'car-insurance-companies-hate-this',
  'signs-you-overpay-for-car-insurance',
  'before-your-car-insurance-renews',
  'drivers-who-pay-less',
  'clean-driving-record-discounts',
  'five-minute-rate-check',
  'how-it-works',
  'about-us',
  'faq',
  'contact',
  'advertising-disclosure',
  'terms-of-use',
  'privacy-policy',
  '404',
] as const;

export default defineConfig({
  plugins: [site()],
  build: {
    rollupOptions: {
      input: Object.fromEntries(pages.map((page) => [page, resolve(import.meta.dirname, `${page}.html`)])),
    },
  },
});
