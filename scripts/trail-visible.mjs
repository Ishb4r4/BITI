// A second player. It reads only drawings from the DOM (the sticker IDs,
// wire end points, weights and arrows) and uses the on-screen controls.
// It neither imports the puzzle engine nor reads a level's answer array.
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { chromium, firefox, webkit } from "playwright-core";

const engine = process.env.BROWSER_ENGINE || "chromium";
const browser = await { chromium, firefox, webkit }[engine].launch({
  executablePath: process.env[engine.toUpperCase() + "_PATH"] || undefined,
});
const game = fileURLToPath(new URL("../index.html", import.meta.url));
const errors = [];
function playFromClues({ limit, rematches }) {
  const root = document.querySelector("#platform");
  const all = (sel, node = root) => [...node.querySelectorAll(sel)];
  const one = (sel, node = root) => node.querySelector(sel);
  const label = () => one("h1")?.textContent + " " + one(".q-score")?.textContent;
  const check = (v, why) => {
    if (!v) throw Error(label() + " · " + why);
  };
  const exact = (a, desc) => {
    check(a.length === 1, desc + " has " + a.length + " solutions");
    return a[0];
  };
  const numbers = (arr) => arr.map((_, i) => i);
  const same = (a, b) => a.length === b.length && a.every((v, k) => v === b[k]);
  const item = (el) => one(".q-pin use", el)?.getAttribute("href");
  const stickers = (node) =>
    all(".q-pin use", node).map((el) => {
      const svg = el.closest("svg");
      const r = svg.getBoundingClientRect();
      check(
        r.width > 8 && r.height > 8 && getComputedStyle(svg).visibility !== "hidden",
        "invisible sticker",
      );
      return el.getAttribute("href");
    });
  let picks = 0;
  function press(el) {
    check(el && !el.disabled && el.getAttribute("aria-disabled") !== "true", "missing or disabled control");
    const rect = el.getBoundingClientRect();
    check(
      document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)?.closest("button") === el,
      "unreachable " + el.dataset.lx,
    );
    el.click();
  }
  const ctrl = (key) => one('[data-lx="' + key + '"]');
  const tap = (key) => press(ctrl(key));
  const pick = (k) => {
    tap("pick-" + k);
    picks++;
  };
  const options = () => all(".lx-option");
  const match = (seq) =>
    exact(
      numbers(options()).filter((i) => same(stickers(options()[i]), seq)),
      "icon row",
    );
  const numeral = (n) =>
    exact(
      numbers(options()).filter((i) => +options()[i].textContent === n),
      "number",
    );
  const numberOf = (sel) => parseInt(getComputedStyle(one(sel)).getPropertyValue("--cols"));
  const blanks = () => {
    let fills = 0;
    while (one(".lx-skygrid .lx-gap") && fills++ < 6) {
      const n = numberOf(".lx-skygrid");
      const slots = all(".lx-skygrid .lx-chip"),
        k = slots.indexOf(one(".lx-skygrid .lx-gap"));
      const offset = Math.floor(k / n) * n;
      const present = [...slots.slice(offset, offset + n), ...slots.filter((_, j) => j % n === k % n)].map(
        item,
      );
      pick(
        exact(
          numbers(options()).filter((j) => !present.includes(item(options()[j]))),
          "absent in row and column",
        ),
      );
    }
  };
  function circuit() {
    // Rebuild the graph from the first and last coordinates in each painted
    // stroke, then try every allowed turn. A lit fixed terminal is the source.
    const board = one(".lx-panel"),
      tiles = [...board.children];
    const n = Math.sqrt(tiles.length);
    const port = ([x, y]) => (y === 0 ? 1 : x === 100 ? 2 : y === 100 ? 4 : x === 0 ? 8 : 0);
    const masks = tiles.map((tile) => {
      const wire = one(".lx-wire path", tile);
      if (!wire) return 0;
      const seq = wire.getAttribute("d").match(/\d+/g).map(Number);
      return port(seq.slice(0, 2)) | port(seq.slice(-2));
    });
    const src = tiles.indexOf(one(".i-bolt", board).closest(".lx-fixed"));
    const dest = tiles.indexOf(one(".i-light", board).closest(".lx-fixed"));
    const knobs = numbers(tiles).filter((k) => tiles[k].nodeName === "BUTTON");
    const next = (k, d) => [k - n, k % n === n - 1 ? -1 : k + 1, k + n, k % n === 0 ? -1 : k - 1][d];
    const reaches = (state) => {
      const lit = new Set([src]);
      for (const k of lit)
        for (let d = 0; d < 4; d++) {
          const j = next(k, d);
          if (state[k] & (1 << d) && state[j] & (1 << ((d + 2) % 4))) lit.add(j);
        }
      return lit.has(dest);
    };
    const solutions = [];
    function rotate(depth, state, actions) {
      if (depth === knobs.length) {
        if (reaches(state)) solutions.push(actions);
        return;
      }
      const k = knobs[depth],
        initial = state[k];
      let a = actions;
      do {
        rotate(depth + 1, [...state], a);
        state[k] = (state[k] * 2) % 15;
        a = [...a, k];
      } while (state[k] !== initial);
    }
    check(!reaches(masks), "already connected");
    rotate(0, [...masks], []);
    exact(solutions, "connected wire configuration").forEach(pick);
    check(one(".i-light", one(".lx-panel")).closest(".lit"), "dark bulb after repair");
  }
  // Compare the visible stamped circles. No access to the game's choice
  // of active row, part number, puzzle metadata or answer fields.
  function readEnvelope() {
    if (!one(".dt-ledger")) return null;
    const readMark = (el) => {
      const box = el?.getBoundingClientRect();
      check(box && box.width >= 18 && box.height >= 18, "stamp unreadable");
      const pic = stickers(el);
      return pic.length ? exact(pic, "postmark") : el.textContent.trim();
    };
    const key = readMark(one(".dt-order>.dt-seal"));
    const selected = all(".dt-row:not(.prior)").filter(
      (row) => readMark(one(".dt-label .dt-seal", row)) === key,
    );
    const rows = selected.map((row) => one(".dt-print", row));
    if (one(".dt-product>.dt-seal")) {
      check(rows.length === 2, "expected two deliveries with same mark");
      return { count: rows.flatMap(stickers).filter((x) => x === item(one(".dt-product"))).length };
    }
    return { strip: exact(rows, "letter with our postmark") };
  }
  function solve() {
    const receipt = readEnvelope();
    const strip = receipt?.strip;
    if (one(".dt-mailbag")) {
      const letters = all(".dt-letter").map(stickers);
      const valid = letters[0].filter((x) => letters.every((row) => row.includes(x)));
      pick(match([exact(valid, "one stamp in every letter")]));
    } else if (one(".dt-reef")) {
      const cells = [...one(".dt-reef").children];
      const n = Math.sqrt(cells.length);
      check(Number.isInteger(n), "square water grid");
      const readings = numbers(cells).filter((k) => cells[k].matches(".dt-buoy"));
      check(readings.length > 0, "no buoy");
      const valid = numbers(cells).filter(
        (k) =>
          cells[k].nodeName === "BUTTON" &&
          readings.every(
            (i) =>
              Math.abs((k % n) - (i % n)) + Math.abs(Math.floor(k / n) - Math.floor(i / n)) ===
              +cells[i].textContent,
          ),
      );
      pick(exact(valid, "pearl position"));
    } else if (one(".dt-studio")) {
      const pieces = all(".dt-cut").map(stickers);
      const optionsList = options().map(item);
      const head = exact(
        optionsList.filter((x) => !pieces.some(([, y]) => x === y)),
        "first frame",
      );
      const line = [head];
      while (line.length < optionsList.length) {
        const next = exact(
          pieces.filter(([a]) => a === line.at(-1)),
          "next shot",
        )[1];
        check(!line.includes(next), "loop in film");
        line.push(next);
      }
      for (const shot of line) pick(match([shot]));
      check(same(stickers(one(".dt-filmstrip")), line), "film is out of order");
    } else if (one(".q-seat") || one(".lx-said")) {
      const duo = !!one(".lx-said");
      const rows = all(duo ? ".lx-person" : ".q-seat");
      const caught = numbers(rows).filter(
        (k) =>
          !same(
            stickers(one(duo ? ".lx-said" : ".q-bubble", rows[k])),
            stickers(one(duo ? ".lx-packed" : ".q-bag", rows[k])),
          ),
      );
      check(caught.length === (duo ? 2 : 1), "inconsistent passengers");
      caught.forEach(pick);
    } else if (one(".lx-strip") || one(".dt-row.prior")) {
      const [before, after] = strip
        ? [stickers(one(".dt-row.prior .dt-print")), stickers(strip)]
        : all(".lx-strip").map(stickers);
      const missing = before.filter((x) => !after.includes(x));
      check(missing.length === (before.length === 6 ? 2 : 1), "missing item count");
      for (const k of missing) pick(match([k]));
    } else if (one(".lx-shadow") || one(".dt-outline")) {
      const shapes = stickers(strip || one(".lx-shadow"));
      if (shapes.length === 3) {
        for (const k of shapes) pick(match([k]));
      } else pick(match(shapes));
    } else if (one(".lx-repeat") || (strip && one(".lx-gap", strip))) {
      const row = all(".lx-chip", strip || one(".lx-repeat")).map(item);
      check(row.filter((x) => !x).length === 1, "one empty spot");
      const period = numbers(row).filter((n) => n > 0 && n * 2 <= row.length);
      const valid = numbers(options()).filter((k) => {
        const fill = item(options()[k]);
        const line = row.map((x) => x || fill);
        return period.some((n) => line.slice(n).every((x, j) => x === line[j]));
      });
      pick(exact(valid, "repeated sequence"));
    } else if (receipt?.count != null) pick(numeral(receipt.count));
    else if (one(".lx-box")) {
      const wanted = stickers(one(".lx-wanted"));
      pick(numeral(stickers(one(".lx-box")).filter((x) => wanted.includes(x)).length));
    } else if (one(".lx-land")) {
      const n = numberOf(".lx-land");
      let k = [...one(".lx-land").children].indexOf(one(".lx-origin"));
      for (const arrow of all(".lx-direction", strip || root)) {
        const angle = parseInt(arrow.style.getPropertyValue("--turn"));
        k += [-n, 1, n, -1][1 + angle / 90];
      }
      pick(k);
    } else if (one(".lx-panel")) circuit();
    else if (one(".lx-echo")) {
      const row = stickers(one(".lx-echo"));
      if (ctrl("study")) {
        tap("study");
        check(stickers(one(".lx-echo")).length === 0, "memory answer still visible");
      }
      row.forEach((x) => pick(match([x])));
    } else if (one(".lx-search")) {
      const [need, avoid = []] = all(".lx-search>span").map(stickers);
      const rows = all(".lx-person").map(stickers);
      pick(
        exact(
          numbers(rows).filter(
            (i) => need.every((v) => rows[i].includes(v)) && !avoid.some((v) => rows[i].includes(v)),
          ),
          "witness",
        ),
      );
    } else if (one(".lx-mirror")) pick(match(stickers(one(".lx-mirror")).reverse()));
    else if (one(".lx-skygrid")) blanks();
    else if (one(".lx-values")) {
      const weights = new Map();
      for (const eq of all(".lx-values>span")) {
        const known = stickers(eq);
        const x = known.pop();
        const value = +eq.textContent.split("=")[1] - known.reduce((sum, y) => sum + weights.get(y), 0);
        check(Number.isInteger(value) && value > 0, "illegible legend");
        weights.set(x, value);
      }
      pick(numeral(stickers(strip || one(".lx-pan")).reduce((sum, k) => sum + weights.get(k), 0)));
    } else if (strip) {
      check(stickers(strip).length > 1, "missing mirror row");
      pick(match(stickers(strip).reverse()));
    } else throw Error("No visible clues on " + label());
    check(ctrl("next"), "verdict was incorrect");
  }
  let solved = 0;
  for (let i = 0; i < limit; i++) {
    if (rematches) {
      if (i === 0) tap("bonus");
      while (true) {
        solve();
        solved++;
        if (!/Outro|Another/.test(ctrl("next").textContent)) {
          tap("next");
          continue;
        }
        break;
      }
      check(/Outro|Another/.test(ctrl("next").textContent), "missing next surprise");
      tap("next");
    } else {
      solve();
      solved++;
      tap("next");
    }
  }
  return { picks, solved, finished: !!one(".lx-celebrate") };
}

