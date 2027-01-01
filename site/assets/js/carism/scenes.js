// What happens in the film: one sitting with the site, in scenes. Each goes on from where the last one ended.
// Places are in the page's own pixels, and a view is [x, y, how much of the page's width is in view], with a second one for a narrow screen.
//   note    a line about it, for the cards on the home and work pages
//   cues    [seconds in, what, …]
//             look   view, seconds      the camera moves
//             go     place, seconds     the pointer moves
//             press                     a click
//             drag   places, seconds, values    a slider, from one value to another
//             trace  years, seconds     the pointer follows the line of reform C
//             show   step, how, more    the page as it is after a step (states.js): at once (cut), fading in, or with its bars or its lines on
//                                       the move. Another page fades in over this one, slides up over it, or has this one slide down off it
//             away                      the pointer goes
//   done    seconds until the result can be read
//   length  seconds, with time at the end to read it
//   state, view, hand    how the film starts
//   point   in the lecture room, the place on the page that the speaker points up at: just under the label of the lowest line

const click = (at, step) => [[at, 'press'], [at + 0.05, 'show', step]];
const CHART = [[836, 560, 930], [680, 570, 500]], CLOSE = [[880, 548, 600], [838, 548, 350]]; // the chart of spending, and its middle bar

const SCENES = {
  excel: {
    title: 'Began in Excel', note: 'The client’s own model, built on real-\u2060world data.', state: 'sheet/start', view: [[680, 425, 1360], [330, 330, 560]], hand: [830, 610], done: 2.4, length: 4.6,
    cues: [[0.4, 'look', [[395, 346, 780], [272, 340, 462]], 1.7], [0.6, 'go', [391, 535], 1.3], [2.1, 'press'], [2.1, 'show', 'sheet/picked', 'cut']],
  },
  reform: {
    title: 'Choose a reform', note: 'Free care, and better pay for care workers: £104.8bn a year, up from £23.9bn.', done: 6.3, length: 8.2,
    cues: [[0, 'show', 'explore/today', 'over', { view: [[680, 425, 1360], [200, 300, 440]] }], [0.6, 'go', [159, 141], 1.1], [0.75, 'look', [[400, 262, 800], [165, 230, 330]], 1], ...click(1.8, 'explore/reform-open'),
      [2.05, 'go', [131, 306], 0.6], [2.5, 'show', 'explore/reform-lit', 'cut'], ...click(2.85, 'explore/reform-picked'), [3.1, 'look', CHART, 1.1], [3.15, 'go', [750, 612], 1.2],
      [4, 'show', 'explore/reform', 'bars', { bars: ['today', 'reform'] }], [5.2, 'look', CLOSE, 1.2], [5.6, 'go', [838, 502], 0.7], [6.25, 'show', 'explore/reform-read']],
  },
  rules: {
    title: 'Change the rules', note: 'Bring the public subsidy down to 50%, and it costs £92.2bn instead.', done: 6.9, length: 8.7,
    cues: [[0, 'look', [[310, 380, 620], [165, 390, 330]], 1.2], [0.1, 'go', [264, 387], 1.1], [0.2, 'show', 'explore/reform'], [1.1, 'show', 'explore/subsidy-lit'], [1.4, 'drag', [[264, 387], [150, 387]], 1.7, [100, 50]],
      [3.3, 'show', 'explore/subsidy-let', 'cut'], [3.5, 'look', CHART, 1.1], [3.55, 'go', [750, 612], 1.1], [4.3, 'show', 'explore/subsidy', 'bars', { bars: ['reform', 'subsidy'], long: 2.1 }], [5.9, 'look', CLOSE, 1.1], [6.2, 'go', [838, 496], 0.6], [6.75, 'show', 'explore/subsidy-read']],
  },
  back: {
    title: 'See the return', note: 'Of £69.1bn in extra spending, £44.4bn would come back in tax.', done: 5.8, length: 7.7,
    cues: [[0, 'look', [[640, 400, 720], [545, 400, 380]], 1.1], [0.1, 'go', [592, 266], 1], [0.2, 'show', 'explore/subsidy'], ...click(1.25, 'explore/tax-open'), [1.5, 'go', [538, 511], 0.65], [1.95, 'show', 'explore/tax-lit', 'cut'],
      ...click(2.35, 'explore/tax-picked'), [2.6, 'look', [[836, 570, 930], [650, 570, 500]], 1], [3.1, 'show', 'explore/tax', 'bars', { bars: ['subsidy', 'tax'] }], [4.5, 'look', [[690, 588, 600], [640, 590, 400]], 1.1], [5, 'go', [596, 664], 0.7], [5.65, 'show', 'explore/tax-read']],
  },
  compare: {
    title: 'Compare reforms', note: 'Three at a time, in pounds or as a share of the economy.', done: 6.8, length: 8.6,
    cues: [[0, 'look', [[780, 300, 960], [800, 300, 460]], 1.1], [0.1, 'go', [834, 30], 1.1], [0.2, 'show', 'explore/tax'], [1.15, 'show', 'explore/nav-lit'], [1.45, 'press'],
      [1.5, 'show', 'compare/side', 'page', { view: [[480, 300, 960], [500, 300, 460]] }], [1.95, 'look', [[680, 440, 1260], [310, 480, 620]], 1.1], [3.3, 'look', [[390, 832, 780], [320, 830, 560]], 1.2], [3.4, 'go', [96, 616], 1.1],
      ...click(4.65, 'compare/gdp-on'), [4.95, 'show', 'compare/gdp', 'fade', { long: 0.24 }], [5.5, 'look', [[1000, 860, 700], [1030, 860, 480]], 1.2], [5.6, 'go', [1194, 763], 1.1], [6.65, 'show', 'compare/gdp-jobs']],
  },
  ahead: {
    title: 'Look ahead to 2040', note: 'The long-\u2060term effects of each decision, year by year.', done: 7.5, length: 8.9,
    cues: [[0, 'look', [[400, 330, 760], [330, 330, 560]], 1.2], [0.1, 'go', [374, 242], 1.1], [0.2, 'show', 'compare/gdp'], ...click(1.3, 'compare/show-open'), [1.55, 'go', [293, 327], 0.5], [1.85, 'show', 'compare/show-lit', 'cut'],
      ...click(2.2, 'compare/time-picked'), [2.45, 'look', [[590, 870, 1020], [350, 860, 560]], 1.1], [2.75, 'show', 'compare/time-bare', 'fade', { long: 0.3 }], [3.2, 'show', 'compare/time', 'draw'], [3.7, 'go', [197.75, 853], 1],
      [4, 'look', [[430, 850, 660], [320, 850, 400]], 1.1], [4.9, 'trace', [2026, 2040], 2.5], [5.2, 'look', [[800, 830, 660], [830, 830, 400]], 2.2], [7.45, 'show', 'compare/time-end', 'cut']],
  },
  take: {
    title: 'Take it with you', note: 'Any table, with its chart, as an Excel file.', done: 6, length: 7.8,
    cues: [[0, 'look', [[400, 1705, 720], [290, 1720, 480]], 1.6], [0.1, 'go', [199, 1861], 1.6], [0.2, 'show', 'compare/time'], [1.6, 'show', 'compare/get-lit'], [1.9, 'press'], [2.15, 'show', 'book/chart', 'over', { view: [[680, 425, 1360], [840, 330, 560]] }],
      [3.4, 'go', [262, 833], 1], [3.4, 'look', [[680, 425, 1360], [300, 600, 560]], 1], ...click(4.5, 'book/settings'), [4.8, 'look', [[420, 262, 840], [290, 240, 520]], 1.1]],
  },
  parliament: {
    title: 'Used in Parliament', note: 'For a lecture. Public officials and policy makers still use it.', point: [970, 1003], done: 2.2, length: 7,
    cues: [[0, 'away'], [0, 'show', 'compare/time', 'off', { view: [[560, 862, 1000], [790, 830, 500]] }]],
  },
};
for (const s of Object.values(SCENES)) s.cues.sort((a, b) => a[0] - b[0]);

export const scenes = (names) => names.split(' ').map((name) => SCENES[name]);
