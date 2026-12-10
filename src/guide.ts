// Shared entry script for the six guide (advertorial) pages.
import './styles/base.css';
import './styles/guide.css';
import { initLeadForms, initLeadLinks } from './lead-link/lead-link';
import { initSite } from './site/site';
import { initStickyCta } from './sticky-cta/sticky-cta';

initSite();
initLeadLinks();
initLeadForms();
initStickyCta();
