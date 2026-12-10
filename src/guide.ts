// Shared entry script for the six guide (advertorial) pages.
import './styles/base.css';
import './styles/guide.css';
import { initLeadLinks } from './lead-link/lead-link';
import { initSite } from './site/site';

initSite();
initLeadLinks();
