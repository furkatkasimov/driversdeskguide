/**
 * Client-side validation and submission for the contact form.
 * The form posts JSON to VITE_CONTACT_ENDPOINT (see README).
 */

type FieldName = 'name' | 'email' | 'topic' | 'message';

interface ContactRequest {
  name: string;
  email: string;
  topic: string;
  message: string;
  page: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(name: FieldName, value: string): string {
  const trimmed = value.trim();
  switch (name) {
    case 'name':
      if (trimmed === '') return 'Please enter your name.';
      if (trimmed.length > 100) return 'Please keep your name under 100 characters.';
      return '';
    case 'email':
      if (trimmed === '') return 'Please enter your email address.';
      if (!EMAIL_PATTERN.test(trimmed)) return 'Please enter an email address like name@example.com.';
      return '';
    case 'topic':
      return trimmed === '' ? 'Please choose a topic.' : '';
    case 'message':
      if (trimmed.length < 10) return 'Please write at least 10 characters.';
      if (trimmed.length > 2000) return 'Please keep your message under 2,000 characters.';
      return '';
  }
}

function fieldElement(form: HTMLFormElement, name: FieldName): HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement {
  const element = form.elements.namedItem(name);
  if (
    element instanceof HTMLInputElement ||
    element instanceof HTMLSelectElement ||
    element instanceof HTMLTextAreaElement
  ) {
    return element;
  }
  throw new Error(`Contact form is missing the "${name}" field.`);
}

function showError(form: HTMLFormElement, name: FieldName, message: string): void {
  const field = fieldElement(form, name);
  const error = form.querySelector<HTMLElement>(`#${name}-error`);
  field.setAttribute('aria-invalid', message ? 'true' : 'false');
  if (error) {
    error.textContent = message;
    error.hidden = message === '';
  }
}

function setStatus(status: HTMLElement, kind: 'success' | 'error' | 'pending', message: string): void {
  status.dataset.kind = kind;
  status.textContent = message;
  status.hidden = false;
}

export function initContactForm(form: HTMLFormElement): void {
  const fields: FieldName[] = ['name', 'email', 'topic', 'message'];
  const status = form.querySelector<HTMLElement>('[data-form-status]');
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  if (!status || !submit) {
    throw new Error('Contact form is missing its status area or submit button.');
  }

  for (const name of fields) {
    const field = fieldElement(form, name);
    // Clear an error as soon as the visitor fixes it, so the layout doesn't
    // shift under the pointer when they move on to the submit button.
    const recheck = (): void => {
      if (field.getAttribute('aria-invalid') === 'true' && validate(name, field.value) === '') {
        showError(form, name, '');
      }
    };
    field.addEventListener('input', recheck);
    field.addEventListener('change', recheck);
    // Point out a mistake when the visitor leaves a field they have filled in.
    field.addEventListener('blur', () => {
      if (field.value !== '' && field.getAttribute('aria-invalid') !== 'true') {
        showError(form, name, validate(name, field.value));
      }
    });
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    void handleSubmit();
  });

  async function handleSubmit(): Promise<void> {
    if (!status || !submit) return;

    // Simple spam trap: real visitors never see or fill this field.
    const trap = form.elements.namedItem('website');
    if (trap instanceof HTMLInputElement && trap.value !== '') {
      return;
    }

    let firstInvalid: FieldName | null = null;
    for (const name of fields) {
      const message = validate(name, fieldElement(form, name).value);
      showError(form, name, message);
      if (message && firstInvalid === null) firstInvalid = name;
    }
    if (firstInvalid !== null) {
      fieldElement(form, firstInvalid).focus();
      setStatus(status, 'error', 'Please fix the highlighted fields and try again.');
      return;
    }

    const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT;
    if (!endpoint) {
      setStatus(status, 'error', 'Sorry, our contact form isn’t accepting messages yet. Please try again later.');
      return;
    }

    const payload: ContactRequest = {
      name: fieldElement(form, 'name').value.trim(),
      email: fieldElement(form, 'email').value.trim(),
      topic: fieldElement(form, 'topic').value,
      message: fieldElement(form, 'message').value.trim(),
      page: window.location.pathname,
    };

    submit.disabled = true;
    setStatus(status, 'pending', 'Sending your message…');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        throw new Error(`Contact endpoint answered ${response.status}`);
      }
      form.reset();
      setStatus(status, 'success', 'Thank you. Your message has been sent, and we’ll reply by email.');
    } catch {
      setStatus(status, 'error', 'Sorry, your message couldn’t be sent. Please check your connection and try again.');
    } finally {
      submit.disabled = false;
    }
  }
}
