// The site as people from Upwork see it. The link there ends in ?ref=upwork, and Upwork asks people not to share
// contact details before a contract starts: so this takes mine out, and keeps that ending on the links from page
// to page. For everyone else it does nothing.
export const fromUpwork = new URLSearchParams(location.search).get('ref') === 'upwork';

/** An address on this site, with the ending kept for people who came from Upwork. */
export function stay(href) {
  if (!fromUpwork) return href;
  const u = new URL(href, location.origin);
  u.searchParams.set('ref', 'upwork');
  return u.pathname + u.search + u.hash;
}

if (fromUpwork) {
  document.querySelectorAll('a[href^="/"]').forEach((a) => a.setAttribute('href', stay(a.getAttribute('href'))));
  const details = document.querySelectorAll('[data-contact]');
  details[0]?.insertAdjacentHTML('beforebegin', '<p class="ask">Just send me a message on Upwork.</p>');
  details.forEach((e) => e.remove());
}
