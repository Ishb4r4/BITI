import { postcards, punch } from "./postcards.js";
import { postcardDeck, stampCard } from "../src/trail.mjs";
import { cinema } from "./cinema.js";
import { total, perWorld, getWorld, settingOf, canTap, target, isLevel } from "../src/trail.mjs";
import {
  legacyKeys,
  scoreOf,
  missingStar,
  starCount,
  trailKey,
  tripKey,
  empty,
  readBook,
  nextStop,
  mergeBook,
  collect,
  exportTrail,
  importTrail,
  stageRun,
  input,
  tripNote,
  openTrip,
  secondClue,
  remix,
} from "../src/fieldbook.mjs";
import { places } from "../src/lanterns.mjs";
import { enamel } from "./miniatures.js";
import { atlas, layAtlas, album, celebration, noMotion, levelCount } from "./atlas.js";
import { lastPart, promptFor } from "./clues.js";
import { investigate, soundLabel, showMotion, carryOver } from "./investigation.js";

const same = (a, b) => a && b && a.marks === b.marks && a.step === b.step && a.ceiling === b.ceiling;
const freshVariant = () => 1 + Math.floor(Math.random() * 0xfffffffe);
const actionId = (el) => el?.closest?.("[data-lx]")?.dataset.lx;
const clickNumber = (id) => Number(id.slice(id.indexOf("-") + 1));

