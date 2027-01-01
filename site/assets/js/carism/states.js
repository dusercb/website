// One sitting with the site, photographed step by step. Written by a script: to change it, record the sitting again.
//   size    the page, in its own pixels
//   parts   the pictures: [file, left, top, width, height]. The first ones are the whole page, and the others only what a step changed
//   states  each step, as the parts that make it up, from the bottom to the top
export const PAGES = {
  sheet: {
    size: [1360, 850],
    parts: [
      ['sheet', 0, 0, 1360, 850], ['sheet-picked', 14, 6, 204, 212], ['sheet-picked-2', 374, 502, 100, 52],
    ],
    states: {
      start: [0], picked: [0, 1, 2],
    },
  },
  explore: {
    size: [1360, 850],
    parts: [
      ['explore', 0, 0, 1360, 850], ['explore-reform-open', 14, 118, 276, 228], ['explore-reform-open-2', 238, 14, 28, 20], ['explore-reform-lit', 14, 118, 276, 228],
      ['explore-reform-picked', 22, 118, 252, 52], ['explore-reform', 22, 14, 252, 388], ['explore-reform-2', 22, 526, 252, 324],
      ['explore-reform-3', 398, 366, 876, 420], ['explore-reform-4', 374, 126, 708, 44], ['explore-reform-read', 846, 478, 156, 52],
      ['explore-subsidy-lit', 30, 398, 236, 20], ['explore-subsidy-lit-2', 110, 294, 28, 28], ['explore-subsidy-let', 22, 118, 252, 52],
      ['explore-subsidy-let-2', 30, 294, 244, 124], ['explore-subsidy', 30, 14, 236, 140], ['explore-subsidy-2', 22, 358, 252, 492],
      ['explore-subsidy-3', 398, 366, 876, 420], ['explore-subsidy-4', 374, 126, 708, 44], ['explore-subsidy-read', 846, 470, 156, 52],
      ['explore-tax-open', 30, 398, 236, 20], ['explore-tax-open-2', 238, 14, 28, 20], ['explore-tax-open-3', 366, 238, 404, 356],
      ['explore-tax-lit-3', 366, 238, 404, 356], ['explore-tax-picked', 374, 238, 388, 52], ['explore-tax', 22, 126, 156, 428], ['explore-tax-2', 22, 646, 252, 204],
      ['explore-tax-3', 374, 366, 908, 484], ['explore-tax-4', 374, 126, 708, 204], ['explore-tax-read', 646, 566, 156, 52], ['explore-nav-lit', 758, 38, 156, 12],
    ],
    states: {
      today: [0], 'reform-open': [0, 1, 2], 'reform-lit': [0, 3, 2], 'reform-picked': [0, 4], reform: [0, 5, 6, 7, 8], 'reform-read': [0, 5, 6, 7, 8, 9],
      'subsidy-lit': [0, 5, 6, 7, 8, 10, 11], 'subsidy-let': [0, 5, 6, 7, 8, 12, 13], subsidy: [0, 14, 15, 16, 17], 'subsidy-read': [0, 14, 15, 16, 17, 18],
      'tax-open': [0, 14, 15, 16, 17, 19, 20, 21], 'tax-lit': [0, 14, 15, 16, 17, 19, 20, 22], 'tax-picked': [0, 14, 15, 16, 17, 23], tax: [0, 24, 25, 26, 27],
      'tax-read': [0, 24, 25, 26, 27, 28], 'nav-lit': [0, 24, 25, 26, 27, 29],
    },
  },
  compare: {
    size: [1360, 1930],
    parts: [
      ['compare', 0, 0, 1360, 965], ['compare-2', 0, 965, 1360, 965], ['compare-gdp-on', 78, 606, 36, 20], ['compare-gdp-2', 78, 646, 564, 476],
      ['compare-gdp-3', 86, 1238, 636, 228], ['compare-gdp-jobs', 1054, 734, 140, 52], ['compare-show-open', 62, 214, 540, 236],
      ['compare-show-lit', 62, 214, 540, 236], ['compare-time-picked', 78, 214, 516, 52], ['compare-time', 78, 126, 1020, 268], ['compare-time-2', 94, 414, 1156, 220],
      ['compare-time-3', 70, 646, 1204, 614], ['compare-time-4', 70, 1260, 1204, 614], ['compare-time-bare', 142, 726, 812, 236],
      ['compare-time-bare-2', 142, 982, 892, 36], ['compare-time-end', 470, 334, 36, 20], ['compare-time-end-2', 78, 334, 44, 20],
      ['compare-time-end-3', 886, 710, 108, 52], ['compare-get-lit-3', 78, 1846, 244, 28],
    ],
    states: {
      side: [0, 1], 'gdp-on': [0, 1, 2], gdp: [0, 1, 2, 3, 4], 'gdp-jobs': [0, 1, 2, 3, 4, 5], 'show-open': [0, 1, 2, 3, 4, 6], 'show-lit': [0, 1, 2, 3, 4, 7],
      'time-picked': [0, 1, 2, 3, 4, 8], time: [0, 1, 9, 10, 11, 12], 'time-bare': [0, 1, 9, 10, 11, 12, 13, 14], 'time-end': [0, 1, 9, 10, 11, 12, 15, 16, 17],
      'get-lit': [0, 1, 9, 10, 11, 12, 15, 16, 18],
    },
  },
  book: {
    size: [1360, 850],
    parts: [
      ['book', 0, 0, 1360, 850], ['book-settings', 30, 6, 1330, 844],
    ],
    states: {
      chart: [0], settings: [0, 1],
    },
  },
};
