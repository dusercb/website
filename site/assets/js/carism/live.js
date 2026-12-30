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

/** Visitors who came from elsewhere on this site get a way back; nobody else needs one. */
export function backLink(nav) {
  try { if (new URL(document.referrer).origin !== location.origin) return; } catch { return; }
  const a = document.createElement('a');
  a.className = 'cnav__back';
  a.href = new URL(document.referrer).pathname === '/' ? '/#carism' : '/work/#carism';
  a.textContent = '← Back';
  nav.querySelector('.nav__mark, .a-mark').after(a);
}

/**
 * The email links at the end. A link that ends in ?ref=upwork shows the same page without them:
 * Upwork asks people not to share contact details before a contract starts. The address is only
 * ever added here, so that page doesn't hold it anywhere. Without this script the button goes to
 * the home page's contact section instead.
 */
const EMAIL = 'daniel.collison.dc@gmail.com';
export function contact(root) {
  const mail = root.querySelector('[data-mail]');
  if (new URLSearchParams(location.search).get('ref') === 'upwork') {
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
