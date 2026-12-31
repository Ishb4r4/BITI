// A first look, not an extra tutorial screen. Trace the two pieces to
// compare on a *matching* bag, or the order to read a new tool. Never
// delay input. No answer is hidden when the player elects reduced motion.
const demos = {
  1: [".q-seat:nth-child(2) .q-bubble .q-item", ".q-seat:nth-child(2) .q-bag .q-item"],
  3: [
    ".q-seat:first-child .q-bubble .q-item:first-child",
    ".q-seat:first-child .q-bag .q-item:first-child",
    ".q-seat:first-child .q-bubble .q-item:last-child",
    ".q-seat:first-child .q-bag .q-item:last-child",
  ],
  4: [".q-seat:first-child .q-bubble .q-item", ".q-seat:first-child .q-bag .q-item"],
  6: [".lx-strip:first-child", ".lx-strip:last-child", ".lx-gap"],
  8: [".dt-order>.dt-seal", ".dt-row.selected .dt-seal", ".dt-row.prior", ".dt-row.selected .lx-gap"],
  11: [".lx-shadow"],
  12: [".lx-shadow .lx-chip"],
  16: [".lx-shadow .lx-chip"],
  21: [".lx-repeat .lx-chip"],
  31: [".lx-wanted .lx-chip", ".lx-box"],
  33: [".dt-task .dt-seal", ".dt-order>.dt-seal", ".dt-row.selected .dt-label"],
  34: [".lx-wanted .lx-chip", ".lx-box"],
  35: [".dt-task .dt-seal", ".dt-order>.dt-seal", ".dt-ledger"],
  41: [".lx-origin", ".lx-route .lx-direction"],
  51: [".lx-panel .i-bolt", ".lx-rotor .lx-rotate", ".lx-panel .i-light"],
  61: [".lx-echo .lx-chip"],
  66: [".lx-echo .lx-chip"],
  71: [".lx-search .lx-chip"],
  76: [".lx-search>span"],
  81: [".lx-mirror .lx-chip"],
  91: [".lx-skygrid .active-row", ".lx-gap"],
  96: [".lx-skygrid .active-row", ".lx-gap"],
  101: [".lx-values>span", ".lx-pan .lx-chip"],
  106: [".lx-values>span", ".lx-pan .lx-chip"],
  111: [".lx-person:first-child .lx-said", ".lx-person:first-child .lx-packed"],
  121: [".dt-letter:first-child", ".dt-letter:last-child"],
  131: [".dt-buoy"],
  132: [".dt-buoy"],
  134: [".dt-buoy"],
  141: [
    ".dt-cut .lx-chip:first-child",
    ".dt-cut .ic",
    ".dt-cut .lx-chip:last-child",
    ".dt-filmstrip .lx-gap",
  ],
  143: [".dt-cut .ic"],
  116: [
    ".lx-person:first-child .lx-said .lx-chip:first-child",
    ".lx-person:first-child .lx-packed .lx-chip:first-child",
    ".lx-person:first-child .lx-said .lx-chip:last-child",
    ".lx-person:first-child .lx-packed .lx-chip:last-child",
  ],
};
const active = new WeakMap();
export function firstLook(root, { p, s }, fresh) {
  const previous = active.get(root);
  if (previous) {
    previous.forEach((a) => a.cancel());
    active.delete(root);
  }
  if (
    !fresh ||
    p.variant ||
    s.solved ||
    s.last !== null ||
    s.help ||
    s.hits.length ||
    (p.id === 8 ? p.part !== 1 : p.id === 33 ? p.part !== 1 : p.id === 35 ? p.part !== 2 : p.part !== 0)
  )
    return;
  const selectors = demos[p.id];
  if (!selectors || !root.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const elements = selectors.flatMap((selector) => [...root.querySelectorAll(selector)]);
  if (p.kind === "mirror") elements.reverse();
  const track = elements.map((node, i) =>
    node.animate(
      [
        { outline: "0px solid #ffe46100", outlineOffset: "2px" },
        { outline: "3px solid #ffda44", outlineOffset: "3px", offset: 0.32 },
        { outline: "3px solid #fffac9", outlineOffset: "3px", offset: 0.61 },
        { outline: "0px solid #ffe46100", outlineOffset: "5px" },
      ],
      {
        delay: 420 + i * (elements.length < 4 ? 480 : 315),
        duration: 625,
        easing: "ease-in-out",
        id: "biti-look-" + i,
      },
    ),
  );
  if (track.length) active.set(root, track);
}
