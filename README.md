# Daniel Collison: personal site

The source of [danielcollison.dev](https://danielcollison.dev), my personal site. The home page introduces me:
my latest client work, what I'm good at, how I work and my background. The
[work page](https://danielcollison.dev/work/) shows five projects, each demonstrated with its own data:

- **Tape Reader:** the OCR band reading one real day of a livestream's alert feed under the pipeline's
  own filter rules, and a calendar of every day the pipeline read.
- **Hindsight:** a real trade replayed bar by bar, its fills re-derived in the browser from the raw
  trades and checked against the backtest; where every setup in a sweep went; and a Monte Carlo that
  runs in the visitor's browser.
- **Parity:** the live bot's recorded event log for one session, replayed as mission control, and the
  incident that changed how it settles exits.
- **CARISM:** a client project, which turned a research scientist's Excel model of adult social care in
  England into an interactive investment simulation, later used in a lecture at the UK Parliament. The page
  plays a tour of the real site, and the [case study](https://danielcollison.dev/carism/) goes through it in
  full. Its code is private, so it isn't in this repository.
- **Lumina:** the face analysis behind the makeup app, and the app itself, running live at
  [danielcollison.dev/lumina](https://danielcollison.dev/lumina/).

## How it's built

Plain HTML, CSS and JavaScript: no framework, no build step, no tracking.

- **The work page's hero** is a hand-written WebGL renderer. Forty-six stocks from one recorded premarket session
  are drawn as ridgelines, with line widths computed in screen space, trading volume as height and new
  highs of day in orange. Hovering picks the front-most ridge under the cursor.
- **The CARISM case study** opens with the client's site tilted back like a model on a table, and the bars of
  one of its charts standing up off the page. It is done with CSS transforms, and the bars are cut from the same
  picture as the page, so they fold back into place as you scroll. The tour that follows plays by itself: a
  camera and a cursor move over pictures of the real site, taken step by step in one sitting. What moves between
  two of them, such as a bar growing or a slider being dragged, is drawn in SVG, and so is the lecture room at
  the end.
- **Every other figure** is drawn on canvas from JSON in `site/data/`, which `tools/build_data.py`
  extracts from the projects' own outputs: the bot's session recordings, the backtester's runs and IBKR
  caches, the OCR pipeline's daily results, and Lumina's cached face landmarks.
- **Accessibility:** every figure has a text description, everything is reachable by keyboard, and
  every animation has a still fallback under `prefers-reduced-motion`.
- Fonts are self-hosted, and Lumina is served as static files from `site/lumina/`.

## Run it locally

```bash
node tools/serve.mjs     # http://localhost:8080
```

## Layout

```
site/
  index.html          the home page: about me, latest client work, skills, how I work, background
  work/index.html     the work page: the five projects, demonstrated
  carism/index.html   the CARISM case study
  assets/css/         about.css for the home page; site.css for the work page (its Lumina section re-themes itself);
                      carism*.css for the case study and the tour
  assets/js/          main.js, hero.js (WebGL), tape.js, hindsight.js, parity.js, lumina.js, util.js;
                      carism*.js and carism/ for the case study and the tour
  assets/fonts/       self-hosted fonts
  data/               the JSON the canvas figures are drawn from
  lumina/             the Lumina app
tools/
  build_data.py       extracts site/data/ from the projects
  serve.mjs           local preview server
  configure.py, sync_lumina.py, make_og.mjs   site settings, copying Lumina in, the link-preview image
```

## Credits

Fonts: Anybody, Instrument Sans, Instrument Serif, JetBrains Mono, Bodoni Moda and the figures of Source
Sans, under the SIL Open Font License. Sample portrait: Joshua McKnight via Wikimedia Commons, CC0. MediaPipe, inside
`site/lumina/vendor/`: Google, Apache 2.0.
