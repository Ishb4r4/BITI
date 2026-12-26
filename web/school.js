// The Guide lives above the active scene, including a letter or an invitation.
// Closing a lesson never refires the action that brought the player here.
import {
  lessons,
  lessonStep,
  readStep,
  progress,
  studyKey,
  onlyKnown,
  grouped,
  modes,
  visits,
  reversal,
} from "../src/notebook.mjs";
import { passenger, num } from "../src/night-cases.mjs";
import { portrait } from "./night-faces.js";
import { icon } from "./night-art.js";
import { dialArt, esc, label, pressed } from "./club-art.js";
import { itemName } from "./clock-board.js";
import { cherry } from "./opening.js";
import { picture, bindPictures } from "./picture-book.js";

const btn = (action, html, cls = "", extra = "") =>
  `<button type="button" data-school="${action}" class="${cls}" ${extra}>${html}</button>`;
const keys = (list, fn) => list.map(fn).join("");
const caseId = (id) => (id?.startsWith("case") ? +id.slice(4) : 0);
export const studyButton = (tr) =>
  btn(
    "open",
    icon("book") + `<span>${tr("Guia", "Guide")}</span>`,
    "metal school-nav",
    label(tr("Guia do Biti", "Biti’s Guide")),
  );
const letters = "ABC";

function journal() {
  let local = true,
    p = progress(null);
  function read() {
    if (local)
      try {
        p = progress(localStorage.getItem(studyKey));
      } catch {
        local = false;
      }
    return p;
  }
  function save(change) {
    change(read());
    p = progress(JSON.stringify(p));
    if (local)
      try {
        localStorage.setItem(studyKey, JSON.stringify(p));
      } catch {
        local = false;
      }
  }
  return {
    read,
    save,
    get saved() {
      return local;
    },
  };
}

