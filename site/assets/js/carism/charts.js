// The charts of the film as numbers, so that they can be drawn on their way from one step to the next (ink.js).
// Written by a script, from the site itself. Places are in the page's own pixels.
//   left, zero   where the plot starts, and the ground its bars stand on
//   unit         how tall a billion pounds is
//   step         between the numbers up the side
//   kind, wide   what its bars show, and how wide they are
//   bars         each one's left edge, and then its parts from the ground up, in billions
export const TOP = 375, RIGHT = 1272; // of the plot, in all of them
export const COLOURS = {
  spending: ['rgb(86, 180, 233)', 'rgb(0, 114, 178)', 'rgb(230, 159, 0)', 'rgb(213, 94, 0)', 'rgb(204, 121, 167)'],
  tax: ['rgb(0, 158, 115)', 'rgb(136, 34, 85)'],
};
export const CHARTS = {
  today: { kind: 'spending', left: 427, zero: 694, unit: 9.1850, step: 5, wide: 92.95, bars: [[465.03, 1.759, 6.216, 10.013, 5.153, 0], [634.02, 1.759, 6.216, 10.013, 5.153, 0.83], [803.03, 1.375, 10.943, 6.28, 4.442, 0.83], [972.03, 1.375, 10.943, 9.174, 6.191, 0.83], [1141.03, 1.375, 10.943, 10.954, 6.365, 0.829]] },
  reform: { kind: 'spending', left: 433, zero: 694, unit: 1.7991, step: 20, wide: 92.3, bars: [[470.75, 1.762, 6.214, 10.011, 5.153, 0], [638.56, 3.418, 16.164, 19.649, 12.679, 0.828], [806.36, 3.418, 36.886, 32.483, 31.144, 0.834], [974.16, 3.418, 36.886, 47.463, 43.395, 0.828], [1141.96, 3.418, 36.886, 61.215, 53.188, 0.828]] },
  subsidy: { kind: 'spending', left: 433, zero: 694, unit: 2.1127, step: 20, wide: 92.3, bars: [[470.75, 1.761, 6.215, 10.011, 5.155, 0], [638.56, 3.152, 13.854, 18.214, 10.868, 0.833], [806.36, 3.152, 31.609, 29.952, 26.691, 0.828], [974.16, 3.152, 31.609, 43.76, 37.19, 0.828], [1141.96, 3.152, 31.609, 54.362, 42.496, 0.828]] },
  tax: { kind: 'tax', left: 433, zero: 711, unit: 2.6964, step: 20, wide: 153.81, bars: [[495.93, 44.396, 24.696], [775.59, 60.016, 33.381], [1055.26, 70.237, 39.07]] },
};
/** The line of reform C on the chart of spending over time: [year, x, y, billions]. */
export const LINE = [
  [2025, 147.94, 841.16, 79.1], [2026, 197.75, 835.09, 81.3], [2027, 247.56, 829.09, 83.4], [2028, 297.37, 822.94, 85.6], [2029, 347.17, 816.62, 87.8], [2030, 396.98, 810.21, 90.1], [2031, 446.79, 803.87, 92.3], [2032, 496.6, 797.25, 94.6], [2033, 546.4, 790.42, 97], [2034, 596.21, 783.32, 99.6], [2035, 646.02, 776.09, 102.1], [2036, 695.83, 768.59, 104.8], [2037, 745.63, 760.9, 107.5], [2038, 795.44, 752.96, 110.3], [2039, 845.25, 744.97, 113.1], [2040, 895.06, 736.78, 116],
];