export function expedition({ tr, audio, say, sound, muted, language, story, short, entering }) {
  const root = document.createElement("main");
  root.id = "platform";
  root.className = "lx";
  const find = (s) => root.querySelector(s);
  const button = (id) => find(`[data-lx="${id}"]`);
  const active = () => root.isConnected;
  const focus = (el) => el?.focus({ preventScroll: true });
  let book = empty(),
    saved = true,
    run = null,
    paused = null,
    revisit = false,
    world = 0,
    report = null;
  let frame = 0,
    revealed = false;
  let page = "",
    pending = null,
    dispose = null,
    timeout = 0,
    stamp = 0,
    tens = false;
  const current = () => nextStop(book);
  const here = () => getWorld(current());
  const finished = () => book.marks.length === total;
  const partlyClosed = () => run?.s.solved && !lastPart(run.p);
  const live = () => run && (!run.s.solved || partlyClosed());
  function cancel() {
    clearTimeout(timeout);
    timeout = 0;
  }
  function after(ms, fn) {
    cancel();
    timeout = setTimeout(() => {
      timeout = 0;
      if (active()) fn();
    }, ms);
  }
  function setLang() {
    document.documentElement.lang = tr("pt-BR", "en");
    document.title = "BITI · " + tr("As 15 lanternas", "The 15 lanterns");
  }
  function flush() {
    cancel();
    dispose?.();
    dispose = null;
    stamp++;
  }
  function change(view) {
    flush();
    tens = false;
    page = view;
    root.dataset.screen = view;
    if (view !== "album") pending = null;
    root.removeAttribute("aria-labelledby");
    for (const key of [
      "state",
      "kind",
      "level",
      "part",
      "rank",
      "line",
      "size",
      "stop",
      "chain",
      "room",
      "stamped",
      "carry",
      "finished",
      "earned",
    ])
      delete root.dataset[key];
    window.scrollTo(0, 0);
  }
  function read() {
    try {
      return readBook(localStorage.getItem(trailKey));
    } catch {
      saved = false;
      return null;
    }
  }
  function store() {
    const old = read();
    book = mergeBook(book, old);
    try {
      if (!same(book, old)) localStorage.setItem(trailKey, JSON.stringify(book));
      saved = same(book, read());
    } catch {
      saved = false;
    }
    // If persistent storage is blocked or full, a separate copy can still
    // survive a reload in this tab. Never promise it will survive closing it.
    try {
      if (!saved) sessionStorage.setItem(trailKey, JSON.stringify(book));
      else if (sessionStorage.getItem(trailKey)) sessionStorage.removeItem(trailKey);
    } catch {
      /* The map still offers the player a portable copy. */
    }
  }
  // Historical records stay available in the album, but are never
  // converted into stars or a live checkpoint on the new route.
  function archive() {
    let previous = empty();
    for (const where of ["localStorage", "sessionStorage"]) {
      try {
        for (const key of legacyKeys)
          previous = mergeBook(previous, readBook(window[where].getItem(key), key));
      } catch {
        /* The active run does not require an archive. */
      }
    }
    return previous.marks.length ? previous : null;
  }
  function recover() {
    book = mergeBook(book, read());
    let reconcile = false;
    try {
      const temporary = readBook(sessionStorage.getItem(trailKey));
      if (temporary) {
        book = mergeBook(book, temporary);
        reconcile = true;
      }
    } catch {
      /* Play continues in memory. */
    }
    if (reconcile) store();
  }
  function readSession() {
    try {
      const restored = openTrip(book, sessionStorage.getItem(tripKey));
      paused = restored.paused;
      revisit = !!restored.run && restored.run.p.id <= book.marks.length;
      return restored.run;
    } catch {
      return null;
    }
  }
  function checkpoint() {
    // Victories are stored first. This log only restores an unfinished clue
    // in this tab. Replaying an earlier level must not evict a live clue.
    try {
      sessionStorage.setItem(tripKey, tripNote(run, revisit ? paused : null));
    } catch {
      /* Still playable in memory. */
    }
  }
  function clearStale() {
    if (paused && (paused.p.id !== current() || paused.p.part !== book.step || finished())) paused = null;
  }
  function update(e) {
    if (e.key !== trailKey || !e.newValue) return;
    const next = readBook(e.newValue);
    if (!next) return;
    const before = book;
    book = mergeBook(book, next);
    if (!same(book, next)) store();
    if (same(book, before)) return;
    clearStale();
    // Do not replace the current puzzle or its rules under a player's finger.
    if (page === "cinema") return showCinema(frame, revealed);
    if (page === "map") {
      const prev = actionId(document.activeElement);
      showMap(world === getWorld(nextStop(before)) ? here() : world, null, false, false);
      if (prev) focus(button(prev) || find(".lx-go"));
    }
  }
  function render(fresh = true, moveFocus = false) {
    if (fresh) {
      change("puzzle");
      report = null;
      entering();
      const setting = settingOf(run.p);
      audio.score(setting, Math.min(2, Math.floor(run.p.rank / 2) + (run.p.part > 1 ? 1 : 0)));
    }
    const text = investigate(root, run, tr, muted(), revisit, fresh);
    if (!saved && run.s.solved) {
      const flag = document.createElement("strong");
      flag.className = "lx-unsaved";
      flag.textContent = tr("Não salvo", "Not saved");
      find(".lx-comment").replaceChildren(flag, tr(". Abra a lanterna no mapa.", ". Tap the map lantern."));
      text.note += tr(
        " Não salvou aqui. Abra a lanterna no mapa para guardar.",
        " Not saved here. Open the map’s lantern to save a file.",
      );
    }
    if (moveFocus) {
      focus(find("h1"));
      say(tr("Fase ", "Level ") + run.p.id + ". " + text.sub + " " + text.note);
    }
    return text;
  }
  function play(id = current(), moveFocus = true, bonus = false) {
    if (!isLevel(id) || id > current()) return;
    cancel();
    const fromReel = page === "cinema" || (page === "puzzle" && run?.reel && run.p.id === id);
    // Opening a replay is safe even during a partly solved final investigation.
    if (live() && run.p.id === id && !bonus) {
      if (partlyClosed()) run = secondClue(run);
    } else {
      if (live() && !revisit && !partlyClosed()) paused = run;
      clearStale();
      if (paused && paused.p.id === id) {
        run = paused;
        paused = null;
      } else run = stageRun(book, id, id <= book.marks.length ? freshVariant() : 0, bonus);
    }
    if (fromReel) run = { ...run, reel: true, bonus: false };
    revisit = id <= book.marks.length;
    world = run.p.world;
    checkpoint();
    render(true, moveFocus);
  }
  function storyLabel() {
    if (!active() || page !== "map") return;
    button("story").disabled = document.readyState === "loading";
  }
  function showMap(index = here(), recap = null, walk = false, moveFocus = true) {
    if (!Number.isInteger(index) || !places[index]) return;
    change("map");
    world = index;
    report = recap;
    audio.score(world, 0);
    root.innerHTML = enamel + atlas({ book, tr, world, report, inside: live(), unavailable: !saved });
    soundLabel(root, muted(), tr);
    dispose = layAtlas(root, world, book, walk);
    if (moveFocus) {
      focus(find("h1"));
      say(find("#lx-caption").textContent + ". " + find(".lx-go").textContent);
    }
  }
  function showAlbum(status = "", detail = false) {
    change("album");
    root.innerHTML = enamel + album({ book, tr, status, pending, saved, previous: archive() });
    audio.score(world, 0);
    soundLabel(root, muted(), tr);
    if (detail) {
      const anchor = button("accept") || find("#lx-feedback");
      anchor.scrollIntoView({ block: "nearest" });
      focus(button("accept") || find(".lx-backup:not(.lx-archive) summary"));
      say(status || find(".lx-confirm p")?.textContent || "");
    } else if (!saved && book.marks.length) {
      find(".lx-backup:not(.lx-archive)").scrollIntoView({ block: "nearest" });
      focus(button("save-trip"));
      say(find(".lx-backup:not(.lx-archive) p").textContent);
    } else focus(find("h1"));
  }
  // The bonus is a pocket game: it cannot replace a suspended campaign,
  // write stars, or advance the trail. Return to the view that launched it.
  let hand = null,
    fromMap = false;
  function showCards(entering = false, answered = false) {
    change("postcards");
    root.innerHTML = enamel + postcards(hand, tr);
    soundLabel(root, muted(), tr);
    const heading = find("h1");
    if (entering || answered) punch(root, entering);
    if (hand.solved) focus(button("post-next"));
    else if (entering) focus(heading);
    else if (answered) focus(find(".pc-pin:enabled"));
    say(
      heading.textContent + ". " + find(".pc-title p").textContent + " " + find(".pc-desk>span").textContent,
    );
  }
  function pickCard(id) {
    if (id === "post-back") {
      hand = null;
      if (fromMap) showMap(world, report);
      else showAlbum();
      focus(button("postcards") || find("h1"));
      return;
    }
    if (id === "post-next" && hand.solved) {
      hand = hand.round === 2 ? postcardDeck(freshVariant(), 0) : postcardDeck(hand.seed, hand.round + 1);
      audio.cue("tap");
      return showCards(true);
    }
    if (!id.startsWith("card-")) return;
    const next = stampCard(hand, clickNumber(id));
    if (hand === next) return;
    hand = next;
    audio.cue(hand.solved ? (hand.round === 2 ? "win" : "stamp") : "switch", hand.round);
    showCards(false, true);
  }
  function showCinema(index, end = false, anchor = "") {
    const lit = Math.floor(book.marks.length / perWorld);
    if (!lit || pending) return;
    frame = index === undefined ? Math.min(world, lit - 1) : (index + lit) % lit;
    revealed = end && starCount(book, frame) === perWorld * 3;
    change("cinema");
    root.innerHTML = enamel + cinema(book, frame, revealed, tr);
    soundLabel(root, muted(), tr);
    audio.score(frame, 1);
    const heading = find("h1");
    focus((anchor && button(anchor)) || heading);
    say(
      heading.textContent +
        ". " +
        find(".dt-script p").textContent +
        " " +
        find(".dt-script small").textContent,
    );
  }
  function party() {
    if (!finished()) return;
    change("party");
    world = here();
    report = null;
    root.innerHTML = enamel + celebration({ book, tr, saved });
    audio.score(places.length - 1, 2);
    focus(find("h1"));
    say(find(".lx-ending p").textContent);
  }
  function present() {
    const { p, s } = run;
    const data = promptFor(run, tr);
    const star = scoreOf(run);
    const note = p.variant ? data.sub : data.note;
    return { id: p.id, note, star };
  }
  function travel(auto = false) {
    if (!run?.s.solved || !lastPart(run.p)) return;
    const { p } = run;
    if (run.reel) return showCinema(p.world);
    if (run.bonus) return showMap(here());
    if (revisit || p.id !== book.marks.length) return showMap(p.world);
    if (finished()) return party();
    const recap = present();
    showMap(here(), recap, true);
    if (auto) {
      if (noMotion()) play();
      else after(p.id % 10 === 0 ? 1350 : 960, () => play());
    }
  }
  let choices = [],
    drawnAt = 0;
  function surprise() {
    const known = book.marks.length;
    const draw = remix(book, known === drawnAt ? choices : [], run?.p);
    if (!draw) return;
    choices = draw.remaining;
    drawnAt = known;
    play(draw.id, true, true);
  }
  function onward() {
    if (!run?.s.solved || page !== "puzzle") return;
    if (lastPart(run.p)) return run.bonus ? surprise() : travel(true);
    const arrival = carryOver(root);
    run = secondClue(run);
    checkpoint();
    render(true, true);
    arrival?.(run.p);
    audio.cue("tap");
  }
  function returnMap() {
    if (page !== "puzzle") return;
    if (run.s.solved && lastPart(run.p)) return travel();
    showMap(run.bonus ? here() : run.p.world);
  }
  function tick(key, keyboard) {
    const next = input(run, key);
    if (run === next) return;
    run = next;
    const { p, s } = run;
    if (s.solved) {
      // Crossing a boundary never depends on a timeout, CSS or motion.
      const before = starCount(book, p.world);
      book = collect(book, p.id, p.part, scoreOf(run));
      store();
      run.best = Number(book.marks[p.id - 1]) || 0;
      run.encore = lastPart(p) && before < perWorld * 3 && starCount(book, p.world) === perWorld * 3;
      clearStale();
    }
    checkpoint();
    const text = render(false);
    showMotion(root, run, key);
    if (s.solved) {
      const end = lastPart(p);
      audio.cue(end ? (p.id % 10 === 0 ? "final" : "win") : "stamp", p.part % 4);
      say(text.title + " " + text.sub + " " + text.note);
      focus(button("next"));
      if (end && !keyboard && !revisit && (scoreOf(run) === 3 || p.id === 1)) after(2100, () => travel());
    } else {
      const assist = key === "hint" || key === "look";
      const miss = s.misses.includes(key);
      audio.cue(
        assist ? "clue" : miss ? "switch" : p.kind === "wire" ? "tap" : "select",
        Math.min(8, s.hits.length + 1),
      );
      say(
        key === "study" || key === "look"
          ? text.title + " " + text.sub + " " + text.note
          : miss || assist || s.hits.length
            ? text.note
            : text.sub,
      );
      if (keyboard) {
        const candidate = s.preview
          ? "study"
          : s.help === 2
            ? "pick-" + target(p, s)
            : canTap(p, s, key)
              ? "pick-" + key
              : null;
        focus(candidate ? button(candidate) : find('[data-lx^="pick-"]:enabled'));
      }
    }
  }
  function download(history = false) {
    const source = history ? archive() : book;
    if (!source?.marks.length) return;
    const link = document.createElement("a");
    try {
      const url = URL.createObjectURL(new Blob([exportTrail(source, history)], { type: "application/json" }));
      link.href = url;
      link.download = (history ? "BITI-anterior-" : "BITI-") + source.marks.length + ".json";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch {
      showAlbum(tr("Este navegador bloqueou o arquivo.", "This browser blocked the file."), true);
    }
  }
  async function inspect(e) {
    if (page !== "album" || e.target.id !== "lx-import") return;
    const file = e.target.files?.[0];
    if (!file) return;
    const now = ++stamp;
    let x = null;
    let prior = null;
    try {
      if (file.size <= 320) {
        const raw = await file.text();
        x = importTrail(raw, true);
        if (!x) prior = importTrail(raw);
      }
    } catch {
      /* Keep all current progress. */
    }
    if (stamp !== now || !active()) return;
    pending = x;
    if (prior)
      return showAlbum(
        tr("Trilha anterior com ", "Previous trail with ") +
          levelCount(prior, tr) +
          tr(". Seus recordes ficam separados nesta aventura.", ". This adventure keeps its own records."),
        true,
      );
    showAlbum(
      x
        ? ""
        : tr(
            "Esse arquivo não é uma trilha do BITI. Suas fases continuam aqui.",
            "This isn't a BITI trail. Your progress is safe.",
          ),
      true,
    );
  }
  function addTrip() {
    if (!pending) return;
    const prev = book;
    book = mergeBook(book, pending);
    pending = null;
    store();
    if (book.marks.length > prev.marks.length || book.step > prev.step) {
      run = null;
      paused = null;
      revisit = false;
      checkpoint();
    }
    world = here();
    report = null;
    showAlbum(
      tr("Trilhas reunidas. Abra o mapa para continuar.", "Trails combined. Open the map to continue."),
      true,
    );
  }
  function choose(id, keyboard = false) {
    if (!active() || !id) return;
    clearDigits();
    cancel();
    if (id === "sound") {
      sound();
      soundLabel(root, muted(), tr);
      return;
    }
    if (id === "language") return language();
    if (page === "postcards") return pickCard(id);
    if (
      id === "postcards" &&
      (page === "album" || page === "map" || (page === "puzzle" && run.p.id === 5 && run.s.solved)) &&
      !pending &&
      book.marks.length >= 5
    ) {
      fromMap = page !== "album";
      if (page === "puzzle") {
        world = here();
        report = present();
      }
      hand = postcardDeck(freshVariant(), 0);
      audio.cue("tap");
      return showCards(true);
    }
    if (page === "puzzle") {
      if (id === "next") return onward();
      if (id === "retry" && run.s.solved && lastPart(run.p)) return play(run.p.id, true, run.bonus);
      if (id === "map") return returnMap();
      if (id.startsWith("pick-")) return tick(clickNumber(id), keyboard);
      if (["hint", "look", "study"].includes(id)) return tick(id, keyboard);
      return;
    }
    if (id === "album") return showAlbum();
    if (page === "cinema") {
      if (id === "rewind" || id === "forward")
        return showCinema(frame + (id === "rewind" ? -1 : 1), false, id);
      if (id === "practice") return play(missingStar(book, frame));
      if (id === "screening") {
        audio.cue(revealed ? "tap" : "win");
        showCinema(frame, !revealed, "screening");
      }
      return;
    }
    if (id === "bonus") return surprise();
    if (page === "album") {
      if (id === "unfold") return showMap(world, report);
      if (id === "cinema") return showCinema();
      if (id === "chase" && !pending) return play(missingStar(book));
      if (id.startsWith("place-")) return showMap(clickNumber(id));
      if (id === "save-trip") return download();
      if (id === "save-history") return download(true);
      if (id === "accept") return addTrip();
      if (id === "decline") {
        pending = null;
        showAlbum(tr("Nada mudou.", "No changes made."), true);
      }
      return;
    }
    if (page !== "map") return;
    if (id === "play") return play();
    if (id === "resume" && live()) return play(run.p.id);
    if (id === "short") return short();
    if (id === "story" && document.readyState !== "loading") return story();
    if (id === "ending") return party();
    if (id === "previous" || id === "following") return showMap(world + (id === "previous" ? -1 : 1));
    if (id === "home-map") return showMap();
    if (id.startsWith("level-")) {
      const n = clickNumber(id);
      if (!isLevel(n)) return;
      if (n <= current()) return play(n);
      const msg =
        world === here()
          ? tr(
              `Primeiro, jogue a fase ${current()}. É a casa dourada!`,
              `Start at level ${current()}. It's the gold spot!`,
            )
          : tr(
              `Resolva a fase ${n - 1} para abrir a ${n}. Agora você está na ${current()}.`,
              `Solve level ${n - 1} to open ${n}. You're on level ${current()}.`,
            );
      find("#lx-caption").textContent = msg;
      say(msg);
    }
  }
  // The 4×4 boards have more than nine cells. Move in screen coordinates
  // so arrow controls also work when a phone rotates or a row is disabled.
  function neighborKey(e, k) {
    const picks = Array.from(root.querySelectorAll('[data-lx^="pick-"]:enabled'));
    if (!picks.length) return;
    e.preventDefault();
    const origin = e.target.closest('[data-lx^="pick-"]');
    if (!origin) return focus(picks[0]);
    const vertical = k === "arrowup" || k === "arrowdown";
    const sign = k === "arrowleft" || k === "arrowup" ? -1 : 1;
    const center = (el) => {
      const b = el.getBoundingClientRect(),
        x = b.x + b.width / 2,
        y = b.y + b.height / 2;
      return vertical ? [y, x] : [x, y];
    };
    const [at, across] = center(origin);
    let nearby = null,
      score = Infinity;
    for (const tile of picks) {
      const [a, b] = center(tile);
      const ahead = (a - at) * sign,
        side = Math.abs(b - across);
      if (ahead < 2) continue;
      const distance = ahead + side * 3;
      if (distance < score) {
        score = distance;
        nearby = tile;
      }
    }
    focus(nearby);
  }
  function clearDigits() {
    if (!tens) return;
    tens = false;
    find("#lx-sub").textContent = promptFor(run, tr).sub;
  }
  // In counting and weighing puzzles a digit refers to the answer printed
  // on the button. There is never both 1 and 10+ in the same set of choices.
  // Keep a two-digit entry open without racing a timeout.
  function answerNumber(digit) {
    const { p, s } = run;
    if (s.solved) return;
    const value = (tens ? 10 : 0) + Number(digit);
    clearDigits();
    const k = p.options.indexOf(value);
    if (k !== -1) {
      if (canTap(p, s, k)) choose("pick-" + k, true);
    } else if (value === 1 && p.options.some((n) => n >= 10)) {
      tens = true;
      const prompt = tr("1… Digite o segundo algarismo.", "1… Type the second digit.");
      find("#lx-sub").textContent = prompt;
      say(prompt);
    } else say(tr("Escolha um número da tela.", "Choose a number on the screen."));
  }
  function key(e) {
    if (
      e.defaultPrevented ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.isComposing ||
      e.repeat ||
      e.target.closest("input")
    )
      return;
    const k = e.key.toLowerCase();
    if (page === "puzzle" && (run.p.kind === "count" || run.p.kind === "scale") && /^[0-9]$/.test(k)) {
      e.preventDefault();
      return answerNumber(k);
    }
    if (tens) {
      clearDigits();
      if (k === "backspace" || k === "delete") {
        e.preventDefault();
        return say(find("#lx-sub").textContent);
      }
    }
    if (k === "tab") {
      cancel();
      return;
    }
    let id;
    if (k === "m") id = "sound";
    if (k === "escape")
      id =
        page === "puzzle"
          ? "map"
          : page === "album"
            ? "unfold"
            : page === "map"
              ? live()
                ? "resume"
                : "home-map"
              : "album";
    if (page === "postcards") {
      if (k === "escape") id = "post-back";
      if (/^[1-5]$/.test(k) && +k <= hand.windows[0].length) id = "card-" + (+k - 1);
      if (k === "enter" && !e.target.closest("button") && hand.solved) id = "post-next";
    } else if (page === "puzzle") {
      if (["arrowleft", "arrowright", "arrowup", "arrowdown"].includes(k)) return neighborKey(e, k);
      if (/^[1-9]$/.test(k)) id = "pick-" + (+k - 1);
      if (k === "enter" && !e.target.closest("button"))
        id = run.s.solved ? "next" : run.s.preview ? "study" : null;
    } else if (page === "cinema" && Math.floor(book.marks.length / perWorld) > 1) {
      if (k === "arrowleft") id = "rewind";
      if (k === "arrowright") id = "forward";
    } else if (page === "map") {
      if (k === "arrowleft") id = "previous";
      if (k === "arrowright") id = "following";
      if (k === "enter" && !e.target.closest("button")) id = actionId(find(".lx-go"));
    }
    if (id) {
      e.preventDefault();
      choose(id, true);
    }
  }
  root.addEventListener("change", inspect);
  root.addEventListener("click", (e) => {
    const item = e.target.closest("[data-lx]");
    if (item && !item.disabled && root.contains(item)) choose(item.dataset.lx, e.detail === 0);
  });
  return {
    get active() {
      return active();
    },
    key,
    refreshStory: storyLabel,
    open(moveFocus, hash) {
      setLang();
      recover();
      document.body.classList.add("quick-open");
      document.body.append(root);
      window.addEventListener("storage", update);
      document.addEventListener("DOMContentLoaded", storyLabel, { once: true });
      if (!run) run = readSession();
      if (hash === "#map") showMap(here(), null, false, moveFocus);
      else if (live()) play(run.p.id, moveFocus);
      else if (finished()) party();
      else if (book.marks.length && !book.step) showMap(here(), null, false, moveFocus);
      else play(current(), moveFocus);
    },
    close() {
      if (!active()) return;
      flush();
      document.removeEventListener("DOMContentLoaded", storyLabel);
      window.removeEventListener("storage", update);
      root.remove();
      root.replaceChildren();
      document.body.classList.remove("quick-open");
      say("");
    },
    translate() {
      setLang();
      if (page === "puzzle") render();
      else if (page === "postcards") showCards();
      else if (page === "album") showAlbum();
      else if (page === "cinema") showCinema(frame, revealed);
      else if (page === "map") showMap(world);
      else party();
      focus(button("language"));
    },
  };
}