try {
  for (const lang of ["pt", "en"]) {
    const p = await browser.newPage({
      viewport: { width: lang === "pt" ? 360 : 844, height: lang === "pt" ? 640 : 390 },
      locale: lang === "pt" ? "pt-BR" : "en-US",
      reducedMotion: "reduce",
    });
    p.on("pageerror", (e) => errors.push(String(e)));
    await p.route("**/*", (r) => {
      if (
        r.request().url().startsWith("https://game.test/BITI/") &&
        r.request().resourceType() === "document"
      )
        return r.fulfill({ path: game });
      errors.push("external request");
      return r.abort();
    });
    await p.goto("https://game.test/BITI/?lang=" + lang + "#case-1");
    await p.evaluate(() => document.fonts.ready);
    let count = 0;
    for (let i = 0; i < 45; i++) {
      const result = await p.evaluate(playFromClues, { limit: 10 });
      count += result.picks;
      assert.equal(result.finished, i === 44);
    }
    assert.equal(
      await p.locator(".lx-ending strong").textContent(),
      lang === "pt" ? "150 fases · 15 luzes · 450 ★" : "150 levels · 15 lights · 450 ★",
    );
    console.log(engine, lang, "450 puzzles solved from displayed evidence with " + count + " answers only");
    const more = await p.evaluate(playFromClues, { limit: 16, rematches: true });
    console.log("16 extra rounds from artwork", more.solved, "solved");
    await p.context().close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
