import { fromUpwork } from '../upwork.js';

// The client's real site, inside this page. It loads only when asked for: a page that quietly
// pulls in someone else's app would be slow, and the app may be asleep. A new tab always works.
export const LIVE = 'https://carism.streamlit.app';

/** root: an element holding [data-live-screen] (with a poster image) and [data-live-start] buttons. Its
 *  data-live-theme, light or dark, is the theme of that image, so that the site takes over from its own picture. */
export function liveFrame(root) {
  const screen = root.querySelector('[data-live-screen]');
  const start = () => {
    if (screen.querySelector('iframe')) return;
    root.classList.add('is-live');
    const f = document.createElement('iframe');
    f.src = `${LIVE}/?embed=true&embed_options=${root.dataset.liveTheme}_theme`;
    f.title = 'CARISM, the live site';
    f.allow = 'clipboard-write; fullscreen';
    // the frame says it has loaded a few seconds before the app inside it has drawn anything
    f.addEventListener('load', () => setTimeout(() => root.classList.add('is-loaded'), 4000));
    screen.append(f);
    f.focus({ preventScroll: true });
  };
  root.querySelectorAll('[data-live-start]').forEach((b) => b.addEventListener('click', start));
  return { start };
}

/**
 * The email links at the end. People from Upwork see the page without them (see upwork.js). The
 * address is only ever added here, so their page doesn't hold it anywhere. Without this script the
 * button goes to the home page's contact section instead.
 */
const EMAIL = 'daniel.collison.dc@gmail.com';
export function contact(root) {
  const mail = root.querySelector('[data-mail]');
  if (fromUpwork) {
    mail.remove();
    root.querySelector('[data-ask]').textContent = 'Just send me a message on Upwork.';
    return;
  }
  mail.querySelector('a').href = `mailto:${EMAIL}`;
  mail.insertAdjacentHTML('beforeend', `<p class="end__address"><span id="emailText">${EMAIL}</span><button type="button" data-copy aria-describedby="emailText">Copy</button></p>`);
  const copy = mail.querySelector('[data-copy]');
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      copy.textContent = 'Copied';
    } catch {
      getSelection().selectAllChildren(mail.querySelector('#emailText'));
      copy.textContent = 'Selected';
    }
    setTimeout(() => { copy.textContent = 'Copy'; }, 1800);
  });
}