export function school(ctx) {
  const { tr, audio, voice } = ctx,
    book = journal();
  const t = (s) => (s?.includes("|") ? tr(...s.split("|")) : s || "");
  const modal = document.createElement("dialog");
  modal.className = "school";
  modal.setAttribute("aria-labelledby", "learn-title");
  modal.setAttribute("aria-describedby", "learn-description");
  const q = (sel) => modal.querySelector(sel);
  const visible = () => modal.open;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let path = [],
    current = 0,
    state,
    page,
    context = [],
    source,
    returnFocus,
    reading = "",
    group = 0;
  const step = () => path[current],
    id = () => step()?.id;
  const isStill = () => reduced.matches || book.read().still;
  const speech = () => `<span data-listen>${tr("Ouvir", "Listen")}</span>`;
  const tool = (action, symbol, help, extra = "") =>
    btn(action, icon(symbol), "school-tool", label(help) + " " + extra);
  const endIcon = icon("arrow");
  const goButton = (text, key = "next") => btn(key, text + endIcon, "book-go");
  const artTitle = (k) => t(lessons[k][0].title);
  function start(opener = document.activeElement) {
    if (modal.open) return;
    returnFocus = opener;
    document.body.append(modal);
    ctx.silence();
    document.documentElement.classList.add("reading-book");
  }
  function stop(abort = false) {
    if (!modal.isConnected) return;
    voice.stop();
    audio.stop();
    audio.chapter(abort ? null : ctx.mood());
    document.documentElement.classList.remove("reading-book");
    modal.close();
    modal.remove();
    modal.innerHTML = "";
    if (!abort) {
      // Translating the underlying case or toggling sound rebuilds its
      // toolbar while the dialog is open. Return to the new Guide button.
      if (!returnFocus?.isConnected && returnFocus?.dataset?.school === "open")
        returnFocus = document.querySelector('[data-school="open"]');
      if (returnFocus?.isConnected && returnFocus !== document.body && !returnFocus.disabled)
        returnFocus.focus({ preventScroll: true });
      else
        (document.querySelector("#sheet[open] #sheet-title") || document.querySelector("#title"))?.focus({
          preventScroll: true,
        });
    }
    returnFocus = null;
    source = null;
    path = [];
  }
  function focus(which) {
    if (!modal.open) modal.showModal();
    const el = q(which || "#learn-title") || q("#learn-title");
    el?.focus({ preventScroll: true });
  }
  function skin(markup, which = "", keep = false) {
    voice.stop();
    const scroll = modal.scrollTop;
    modal.dataset.screen = page;
    modal.classList.toggle("book-still", isStill());
    modal.innerHTML = markup;
    bindPictures(modal);
    modal.scrollTop = keep ? scroll : 0;
    focus(which);
  }
  function paintTools() {
    const still = isStill(),
      mute = ctx.muted();
    const back = page === "play" && current > 0 ? "back" : page === "history" ? "library" : null;
    const stopText =
      page === "play"
        ? source?.review
          ? tr("Guia", "Guide")
          : source?.extra
            ? tr("Fechar", "Close")
            : tr("Pular", "Skip")
        : tr("Fechar", "Close");
    const tools = `${back ? tool(back, "back", tr("Voltar uma página", "Go back one page")) : ""}
  ${tool("sound", mute ? "mute" : "sound", mute ? tr("Ligar som", "Turn sound on") : tr("Desligar som", "Mute sound"), pressed(!mute))}
  ${reduced.matches ? "" : tool("still", still ? "play" : "pause", still ? tr("Retomar animações", "Resume animation") : tr("Pausar animações", "Pause animation"), pressed(still))}
  ${ctx.canTranslate() ? btn("lang", tr("EN", "PT"), "school-tool", label(tr("Play in English", "Jogar em português"))) : ""}
  ${btn("close", stopText + (page === "play" && !source?.review ? "" : icon("x")), "school-leave")}`;
    return `<div class="book-tools">${tools}</div>`;
  }
  function heroCaption(category, number = "") {
    return `<div class="book-kicker"><span>${category} ${number}</span>${btn("read", icon("sound") + speech(), "school-read", pressed(false) + " " + label(tr("Ouvir esta página", "Listen to this page")))}</div>`;
  }
  function dotbar(n, count) {
    if (count < 2) return "";
    return `<div class="book-counter" aria-label="${tr("Página ", "Page ")}${n + 1} / ${count}">${Array.from({ length: count }, (_, i) => `<i class="${i === n ? "here" : i < n ? "past" : ""}"></i>`).join("")}</div>`;
  }
  function makePath(ids) {
    return onlyKnown(ids).flatMap((k) => lessons[k].map((_, ix) => ({ id: k, ix })));
  }
  function begin(ids, options = {}) {
    const p = book.read();
    const list = onlyKnown(ids);
    if (!options.review) context = list;
    if (!options.review && ((!p.auto && !options.extra) || visible())) return;
    const todo =
      options.review || options.extra ? list : list.filter((id) => !visits(p, id, options.away).includes(id));
    if (!todo.length) return;
    source = options;
    path = makePath(todo);
    current = 0;
    start();
    openStep();
  }
  function openStep() {
    state = {
      picks: [],
      right: false,
      wrong: -1,
      flipped: 0,
      viewed: false,
      lit: [],
      level: ctx.level(),
      coach: false,
    };
    draw();
  }
  const row = () => {
    const s = lessonStep(id(), step().ix, source.away);
    if (!s.levels || !(source.caseNo > 1)) return s;
    return {
      ...s,
      line: `Sou o Biti, detetive do trem! Você entrou no caso ${num(source.caseNo)}. Vamos recuperar o último minuto antes da meia-noite.|I’m Biti, the train detective! You joined case ${num(source.caseNo)}. Let’s recover the last minute before midnight.`,
    };
  };
  const endTitle = () =>
    source.review
      ? tr("Voltar ao Guia", "Back to Guide")
      : source.caseNo
        ? tr("Jogar o caso ", "Play case ") + num(source.caseNo)
        : t(source.last) || tr("Agora é sua vez", "Your turn");
  const navText = () =>
    current === path.length - 1
      ? endTitle()
      : id() === "modes"
        ? tr("Treinar no ", "Practice on ") + t(modes[state.level][0])
        : path[current + 1].id === "modes"
          ? tr("Escolher a ajuda", "Choose help")
          : tr("Continuar", "Continue");
  function setScene() {
    const k = id(),
      i = step().ix;
    const mood = k === "intro" ? (i < 2 ? 0 : 1) : k === "party" || k === "venue" ? 2 : k === "modes" ? 0 : 1;
    audio.chapter(mood);
  }
  function draw(which = "", keep = false) {
    page = "play";
    setScene();
    const k = id(),
      s = row(),
      part = step().ix;
    const story = k === "intro",
      n = caseId(k);
    const tag = reversal.includes(k)
      ? tr("Sua vez de ensinar", "You teach Biti")
      : story
        ? tr("O começo", "The beginning")
        : k === "modes"
          ? tr("Escolha a ajuda", "Choose help")
          : n && !source.away
            ? tr("Treino · Caso ", "Practice · Case ") + num(n)
            : tr("Treino livre", "Free practice");
    const tally = story
      ? `· ${part + 1}/4`
      : path.length > 1 && !path.some((p) => p.id === "intro")
        ? `· ${current + 1}/${path.length}`
        : "";
    const io = s.action ? "next" : state.right ? "" : "opt:1";
    const showPicture = !s.levels;
    const night = showPicture
      ? picture(s.art, {
          spot: io ? s.spot : null,
          action: s.action ? t(s.action) : t(s.task),
          button: io,
          alt: t(s.detail),
          fresh: !keep,
        })
      : "";
    const text = `<h2 id="learn-title" tabindex="-1">${t(s.title)}</h2><p id="learn-description">${t(s.line)}</p>`;
    modal.dataset.lesson = k;
    modal.dataset.index = part;
    modal.dataset.state = state.right ? "done" : state.wrong !== -1 ? "try" : "open";
    const dots = s.captions
      ? `<div class="scene-cast">${[0, 1, 2].map((j) => `<span>${passenger(j, tr)}</span>`).join("")}</div>`
      : story
        ? dotbar(part, 4)
        : dotbar(part, lessons[k].length);
    const body = `<div class="lesson-paper">${heroCaption(tag, tally)}${text}
  <div class="practice-box">${activity(s)}</div>
  <div class="book-voice" role="status"></div></div>`;
    const style = s.levels ? "level-book" : story ? "story-book" : "work-book";
    skin(
      `<div class="lesson-shell ${style}">${paintTools()}<article class="lesson-card">
  ${showPicture ? `<div class="book-image">${night}${dots}</div>` : ""}${body}
  </article></div>`,
      which,
      keep,
    );
    point();
    reading = speechText(s);
  }
  function pickLevel() {
    return `<div class="book-modes">${keys(modes, ([name, sub, note, symbol], i) =>
      btn(
        "level:" + i,
        `<span class="level-medal">${icon(symbol)}</span><span><b>${t(name)} <em>${t(sub)}</em></b><span>${t(note)}</span></span>${icon(state.level === i ? "check" : "plus")}`,
        "study-choice",
        pressed(i === state.level),
      ),
    )}</div>
   <p class="mode-help">${source.review ? tr("Este treino não muda seu jogo. Toque no nome do modo durante a partida para trocar.", "Practice leaves your game alone. Tap the mode name in a case to switch.") : tr("Primeira vez? Recomendo o Guiado.", "First time? Try Guided.")}</p>
   ${goButton(source.review ? tr("Entendi", "Got it") : navText())}`;
  }
  function optionText(opt, s) {
    const [kind, a, b] = opt.visual.split(":");
    const title = t(opt.label);
    const after = tr(" depois ", " after ");
    switch (kind) {
      case "watch":
        return (
          itemName(a, tr) + tr(", hora ", ", hour ") + b + (title ? tr(", etiqueta ", ", tag ") + title : "")
        );
      case "beat":
        return (
          tr("Fita ", "Tape ") + a.split("").join(" ") + tr(", passe ", ", pass ") + b.split("").join(" ")
        );
      case "claim":
        return passenger(+a, tr) + ". " + title;
      case "icon":
        return s.before ? title + ", " + itemName(a, tr) : title;
      case "group":
        return (
          title +
          " " +
          opt.visual
            .split(":")
            .slice(1)
            .map((id) => passenger(+id, tr))
            .join(", ")
        );
      case "bag":
        return (
          title +
          ". " +
          (s.flip
            ? itemName(state.flipped ? b : a, tr)
            : tr("Antes ", "Before ") + itemName(a, tr) + after + itemName(b, tr))
        );
      default:
        return title;
    }
  }
  function tile(opt, s) {
    const [kind, a, b] = opt.visual.split(":");
    const title = t(opt.label);
    const person = (who) => portrait(+who, "idle");
    switch (kind) {
      case "cherry":
        return `<span class="mini-cherry">${cherry}</span>` + title;
      case "watch":
        return dialArt(a, +b) + (title ? `<b class="serial">№ ${title}</b>` : "");
      case "face":
        return `<span class="little-rider">${person(a)}</span>${title}`;
      case "group":
        return `<span class="little-rider">${person(a)}${b ? person(b) : ""}</span><b>${title}</b>`;
      case "claim":
        return `<span class="school-speaker">${passenger(+a, tr)}</span><span>${title}</span>`;
      case "bag":
        return `<span class="mini-bag">${s.flip ? icon(state.flipped ? b : a) : icon(a) + icon("arrow") + icon(b)}</span>${title}`;
      case "beat":
        return `<b>${a}</b>${icon("down")}<b>${b}</b>`;
      case "icon":
        return icon(a) + `<span>${title}</span>`;
      default:
        return `<span>${title}</span>`;
    }
  }
  // Model the next gesture, but leave the tap to the learner. This has no
  // route into the evidence, the scoring system or a running race.
  function model(s) {
    if (!state.coach || state.right || !s.targets) return null;
    if (s.flip && !state.viewed)
      return ["flip:1", tr("Toque em Depois para ver a segunda foto.", "Tap After for the second picture.")];
    if (s.lights) {
      for (const i of [0, 1])
        if (!state.lit.includes(i))
          return [
            "beam:" + i,
            i
              ? tr("Agora ilumine a hora.", "Now light the hour.")
              : tr("Acenda a pista do desenho primeiro.", "Light up the picture clue first."),
          ];
    }
    const i = s.sequence ? s.targets[state.picks.length] : s.targets.find((n) => !state.picks.includes(n));
    const label = optionText(s.options[i], s);
    return ["opt:" + i, tr(`Toque aqui comigo. ${label}`, `Tap along with me. ${label}`)];
  }
  function point() {
    if (page !== "play") return;
    const item = model(row());
    if (!item) return;
    const el = q(`.practice-box [data-school="${item[0]}"]`);
    if (!el) return;
    el.classList.add("book-demo");
    el.setAttribute("aria-describedby", "follow-biti");
    return el;
  }
  function activity(s) {
    if (s.action) return goButton(t(s.action));
    if (s.levels) return pickLevel();
    const { picks, right, wrong, lit } = state;
    const many = s.targets.length > 1;
    const kind = s.options[0].visual.split(":")[0];
    const task = `<p class="practice-question" id="learn-question">${t(s.task)}</p>`;
    const bar = s.flip
      ? `<div class="practice-tabs">${[tr("Antes", "Before"), tr("Depois", "After")].map((v, i) => btn("flip:" + i, v, "", pressed(state.flipped === i))).join("")}</div>`
      : s.bags
        ? `<p class="school-tip">${tr("Antes", "Before")} ${icon("arrow")} ${tr("Depois", "After")}</p>`
        : "";
    const light = s.lights
      ? `<div class="practice-tabs">${s.lights.map((val, i) => btn("beam:" + i, i ? icon("clock") + tr("Hora ", "Hour ") + val : icon(val) + itemName(val, tr), "", pressed(lit.includes(i)))).join("")}</div>`
      : "";
    const progress = many
      ? `<div class="practice-count">${s.sequence ? s.targets.map((_, i) => `<b>${picks[i] !== undefined ? letters[picks[i]] : "·"}</b>`).join("") : `<b>${picks.length} / ${s.targets.length}</b>`}</div>`
      : "";
    const tagSet = s.before
      ? `<div class="tag-set"><b>${tr("Antes", "Before")}</b><div>${s.before.map(([id, shape]) => `<span role="img" ${label(passenger(id, tr) + ", " + itemName(shape, tr))}>${icon(shape)}${passenger(id, tr)}</span>`).join("")}</div><b>${tr("Agora", "Now")}</b></div>`
      : "";
    const view = s.sample ? `<div class="sample-clock">${dialArt(...s.sample)}</div>` : tagSet;
    const opts = keys(s.options, (item, n) => {
      const chosen = picks.includes(n);
      const [, a, b] = item.visual.split(":");
      const fits = !s.lights || lit.every((i) => s.lights[i] === (i ? +b : a));
      const status =
        chosen && kind === "claim"
          ? tr("Falsa", "False")
          : chosen
            ? icon("check")
            : wrong === n
              ? icon("retry")
              : s.worked === n
                ? tr("Verdade", "True")
                : "";
      const symbol = status ? `<span class="study-mark">${status}</span>` : "";
      const clarify = chosen
        ? tr(" · Certo", " · Correct")
        : wrong === n
          ? tr(" · Tente de novo", " · Try again")
          : s.worked === n
            ? tr(" · Verdade", " · True")
            : "";
      const cls =
        "practice-choice" +
        (wrong === n ? " reconsider" : "") +
        (chosen ? " found" : "") +
        (s.worked === n ? " worked" : "") +
        (fits ? "" : " dim");
      const copy = optionText(item, s);
      return btn(
        "opt:" + n,
        tile(item, s) + symbol,
        cls,
        pressed(chosen) + " " + label(copy + clarify) + (right ? ' aria-disabled="true"' : ""),
      );
    });
    const hand = model(s);
    const feedback = right
      ? t(s.why)
      : wrong === -2
        ? tr("Abra a foto Depois para comparar.", "Open After to compare the pictures.")
        : wrong >= 0
          ? t(s.options[wrong].no || s.wrong) ||
            tr(
              "Confira a próxima letra. Você mantém os acertos.",
              "Check the next letter. Your correct taps stay put.",
            )
          : picks.length
            ? t(s.explain?.[picks.at(-1)]) ||
              (s.sequence
                ? tr("Muito bem! Continue a sequência.", "Great! Keep playing the pattern.")
                : tr("Uma já foi! Ache a outra.", "That’s one! Find the other one."))
            : s.lights && lit.length
              ? lit.length === 2
                ? tr(
                    "As duas pistas juntas. Toque no relógio que ficou aceso.",
                    "Both clues together. Tap the watch still lit.",
                  )
                : tr(
                    "Toque na outra pista para juntar as luzes.",
                    "Tap the other clue to combine the lights.",
                  )
              : "";
    const tip = s.tip ? `<p class="school-tip">${t(s.tip)}</p>` : "";
    const style = `practice-options practice-${kind} ${s.layout || ""} ${s.grid ? "practice-grid" : ""} ${s.mono ? "practice-mono" : ""}`;
    return `${task}${view}${tip}${bar}${light}<div role="group" aria-labelledby="learn-question" style="--choices:${s.options.length}" class="${style}">${opts}</div>
    <div class="report-zone" role="status" aria-live="polite" aria-atomic="true">
    ${feedback ? `<div class="practice-feedback ${right ? "correct" : wrong !== -1 ? "again" : ""}">${icon(right ? "check" : wrong !== -1 ? "retry" : "light")}<span>${feedback}</span>${progress}</div>` : progress}
    ${hand ? `<p id="follow-biti">${icon("light")}<span>${hand[1]}</span></p>` : ""}
    </div>${!hand && !right && wrong !== -1 ? btn("coach", icon("light") + tr("Biti, me mostra", "Show me, Biti"), "book-together") : ""}${right && reversal.includes(id()) ? earned(id()) : ""}${right ? goButton(navText()) : ""}`;
  }
  function speechText(s) {
    const notes = [
      t(s.title),
      t(s.line),
      t(s.detail),
      s.captions ? q(".scene-cast")?.innerText : "",
      t(s.task),
      t(s.tip),
    ];
    if (s.before)
      notes.push(
        tr("Antes.", "Before."),
        ...s.before.map(([id, shape]) => passenger(id, tr) + " " + itemName(shape, tr) + "."),
        tr("Agora.", "Now."),
      );
    if (s.options) notes.push(...s.options.map((item) => optionText(item, s)));
    if (s.levels) notes.push(...modes.map(([name, sub, note]) => [name, sub, note].map(t).join(". ")));
    notes.push(q(".practice-feedback")?.innerText, q("#follow-biti")?.innerText, t(s.action));
    return notes.filter(Boolean).join(" ");
  }
  function refresh(which, move = false) {
    const s = row();
    voice.stop();
    modal.dataset.state = state.right ? "done" : state.wrong !== -1 ? "try" : "open";
    q(".practice-box").innerHTML = activity(s);
    q(".book-voice").textContent = "";
    reading = speechText(s);
    const modelled = point();
    const next = modelled || q(state.right ? ".book-go" : `[data-school="${which}"]`);
    next?.focus({ preventScroll: true });
    if (state.right) q(".book-target")?.remove();
    if (move) {
      const anchor = state.right ? q(".book-go") : q(".book-together") || q(".report-zone");
      if (anchor) anchor.scrollIntoView({ block: "nearest" });
    }
    if (modelled) modelled.scrollIntoView({ block: "nearest" });
  }
  function choose(n) {
    const s = row();
    if (state.right || !s.options?.[n]) return;
    if (s.flip && !state.viewed) {
      state.wrong = -2;
      refresh("opt:" + n, true);
      return;
    }
    const result = readStep(s, state.picks, n);
    state.right = result.complete;
    state.picks = result.picks;
    state.wrong = result.ok ? -1 : n;
    if (s.music) audio.cue("select", [0, 4, 1][n]);
    else audio.cue(!result.ok ? "switch" : state.right ? "clue" : "stamp");
    refresh("opt:" + n, true);
  }
  function skip() {
    if (page === "play" && source?.review) return library();
    if (page === "play")
      book.save((p) => {
        for (const { id } of path) visits(p, id, source.away).push(id);
      });
    stop();
  }
  function advance() {
    const s = row();
    if (!s.action && !s.levels && !state.right) return;
    const k = id();
    if (s.levels && !source.review && source.change) {
      const next = source.change(state.level);
      const seen = book.read().seen;
      path = [
        ...path.slice(0, current + 1),
        ...makePath(next.filter((k) => !seen.includes(k) && !["modes", "intro"].includes(k))),
      ];
    }
    if (step().ix === lessons[k].length - 1)
      book.save((p) => {
        p.done.push(k);
        if (!source.review) visits(p, k, source.away).push(k);
      });
    if (++current >= path.length) {
      const review = source.review,
        extra = source.extra;
      if (review) library();
      else {
        stop();
        if (extra) ctx.taught();
      }
      audio.cue("stamp");
      return;
    }
    openStep();
    audio.cue(id() === "intro" && step().ix === 2 ? "switch" : "tap");
  }

  function earned(current) {
    const done = book.read().done;
    const count = reversal.filter((k) => done.includes(k) || k === current).length;
    if (!count) return "";
    const message =
      count === 3 ? tr("Parceiro do Biti!", "Biti’s partner!") : tr("Você ensinou o Biti", "You taught Biti");
    return `<div class="shelf-stamp">${icon(count === 3 ? "crown" : "star")}${message} · ${count}/3</div>`;
  }
  function library(keep = false, target = "") {
    page = "library";
    source = { review: true };
    audio.chapter(0);
    delete modal.dataset.lesson;
    delete modal.dataset.state;
    const p = book.read();
    const [topic, ...ids] = grouped[group];
    const done = ids.filter((id) => p.done.includes(id)).length;
    const chapters = keys(grouped, ([name], i) => btn("chapter:" + i, t(name), "", pressed(i === group)));
    const now = ctx.objective();
    const here = now || (context.length && lessons[context[0]][0]);
    const titleLine = now ? now.title : here ? t(here.title) : "";
    const goal = now ? now.goal : here ? t(here.line) : "";
    const detail = now
      ? now.detail
      : tr("Treine aqui e volte de onde parou.", "Practice here, then resume where you left off.");
    const about = tr("Seu palpite fica guardado enquanto treina.", "Your picks stay put while you practice.");
    const overview = `<div class="now-reading">${titleLine ? `<b>${titleLine}</b>` : ""}
   <p id="learn-description">${goal} ${detail}</p></div>`;
    const actionList = keys(ids, (k) =>
      btn(
        "lesson:" + k,
        `${caseId(k) ? `<span>${num(caseId(k))}</span>` : icon("play")}<span>${artTitle(k)}</span>${icon(p.done.includes(k) ? "check" : "arrow")}`,
        "lesson-link" + (p.done.includes(k) ? " learned" : ""),
        p.done.includes(k) ? label(artTitle(k) + tr(", concluído", ", complete")) : "",
      ),
    );
    const quick = context.filter((k) => k !== "modes" && k !== "intro");
    const from = quick.length
      ? btn("rehearse", icon("light") + tr("Treinar esta parte", "Practice this part"), "book-go")
      : "";
    const automatic = p.auto
      ? tr("Treinos automáticos ligados", "Automatic lessons on")
      : tr("Treinos automáticos desligados", "Automatic lessons off");
    const title = tr("Guia do Biti", "Biti’s Guide");
    reading = [titleLine, goal, detail, about].filter(Boolean).join(" ");
    const bar = `<div class="shelf-page"><h2 id="learn-title" tabindex="-1">${title}</h2>
   ${heroCaption(now ? tr("O que faço agora?", "What do I do next?") : tr("Treino desta parte", "Practice this part"))}${overview}<div class="book-voice" role="status"></div>
   <div class="book-pair">${from}${btn("history", icon("book") + tr("Rever a história", "Story so far"), "book-alt")}</div>
   <small class="shelf-resume">${about}</small>
   ${earned()}
   <div class="shelf-tabs">${chapters}</div>
   <div class="shelf-count"><b>${t(topic)}</b><span>${done} / ${ids.length}</span></div>
   <div class="shelf-meter"><i style="width:${(100 * done) / ids.length}%"></i></div>
   <div class="shelf-links">${actionList}</div>
   <div class="shelf-settings">${btn("toggle", icon(p.auto ? "check" : "plus") + automatic, "", pressed(p.auto))}
   <small>${tr("Mostro cada novidade só na primeira vez. Se desligar, você ainda pode treinar por aqui.", "I show each lesson on your first visit. Switch off to open lessons only from this Guide.")}</small>
   ${book.saved ? "" : `<p>${tr("Sem armazenamento. O Guia lembra dos treinos só até recarregar.", "No storage. Lesson progress lasts only until reload.")}</p>`}</div>
   ${goButton(tr("Voltar ao jogo", "Back to game"), "close")}</div>`;
    skin(`<div class="lesson-shell library-shell">${paintTools()}${bar}</div>`, target, keep);
    if (target) q(target)?.scrollIntoView({ block: "nearest" });
  }
  function history() {
    page = "history";
    const parts = ctx.cases();
    const summary = tr(
      "O Biti é o detetive do trem. A fatia que ia dividir com você sumiu quando o relógio parou às 23h59. Vocês querem recuperar o último minuto.",
      "Biti is the train detective. The slice he was saving for you vanished as the clock stopped at 11:59. You’re trying to get the last minute back.",
    );
    const cards = parts
      .map((s, i) => {
        if (!ctx.solved(i)) return "";
        const event = i === parts.length - 1 ? ctx.ending() : s.next;
        return `<li>${picture(i + 3, { fresh: false })}<div><b>${num(i + 1)} · ${s.station}</b><p>${event}</p></div></li>`;
      })
      .join("");
    reading =
      summary +
      " " +
      parts.map((x, i) => (ctx.solved(i) ? (i === 11 ? ctx.ending() : x.next) : "")).join(" ");
    skin(`<div class="lesson-shell library-shell">${paintTools()}<div class="shelf-page">
   ${heroCaption(tr("Linha da Meia-Noite", "Midnight Line"))}
   <h2 id="learn-title" tabindex="-1">${tr("Até aqui…", "So far…")}</h2><p id="learn-description">${summary}</p>
   <div class="book-voice" role="status"></div>
   ${btn("lesson:intro", icon("play") + tr("Rever a abertura", "Replay the opening"), "book-alt")}
   <ol class="book-history">${cards}</ol>
   ${goButton(tr("Voltar ao Guia", "Back to Guide"), "library")}</div></div>`);
  }
  function openLibrary(ids, opener) {
    start(opener);
    context = onlyKnown(ids);
    const relevant = context.filter((k) => k !== "intro" && k !== "modes");
    group = Math.max(
      0,
      grouped.findIndex((g) => g.includes(relevant[0])),
    );
    library();
  }
  function handle(raw, el) {
    const [action, value] = raw.split(":"),
      n = +value;
    if (action !== "read") voice.stop();
    const selector = `[data-school="${raw}"]`;
    if (action === "close") return skip();
    if (action === "read") {
      const status = q(".book-voice");
      if (status) status.textContent = "";
      voice.read(reading, 0, el, (msg) => {
        const note = q(".book-voice");
        if (note) {
          note.textContent = msg;
          note.scrollIntoView({ block: "nearest" });
        }
      });
      return;
    }
    if (action === "sound" || action === "still") {
      if (action === "sound") ctx.sound(!ctx.muted());
      else book.save((p) => (p.still = !p.still));
      modal.classList.toggle("book-still", isStill());
      q(".book-tools").outerHTML = paintTools();
      q(selector)?.focus({ preventScroll: true });
      return;
    }
    const redraw = () =>
      page === "library" ? library(true, selector) : page === "history" ? history() : draw(selector, true);
    if (action === "lang") {
      if (ctx.canTranslate()) {
        ctx.translate();
        redraw();
      }
      return;
    }
    if (action === "library") return library();
    if (action === "history") return history();
    if (action === "chapter") {
      group = n;
      library(true, selector);
      return;
    }
    if (action === "toggle") {
      book.save((p) => (p.auto = !p.auto));
      library(true, selector);
      return;
    }
    if (action === "lesson" || action === "rehearse") {
      const list = action === "lesson" ? [value] : context.filter((k) => k !== "intro" && k !== "modes");
      return begin(list, { review: true, away: action === "rehearse" && ctx.away() });
    }
    if (page !== "play") return;
    if (action === "back" && current > 0) {
      current--;
      openStep();
      return;
    }
    if (action === "next") return advance();
    if (action === "opt") return choose(n);
    if (action === "coach") {
      state.coach = true;
      state.wrong = -1;
      audio.cue("clue");
      refresh(raw, true);
      return;
    }
    if (action === "level") {
      state.level = n;
      audio.cue("select", n);
      refresh(raw);
      if (q(".book-go").getBoundingClientRect().top > innerHeight - 24)
        q(".book-go").scrollIntoView({ block: "nearest" });
      return;
    }
    if (action === "flip") {
      if (state.right) return;
      state.flipped = n;
      state.viewed ||= n === 1;
      if (!state.right) state.wrong = -1;
      audio.cue("switch");
      refresh(raw);
      return;
    }
    if (action === "beam") {
      if (state.right) return;
      state.lit = state.lit.includes(n) ? state.lit.filter((x) => x !== n) : [...state.lit, n];
      if (!state.right) state.wrong = -1;
      audio.cue("tap");
      refresh(raw);
    }
  }
  modal.addEventListener("click", (e) => {
    const el = e.target.closest("[data-school]");
    if (!el || el.getAttribute("aria-disabled") === "true") return;
    e.stopPropagation();
    handle(el.dataset.school, el);
  });
  modal.addEventListener("cancel", (e) => {
    e.preventDefault();
    skip();
  });
  modal.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    if (e.key.toLowerCase() === "m") {
      e.preventDefault();
      if (!e.repeat) handle("sound");
      return;
    }
    if (page !== "play") return;
    const n = Number(e.key) - 1;
    if (Number.isInteger(n) && n >= 0 && n < 9) {
      e.preventDefault();
      if (e.repeat) return;
      const el = q(`[data-school="${row().levels ? "level" : "opt"}:${n}"]`);
      el?.click();
    }
  });
  return {
    begin,
    openLibrary,
    visible,
    abort: () => stop(true),
    auto: () => book.read().auto,
    learned: (id) => book.read().done.includes(id),
  };
}
