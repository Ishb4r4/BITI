// The ten stops in each location were plotted by hand. Values are percentages
// of the scenery between the place sign and the caption. Each path can be
// traversed in either direction across the screen, never backwards in time.
const trails = [
  // Moon Express
  [
    [30, 89],
    [58, 87],
    [80, 73],
    [56, 60],
    [29, 62],
    [14, 46],
    [40, 35],
    [70, 39],
    [84, 24],
    [55, 14],
  ],
  // Firefly Harbor
  [
    [18, 86],
    [42, 75],
    [61, 87],
    [83, 72],
    [69, 55],
    [43, 48],
    [15, 58],
    [29, 36],
    [57, 21],
    [84, 28],
  ],
  // Echo Woods
  [
    [22, 88],
    [47, 83],
    [61, 68],
    [84, 72],
    [83, 45],
    [54, 41],
    [32, 57],
    [12, 42],
    [39, 24],
    [69, 16],
  ],
  // Sunrise Market
  [
    [14, 81],
    [38, 89],
    [62, 80],
    [85, 60],
    [58, 53],
    [32, 62],
    [14, 48],
    [32, 31],
    [60, 20],
    [85, 32],
  ],
  // Tide Island
  [
    [17, 88],
    [50, 82],
    [72, 83],
    [86, 61],
    [61, 54],
    [36, 64],
    [15, 51],
    [34, 34],
    [61, 27],
    [84, 14],
  ],
  // Wind Workshop
  [
    [19, 86],
    [44, 80],
    [69, 86],
    [87, 67],
    [77, 40],
    [51, 53],
    [28, 59],
    [14, 38],
    [43, 26],
    [63, 16],
  ],
  // Aurora Peak
  [
    [19, 79],
    [45, 87],
    [71, 80],
    [48, 60],
    [20, 52],
    [34, 39],
    [67, 53],
    [87, 36],
    [66, 18],
    [48, 18],
  ],
  // Mask Theater
  [
    [16, 89],
    [53, 88],
    [83, 70],
    [52, 61],
    [30, 66],
    [14, 47],
    [36, 39],
    [66, 39],
    [84, 23],
    [52, 15],
  ],
  // Mirror Garden
  [
    [17, 83],
    [43, 73],
    [66, 84],
    [87, 68],
    [66, 56],
    [40, 45],
    [17, 56],
    [23, 29],
    [54, 21],
    [80, 27],
  ],
  // Star Valley
  [
    [20, 88],
    [43, 83],
    [71, 86],
    [86, 63],
    [57, 70],
    [36, 56],
    [14, 40],
    [42, 29],
    [62, 43],
    [83, 23],
  ],
  // Cloud City
  [
    [17, 82],
    [40, 89],
    [67, 80],
    [85, 57],
    [59, 53],
    [40, 62],
    [15, 54],
    [32, 35],
    [57, 21],
    [84, 25],
  ],
  // Lantern Square
  [
    [13, 84],
    [39, 88],
    [66, 80],
    [86, 63],
    [65, 53],
    [40, 61],
    [16, 48],
    [41, 34],
    [66, 24],
    [87, 36],
  ],
  // Sky Post, Pearl Reef, Moon Cinema
  [
    [16, 86],
    [41, 76],
    [68, 87],
    [85, 67],
    [62, 53],
    [27, 56],
    [13, 38],
    [38, 23],
    [63, 25],
    [86, 16],
  ],
  [
    [18, 88],
    [42, 78],
    [67, 88],
    [85, 65],
    [58, 56],
    [29, 57],
    [13, 35],
    [36, 17],
    [64, 28],
    [87, 14],
  ],
  [
    [28, 87],
    [53, 82],
    [80, 86],
    [86, 60],
    [60, 55],
    [31, 61],
    [13, 40],
    [39, 26],
    [63, 19],
    [85, 32],
  ],
];
// Short landscape displays have room for a ridge instead of switchbacks.
// In a square viewport a wider turning circle leaves space above each stop.
const ridges = [
  [70, 46, 55, 78, 67, 45, 23, 47, 62, 27],
  [63, 77, 55, 43, 64, 72, 55, 36, 56, 69],
  [50, 68, 78, 61, 43, 56, 34, 51, 72, 48],
  [80, 63, 53, 75, 62, 48, 39, 53, 47, 26],
  [69, 52, 74, 63, 41, 54, 33, 52, 70, 48],
  [56, 77, 63, 48, 62, 43, 30, 57, 75, 54],
  [74, 51, 68, 80, 55, 39, 52, 29, 50, 31],
  [56, 68, 78, 55, 41, 66, 52, 32, 58, 74],
  [78, 59, 74, 61, 47, 66, 43, 52, 70, 36],
  [50, 69, 57, 80, 55, 38, 49, 33, 60, 48],
  [76, 56, 66, 51, 79, 57, 42, 53, 34, 61],
  [74, 54, 69, 79, 59, 39, 53, 29, 47, 59],
  [60, 75, 54, 34, 58, 73, 43, 30, 49, 69],
  [79, 52, 29, 51, 72, 41, 57, 80, 54, 27],
  [52, 74, 56, 32, 57, 76, 52, 38, 67, 45],
];
const ridgeX = [6, 15.8, 25.6, 35.4, 45.2, 55, 64.8, 74.6, 84.4, 94.2];
const middle = [
  [12, 84],
  [27, 65],
  [52, 83],
  [73, 77],
  [87, 52],
  [69, 46],
  [41, 50],
  [13, 43],
  [27, 18],
  [55, 13],
];

export function track(w, h, world) {
  const ratio = w / h;
  const shape = ratio > 3.25 ? "flat" : ratio > 1.66 && w >= 480 ? "wide" : ratio > 1.06 ? "mid" : "tall";
  const vertical = shape === "tall",
    square = shape === "mid";
  const flip = world % 2 === 1;
  const d = Math.max(
    41,
    Math.min(
      w * (vertical ? 0.132 : square ? 0.104 : 0.074),
      h * (vertical ? 0.113 : square ? 0.135 : 0.18),
      88,
    ),
  );
  // Space for the full detective over the highest stone, including a hop.
  const clearance = d * 1.75 + 7;
  const profile = ridges[world];
  const coords = vertical
    ? trails[world]
    : square
      ? middle.map(([x, y], i) => [
          x,
          y + (profile[i] - ridges[0][i]) * Math.min(0.075, Math.max(0, (h - 260) / 500)),
        ])
      : ridgeX.map((x, i) => [x, profile[i]]);
  const path = coords.map(([x, y]) => [((flip ? 100 - x : x) * w) / 100, Math.max((y * h) / 100, clearance)]);
  if (shape === "wide" && w < 506) {
    // On a 480px ridge the usual 9.8% pitch is under 48px. Even out the
    // spare space after reserving a 50px centre distance for each pair.
    const gaps = path.slice(1).map(([, y], i) => {
      const dy = y - path[i][1];
      return Math.sqrt(Math.max(44 ** 2, 50 ** 2 - dy ** 2));
    });
    const margin = 27;
    const spare = (w - 2 * margin - gaps.reduce((a, b) => a + b, 0)) / gaps.length;
    let x = margin;
    path.forEach((point, i) => {
      if (i) x += gaps[i - 1] + spare;
      point[0] = flip ? w - x : x;
    });
  }
  return { shape, flip, d, path, start: [flip ? w + 56 : -56, h * 0.91] };
}
