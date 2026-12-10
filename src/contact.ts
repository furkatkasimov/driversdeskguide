import './styles/base.css';
import './styles/contact.css';
import { initContactForm } from './contact-form/contact-form';
import { initSite } from './site/site';

initSite();

const form = document.querySelector<HTMLFormElement>('form[data-contact-form]');
if (form) {
  initContactForm(form);
}
