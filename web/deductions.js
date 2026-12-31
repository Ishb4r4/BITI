// Move the piece the player actually picked. All feedback is decoration:
// state is final before the first frame. The next input never waits.
function trace(root, source, destination, arc, delay = 0) {
  if (!source || !destination) return;
  const a = source.getBoundingClientRect(),
    b = destination.getBoundingClientRect();
  if (!a.width || !b.width) return;
  const size = Math.max(24, Math.min(a.width, b.width, 82));
  const x = a.left + a.width / 2,
    y = a.top + a.height / 2;
  const dx = b.left + b.width / 2 - x,
    dy = b.top + b.height / 2 - y;
  const ghost = source.cloneNode(true);
  ghost.classList.add("lx-flight");
  ghost.setAttribute("aria-hidden", "true");
  ghost.style.cssText = `left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px`;
  root.append(ghost);
  const pos = (x, y, scale, spin) => `translate(${x}px,${y}px) scale(${scale}) rotate(${spin}deg)`;
  const effect = ghost.animate(
    [
      { transform: pos(0, 0, 0.9, 0), opacity: 0.3 },
      { transform: pos(dx * 0.28 + arc * 0.7, dy * 0.24 - 20, 1.18, arc * 0.4), opacity: 1, offset: 0.32 },
      { transform: pos(dx * 0.72 + arc * 0.62, dy * 0.65 - 18, 1.1, -arc * 0.32), opacity: 1, offset: 0.61 },
      { transform: pos(dx, dy, 1, 0), opacity: 1, offset: 0.87 },
      { transform: pos(dx, dy, 1.12, 0), opacity: 0 },
    ],
    { duration: 416, delay, id: "biti-proof", easing: "ease-in-out", fill: "both" },
  );
  effect.oncancel = effect.onfinish = () => ghost.remove();
  destination.animate([{ transform: "scale(1)" }, { transform: "scale(1.17)" }, { transform: "scale(1)" }], {
    id: "biti-land",
    duration: 214,
    delay: delay + 333,
    easing: "ease-out",
  });
}
export function explainMove(root, p, s, key, box) {
  if (!s.hits.includes(key)) return;
  const source = box.querySelector(".q-pin");
  if (p.swap) {
    // Follow each matching picture across the pair, on opposite curves.
    const row = p.rows[key];
    const bag = box.querySelectorAll(".q-bag .q-pin");
    box.querySelectorAll(".q-bubble .q-pin").forEach((item, i) => {
      const j = row.bag.indexOf(row.said[i]);
      if (i !== j) trace(root, item, bag[j], i < j ? -37 : 37, i < j ? 0 : 65);
    });
  } else if (p.kind === "lost") {
    const i = p.before.indexOf(p.options[key]);
    const back = root.querySelectorAll(
      p.link ? ".dt-row.prior .dt-print .q-pin" : ".lx-strip:first-child .q-pin",
    );
    trace(root, source, back[i], i < p.before.length / 2 ? -25 : 25);
  } else if (p.kind === "shade") {
    const home = root.querySelectorAll(p.link ? ".dt-row.selected .dt-outline .q-pin" : ".lx-shadow .q-pin");
    if (p.beam) trace(root, source, home[s.hits.length - 1], 26);
    else
      box.querySelectorAll(".q-pin").forEach((item, i) => trace(root, item, home[i], i ? 25 : -25, 65 * i));
    if (p.beam && s.solved) {
      const light = document.createElement("span");
      light.className = "lx-flare";
      light.setAttribute("aria-hidden", "true");
      root.querySelector(".lx-stage")?.append(light);
      const effect = light.animate(
        [
          { transform: "rotate(-82deg)", opacity: 0 },
          { opacity: 0.86, offset: 0.35 },
          { transform: "rotate(28deg)", opacity: 0 },
        ],
        { id: "biti-lighthouse", delay: 260, duration: 810, easing: "ease-out", fill: "both" },
      );
      effect.onfinish = effect.oncancel = () => light.remove();
    }
  } else if (p.kind === "pattern") {
    const strip = root.querySelectorAll(p.link ? ".dt-row.selected .dt-print .q-pin" : ".lx-repeat .q-pin");
    trace(root, source, strip[p.missing], 22);
    for (const [i, x] of strip.entries())
      if (i % p.period === p.missing % p.period)
        x.animate(
          [{ transform: "translateY(0)" }, { transform: "translateY(-11%)" }, { transform: "translateY(0)" }],
          { id: "biti-ripple", duration: 280, delay: 415 + 105 * Math.floor(i / p.period) },
        );
  }
}
