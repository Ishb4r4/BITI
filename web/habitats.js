// Fit scene props in the negative space of the actual cubic route. Compute
// only on map entry or resize. No animation loop or canvas is required.
import { vignette } from "./miniatures.js";
export function furnish(layer, world, segments, path, d, w, h) {
  const parent = layer.querySelector(".dt-scenery");
  if (!parent) return;
  const obstacles = [];
  for (const [x, y] of path) {
    obstacles.push([x, y, 0.74 * d], [x, y - d * 0.94, 0.59 * d]);
  }
  for (const s of segments) for (let k = 0; k < 9; k++) obstacles.push([...s.at(k / 9), 0.39 * d]);
  const place = layer.getBoundingClientRect();
  for (const landmark of layer.querySelectorAll(".lx-toys .lx-toy")) {
    const r = landmark.getBoundingClientRect();
    obstacles.push([r.x - place.x + r.width / 2, r.y - place.y + r.height / 2, r.width * 0.51]);
  }
  const gap = Math.max(12, Math.round(Math.min(w, h) / 24));
  const choices = [];
  // Points are fixed for each map, so the decorations don't move when
  // a player earns their next star or switches to an earlier level.
  for (let y = gap * 0.5 + h * 0.19; y < h * 0.95; y += gap) {
    for (let x = gap; x < w; x += gap) {
      let radius = Math.min(x, w - x, h - y, 1.15 * d);
      for (const [cx, cy, r] of obstacles) {
        const dx = x - cx,
          dy = y - cy;
        const square = dx * dx + dy * dy;
        if (square >= (r + radius) ** 2) continue;
        radius = Math.sqrt(square) - r;
        if (radius < d * 0.28) break;
      }
      if (radius >= d * 0.28) choices.push({ x, y, radius });
    }
  }
  const html = [];
  const spaces = (w * h) / (d * d);
  const limit = spaces > 135 ? 5 : spaces > 72 ? 4 : 3;
  for (let j = 0; j < limit && choices.length; j++) {
    let best = choices[0];
    for (const option of choices) if (option.radius > best.radius) best = option;
    const { x, y } = best;
    const r = Math.min(best.radius, d * [1.02, 0.79, 0.66, 0.61, 0.55][j]);
    if (r < Math.max(14, d * 0.325)) break;
    html.push(
      '<span class="dt-pocket dt-pocket-' +
        j +
        '" style="left:' +
        x +
        "px;top:" +
        y +
        "px;width:" +
        Math.round(r * 2) +
        'px">' +
        vignette(world, j < 3 ? j : (j % 2) + 1) +
        "</span>",
    );
    for (const it of choices) it.radius = Math.min(it.radius, Math.hypot(x - it.x, y - it.y) - r - d * 0.72);
  }
  parent.innerHTML = html.join("");
}
