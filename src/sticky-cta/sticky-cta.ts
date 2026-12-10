/**
 * Shows the bottom call-to-action bar once the visitor has scrolled past the
 * first call to action ([data-sticky-start]) and hides it again when the last
 * one ([data-sticky-stop]) comes into view.
 */
export function initStickyCta(): void {
  const bar = document.querySelector<HTMLElement>('[data-sticky-cta]');
  const start = document.querySelector('[data-sticky-start]');
  const stop = document.querySelector('[data-sticky-stop]');
  if (!bar || !start || !stop || !('IntersectionObserver' in window)) {
    return;
  }

  let pastStart = false;
  let reachedStop = false;

  const update = (): void => {
    const show = pastStart && !reachedStop;
    bar.dataset.visible = String(show);
    bar.inert = !show;
    document.body.classList.toggle('has-sticky-cta', show);
  };

  bar.hidden = false;
  update();

  new IntersectionObserver(([entry]) => {
    if (!entry) return;
    pastStart = !entry.isIntersecting && entry.boundingClientRect.top < 0;
    update();
  }).observe(start);

  new IntersectionObserver(([entry]) => {
    if (!entry) return;
    reachedStop = entry.isIntersecting || entry.boundingClientRect.top < 0;
    update();
  }).observe(stop);
}
