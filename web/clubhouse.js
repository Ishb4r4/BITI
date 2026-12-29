import { newPocketCase, readPocketCase } from "../src/pocket-case.mjs";
import { pocketCasePage, savePocketPoster } from "./pocket-case.js";
import { passportPage } from "./passport.js";
import { maxBytes, exportTicket, readTicket, collectTicket } from "../src/passport.mjs";
import { saveScoreCard } from "./club-card.js";
import { newParty, partyScene, call, answerNote } from "./surprise.js";
import { roomLessons } from "../src/notebook.mjs";
import { icon } from "./night-art.js";
import { toggle } from "../src/detective.mjs";
import { nicknames, gear, wearing, validItem, slots, outfitCode } from "../src/wardrobe.mjs";
import { episode, special } from "../src/express-story.mjs";
import {
  calendar,
  missions,
  playConcert,
  allLetters,
  edition,
  pairResult,
  purchase,
  equip,
  finishCase,
  recordRun,
  claim,
  spin,
  unlocked,
  useLens,
} from "../src/club.mjs";
import {
  scoreStars,
  makeClocks,
  positions,
  clockAnswer,
  checkWatch,
  timeString,
  readReceipt,
  circuit,
} from "../src/clockwork.mjs";
import { btn, label, diamond, face, wrap, notice, pressed, gifts, wheelAngle, toolIcon } from "./club-art.js";
import {
  profilePage,
  chapterCards,
  shopCounter,
  travel,
  shopPage,
  confirmPage,
  haulPage,
  wheelPage,
  newsPage,
  feedbackPage,
  tasksPage,
} from "./club-pages.js";
import {
  clockRoom,
  closeClock,
  blankBoard,
  firstWatch,
  startClock,
  watchName,
  relaySeal,
  cardText,
} from "./clock-board.js";
import {
  liveLobby,
  waitingRoom,
  liveFinish,
  runResult,
  readyPage,
  setupRun,
  leaderPage,
  arenaPage,
} from "./friends.js";
import { radio, liveAllowed } from "./radio.js";

const memberOnly = new Set([
  "party",
  "clock",
  "resolved",
  "brief",
  "room",
  "finish",
  "prepare",
  "sending",
  "report",
]);
const storePages = ["passport", "identity", "shop", "store", "offer", "haul"];
const gamePages = ["press", "live", "arena", "leaders", "prepare", "room", "finish", "report", "sending"];
const navKeys = ["travel", "arena", "tasks", "shop", "mail"];
const roomCode = /^[BCDFGHJKMNPQRSTVWXYZ23456789]{6}$/;
const group = (page) =>
  storePages.includes(page)
    ? "shop"
    : gamePages.includes(page)
      ? "arena"
      : ["wheel", "tasks"].includes(page)
        ? "tasks"
        : ["mail", "suggest"].includes(page)
          ? "mail"
          : "travel";
// A draft may survive closing the panel, never a reload or a second tab.
const unsent = { type: 0, draft: "" };
const lowMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const dataN = (n, max) => Number.isInteger(n) && n >= 0 && n < max;
const pad = (n) => String(n).padStart(2, "0");
function draw100() {
  if (!globalThis.crypto?.getRandomValues) return Math.floor(Math.random() * 100);
  const a = new Uint8Array(1);
  do {
    crypto.getRandomValues(a);
  } while (a[0] >= 200);
  return a[0] % 100;
}
export function clubhouse(ctx, where, code = "") {
  const { root, tr, pocket, score, audio, speak, update, close, leave, openStory } = ctx;
  const q = (s) => root.querySelector(s);
  let tab = 0,
    pick = "",
    type = unsent.type,
    draft = unsent.draft,
    product = "",
    haul = null,
    page = "",
    result,
    setup,
    clock,
    series;
  let spinning = false,
    busy = false,
    dead = false,
    pulse,
    flashTimer,
    giveTimer,
    calendarTimer,
    wire,
    live,
    lastState = "",
    credited,
    reward,
    previousTime = 0,
    approvedCode = "";
  let returnTo = "",
    jam,
    mystery,
    teamView = false,
    pack = null,
    prompt = null,
    inputCode = "",
    joinCode = "";
  const actionNames = () => [
    tr("Viagem", "Travel"),
    tr("Duelo", "Play"),
    tr("Missões", "Tasks"),
    tr("Ateliê", "Outfits"),
    tr("Correio", "Mail"),
  ];
  const titles = () => ({
    press: tr("Enigma de bolso", "Pocket puzzle"),
    party: tr("Festa surpresa", "Surprise party"),
    travel: tr("Clube do Biti", "Biti’s club"),
    express: tr("O Vagão 13", "Car 13"),
    tasks: tr("Missões", "Missions"),
    wheel: tr("Roleta diária", "Daily wheel"),
    shop: tr("Ateliê", "Wardrobe"),
    passport: tr("Passaporte", "Passport"),
    identity: tr("Meu detetive", "My detective"),
    store: tr("Loja do trem", "Train store"),
    offer: tr("Conferir troca", "Review trade"),
    haul: tr("Sua encomenda", "Delivery"),
    arena: tr("Jogar com amigos", "Play with friends"),
    leaders: tr("Ranking", "Leaderboard"),
    mail: tr("Novidades", "What’s new"),
    suggest: tr("Sugestões", "Feedback"),
    brief: tr("Dossiê", "Case file"),
    clock: clock?.timed ? tr("Corrida", "Race") : tr("Os relógios", "The watches"),
    resolved: tr("Caso encerrado", "Case closed"),
    prepare: tr("Antes da partida", "Before you start"),
    report: tr("Placar", "Scores"),
    live: tr("Sala ao vivo", "Live room"),
    room: tr("Sala ao vivo", "Live room"),
    finish: tr("Placar da sala", "Room score"),
    sending: tr("Conectando…", "Connecting…"),
  });
  function context() {
    return {
      ...ctx,
      tr,
      p: pocket.user,
      lang: tr("pt", "en"),
      cal: calendar(),
      liveAllowed: liveAllowed(),
      teamView,
      tab,
      pick,
      product,
      haul,
      type,
      draft,
    };
  }
  function body(o) {
    switch (page) {
      case "press":
        return pocketCasePage(mystery, o);
      case "party":
        return partyScene(jam, o);
      case "travel":
        return travel(o);
      case "express":
        return chapterCards(o);
      case "tasks":
        return tasksPage(o);
      case "shop":
        return shopPage(o);
      case "identity":
        return profilePage(o);
      case "passport":
        return passportPage(o, pack);
      case "wheel":
        return wheelPage(o);
      case "store":
        return shopCounter(o);
      case "offer":
        return confirmPage(o);
      case "haul":
        return haulPage(o);
      case "mail":
        return newsPage(o);
      case "suggest":
        return feedbackPage(o);
      case "arena":
        return arenaPage(o);
      case "leaders":
        return leaderPage(o);
      case "brief":
        return startClock(clock, o);
      case "clock":
        return clockRoom(clock, o);
      case "resolved":
        return closeClock(clock, o);
      case "prepare":
        return readyPage(setup, o);
      case "report":
        return runResult(result, o);
      case "live":
        return liveLobby(o, approvedCode);
      case "sending":
        return notice("clock", tr("Abrindo uma sala privada…", "Opening a private room…"));
      case "room":
        return waitingRoom(live, o);
      case "finish":
        return liveFinish(live, o, reward);
    }
  }
  function navigation(o) {
    const section = group(page),
      items = actionNames();
    const prize =
      pocket.user.spin < o.cal.day || missions(o.p, o.cal, tr).some((t) => !t.claimed && t.have === t.target);
    return `<nav class="tabline" aria-label="${tr("Clube", "Club")}">${wrap(navKeys, (slot, i) => {
      const tag = (slot === "tasks" && prize) || (slot === "mail" && o.p.seen !== edition);
      return btn(
        slot,
        icon(["train", "duo", "star", "crown", "bell"][i]) +
          items[i] +
          (tag ? '<i class="dot-new"></i>' : ""),
        "club-tab",
        section === slot ? 'aria-current="page"' : "",
      );
    })}</nav>`;
  }
  function toast(value, html = false) {
    const target = q(".club-toast");
    if (!target || dead) return;
    clearTimeout(flashTimer);
    target.hidden = false;
    if (html) target.innerHTML = value;
    else target.textContent = value;
    flashTimer = setTimeout(() => (target.hidden = true), 3800);
  }
  function tick() {
    const el = q("#timer");
    if (!el || !clock?.timed) return;
    clock.elapsed = clock.live
      ? Math.max(0, clock.live.now - clock.live.start + (performance.now() - previousTime))
      : performance.now() - series.start;
    el.textContent = timeString(clock.elapsed);
  }
  function draw(target = page, keep = false) {
    if (dead) return;
    clearInterval(pulse);
    clearTimeout(flashTimer);
    clearTimeout(calendarTimer);
    const prev = q(".car-content")?.scrollTop || 0;
    const was = document.activeElement?.dataset.trip;
    const retained = keep && page === target ? document.activeElement?.id : "";
    if (q("#run-code")) inputCode = q("#run-code").value;
    if (q("#join-code")) joinCode = q("#join-code").value;
    if (page !== target) {
      speak.stop();
      if (page === "party") {
        audio.stop();
        audio.chapter(null);
      }
      if (target === "party") audio.chapter(2);
    }
    page = target;
    const o = context(),
      section = group(page);
    const playing = memberOnly.has(page);
    const title = titles()[page];
    const back = !navKeys.includes(page);
    const ranked = clock?.timed && page === "clock";
    const guide =
      ranked ||
      ["room", "sending", "finish", "report", "offer", "haul"].includes(page) ||
      (page === "party" && jam?.playing)
        ? ""
        : btn("guide", icon("book"), "cab-tool cab-guide", label(tr("Guia do Biti", "Biti’s Guide")));
    const wallet = btn(
      "store",
      diamond(o.p.gems),
      "cab-balance",
      label(tr("Loja, ", "Store, ") + o.p.gems + tr(" diamantes", " diamonds")),
    );
    const mute = ctx.muted();
    const translate = ["press", "prepare", "report", "live", "arena"].includes(page);
    const locale = btn(
      "language",
      tr("EN", "PT"),
      "cab-tool",
      label(tr("Play in English", "Jogar em português")),
    );
    root.dataset.view = page;
    root.innerHTML = `<div class="passenger-cabin${playing ? " during" : ""}">
  <header class="cab-header">
  ${back ? toolIcon("back", tr("Voltar", "Back"), "back") : btn("identity", face(o.p, "idle"), "mini-player", label(tr("Meu detetive", "My detective")))}
  <h2 id="sheet-title" tabindex="-1">${title}</h2>
  ${guide}
  ${translate ? locale : playing ? "" : wallet}
  ${toolIcon(mute ? "mute" : "sound", mute ? tr("Ligar som", "Sound on") : tr("Desligar som", "Mute"), "sound")}
  ${toolIcon("x", tr("Fechar", "Close"), "exit")}
  </header>
  <section class="car-content" tabindex="-1">${body(o)}</section>
  ${playing ? "" : navigation(o)}
  <div class="club-toast" role="status" hidden></div></div>`;
    if (!root.open) root.showModal();
    if (q("#run-code")) q("#run-code").value = inputCode;
    if (q("#join-code") && joinCode) q("#join-code").value = joinCode;
    if (keep) q(".car-content").scrollTop = prev;
    const keyboard =
      keep && was
        ? [...root.querySelectorAll("[data-trip]")].find((el) => el.dataset.trip === was && !el.disabled)
        : null;
    if (!prompt)
      (
        keyboard ||
        (["run-code", "join-code"].includes(retained) && q("#" + retained)) ||
        q("#sheet-title")
      ).focus({ preventScroll: true });
    if (ranked) {
      tick();
      pulse = setInterval(tick, 100);
    }
    if (["travel", "tasks", "arena", "leaders", "wheel"].includes(page)) {
      const t = Date.now();
      calendarTimer = setTimeout(
        () => {
          if (!dead && !spinning) draw(page, true);
        },
        86400000 - (t % 86400000) + 200,
      );
    }
    if (guide && !keep && !prompt) {
      ctx.guide.begin(roomLessons(page, { clock, setup, mystery }), {
        last:
          page === "clock"
            ? "Investigar os relógios|Check the watches"
            : page === "prepare"
              ? "Ver a largada|See the starting line"
              : page === "express"
                ? "Ver as cartas|See the letters"
                : page === "party"
                  ? "Tocar na festa|Play at the party"
                  : "Continuar|Continue",
      });
    }
  }
  function endRoom() {
    wire?.dispose();
    wire = null;
    live = null;
    lastState = "";
    credited = false;
    reward = null;
  }
  function cleanup() {
    if (page === "party") audio.chapter(null);
    dead = true;
    speak.stop();
    endRoom();
    prompt?.remove();
    prompt = null;
    Object.assign(unsent, { draft, type });
    clearTimeout(flashTimer);
    clearTimeout(calendarTimer);
    clearTimeout(giveTimer);
    clearInterval(pulse);
    root.removeEventListener("click", click);
    root.removeEventListener("input", input);
    root.removeEventListener("change", readFile);
    root.removeEventListener("keydown", keys);
    delete root.dataset.view;
  }
  function ask(title, message, accept, perform) {
    if (prompt || dead) return;
    const dialog = document.createElement("dialog");
    prompt = dialog;
    dialog.className = "suite stay-check";
    dialog.setAttribute("aria-labelledby", "pause-title");
    dialog.setAttribute("aria-describedby", "pause-detail");
    dialog.innerHTML = `<h3 id="pause-title">${title}</h3><p id="pause-detail">${message}</p>
    <div class="duet"><button type="button" class="soft" autofocus data-decide="cancel">${tr("Cancelar", "Cancel")}</button>
    <button type="button" class="sun" data-decide="accept">${accept}</button></div>`;
    const finish = (ok) => {
      if (dialog !== prompt) return;
      prompt = null;
      dialog.close();
      dialog.remove();
      if (!dead && ok) perform();
      else if (!dead && !root.contains(document.activeElement))
        q("#sheet-title")?.focus({ preventScroll: true });
    };
    dialog.addEventListener("cancel", (e) => {
      e.preventDefault();
      finish(false);
    });
    dialog.addEventListener("click", (e) => {
      const el = e.target.closest("[data-decide]");
      if (el) finish(el.dataset.decide === "accept");
    });
    document.body.append(dialog);
    dialog.showModal();
  }
  function leaveGame(action) {
    if ((page === "clock" && clock?.timed) || (page === "room" && live?.players.length === 2)) {
      ask(
        tr("Sair da partida?", "Leave the game?"),
        live
          ? tr(
              "Sair encerra a sala para os dois. O tempo continua correndo.",
              "Leaving closes the room for both players. The clock keeps running.",
            )
          : tr(
              "Sua corrida ficará sem pontuação. O tempo continua correndo.",
              "Your run won’t count. The clock keeps running.",
            ),
        tr("Sair", "Leave"),
        action,
      );
    } else action();
  }
  function backAction() {
    if (page === "room" || page === "finish" || page === "sending" || (page === "clock" && clock.live)) {
      endRoom();
      return draw("arena");
    }
    if (page === "clock" && !clock.timed) return draw("brief");
    if (page === "clock" || page === "prepare" || page === "report") return draw("arena");
    if (page === "offer") return draw(gear[product] ? "shop" : "store");
    if (page === "haul") return draw("store");
    if (page === "passport") {
      pack = null;
      return draw("identity");
    }
    if (page === "identity" && returnTo) {
      const ret = returnTo;
      returnTo = "";
      return draw(ret);
    }
    if (page === "express") return draw("travel");
    if (page === "party") return draw("express");
    if (["resolved", "brief"].includes(page)) return draw(clock.kind === "chapter" ? "express" : "tasks");
    return draw(group(page));
  }
  function startEpisode(kind, index = 0, mode = score.level) {
    const p = pocket.user,
      cal = calendar();
    if (kind === "chapter" && (!dataN(index, 8) || !unlocked(p, score, index))) return;
    if (kind === "flash" && !cal.flash.active) {
      draw("tasks");
      return;
    }
    const plot =
      kind === "chapter" ? episode(index, tr, p.choice) : special(cal.monthIndex, tr, kind === "flash");
    const seed =
      kind === "chapter"
        ? 3687 + 929 * index
        : kind === "flash"
          ? +cal.flash.slot.slice(1)
          : Number(cal.month);
    const phase = kind === "chapter" ? index : kind === "flash" ? 6 : 3;
    const pz = makeClocks(seed, phase, kind === "chapter" ? index : seed % 8);
    clock = {
      ...blankBoard(pz),
      plot,
      index,
      mode,
      kind,
      cal,
      label:
        kind === "chapter"
          ? tr("Carta ", "Letter ") + pad(index + 1) + " / 08"
          : kind === "flash"
            ? tr("Parada surpresa", "Surprise stop")
            : tr("Temporada", "Season"),
    };
    draw("brief");
  }
  function conduct() {
    if (page !== "party" || jam.finish) return;
    if (jam.playing) {
      audio.stop();
      jam.playing = false;
      draw("party", true);
      return;
    }
    jam.playing = true;
    jam.wrong = false;
    draw("party", true);
    audio.play(
      call,
      (i) => {
        if (!dead && page === "party") {
          const lights = root.querySelectorAll(".cake-melody i");
          lights.forEach((n, j) => n.classList.toggle("lit", i === j));
        }
      },
      () => {
        if (!dead && page === "party") {
          jam.playing = false;
          draw("party", true);
        }
      },
    );
  }
  function piano(i) {
    if (page !== "party" || jam.playing || jam.finish || !dataN(i, 3)) return;
    answerNote(jam, i);
    if (jam.finish) {
      jam.reward = pocket.change((p) => playConcert(p));
      audio.cue("final");
      update();
      draw("party");
      return;
    }
    if (jam.wrong) audio.cue("error");
    else audio.cue("select", [0, 4, 1][i]);
    draw("party", true);
  }
  function pickClock(i) {
    if (
      !dataN(i, 9) ||
      clock.tried.includes(i) ||
      clock.hinted.includes(i) ||
      clock.pending ||
      page !== "clock" ||
      clock.pz.rules.some((x) => !x) ||
      (clock.delivery && !clock.opened) ||
      (clock.live?.team && !clock.live.players[clock.live.me].sent)
    )
      return;
    clock.lights = [];
    clock.choice = i;
    clock.miss = false;
    clock.tip = "";
    audio.cue("select", clock.pz.faces[i]);
    draw(page, true);
  }
  // A keyboard guess never scrolls a board into view the way a tap does.
  // Show the verdict inside the scrolling cabin, above its fixed navigation.
  function revealVerdict(selector, next, focus = true) {
    const text = q(selector);
    if (!text) return;
    const pane = q(".car-content");
    const after = next && q(next);
    if (focus) text.focus({ preventScroll: true });
    const box = pane.getBoundingClientRect(),
      rect = text.getBoundingClientRect();
    const end = after ? after.getBoundingClientRect().bottom : rect.bottom;
    const bottom = end - rect.top + 18 < box.height ? end : rect.bottom;
    if (bottom > box.bottom - 8) pane.scrollTop += Math.ceil(bottom - box.bottom + 8);
    else if (rect.top < box.top + 8) pane.scrollTop += Math.floor(rect.top - box.top - 8);
  }
  function clueClock(lens) {
    if (clock.mode === 2 || clock.timed || page !== "clock" || (lens ? clock.lens : clock.hints >= 2)) return;
    const x = clockAnswer(clock.pz),
      col = x % 3;
    if (lens) {
      const targets = positions.filter(
        (i) => i !== x && !clock.tried.includes(i) && !clock.hinted.includes(i),
      );
      if (!targets.length) return;
      const order = targets
        .sort((a, b) => Number(b === clock.choice) - Number(a === clock.choice))
        .slice(0, 3);
      if (!pocket.change((p) => useLens(p))) return;
      clock.hinted = order;
      clock.lens = true;
      if (order.includes(clock.choice)) clock.choice = -1;
      clock.tip = tr("A lente riscou ", "The lens crossed out ") + order.length + tr(" opções.", " options.");
    } else {
      clock.hints++;
      clock.tip =
        clock.hints === 1
          ? [
              tr("Procure à esquerda.", "Look on the left."),
              tr("Use a coluna central.", "Use the middle column."),
              tr("Procure à direita.", "Look on the right."),
            ][col]
          : tr("Tente ", "Try ") + watchName(clock.pz, x, tr) + ".";
    }
    clock.lights = [];
    clock.miss = false;
    audio.cue("clue");
    draw(page, true);
    revealVerdict(".hot-status", ".clock-tools");
    update();
  }
  function solve() {
    const s = clock;
    if (
      page !== "clock" ||
      s.pending ||
      s.choice < 0 ||
      s.pz.rules.some((x) => !x) ||
      (s.delivery && !s.opened)
    )
      return;
    if (s.live) {
      s.pending = true;
      draw(page, true);
      wire.send("answer", { pick: s.choice });
      return;
    }
    const manual = !s.timed && s.mode > 0 && s.pz.lies > 0;
    if (manual && s.pins.length !== s.pz.lies) return;
    s.lights = [];
    const correct = checkWatch(s.pz, s.choice, manual ? s.pins : null);
    if (!correct) {
      if (firstWatch(s)) return;
      s.errors++;
      s.miss = true;
      if (!manual) s.tried.push(s.choice);
      if (s.timed || s.mode === 2 || !manual) {
        s.choice = -1;
        s.pins = [];
      }
      audio.cue("error");
      draw("clock", true);
      revealVerdict(".hot-status", ".clock-tools");
      return;
    }
    if (s.timed) return nextWatch();
    const base = 1 + Number(!s.errors) + Number(!s.hints && !s.lens);
    s.mark = scoreStars(s.mode, s.errors, s.hints + Number(s.lens));
    s.reward = pocket.change((p, cal) => {
      if (
        (s.kind === "festival" && cal.month !== s.cal.month) ||
        (s.kind === "flash" && (!cal.flash.active || cal.flash.slot !== s.cal.flash.slot))
      )
        return null;
      return finishCase(p, cal, { kind: s.kind, index: s.index, mode: s.mode, base });
    });
    audio.cue(s.index === 7 ? "final" : "win");
    update();
    draw("resolved");
  }
  function ready(mode, invite = null) {
    setup = setupRun(mode, pocket.user, calendar(), invite);
    draw("prepare");
  }
  function startRace() {
    if (page !== "prepare") return;
    const { day, modeKey, part } = setup;
    const boards = circuit(day, modeKey, part);
    series = { boards, start: performance.now(), i: 0 };
    round(0);
  }
  function round(errors) {
    const { i, boards } = series;
    clock = {
      ...blankBoard(boards[i]),
      label:
        (setup.modeKey === "pair" ? tr("Entrega", "Mail") : tr("Relógio", "Watch")) +
        " " +
        (i + 1) +
        "/" +
        boards.length,
      timed: true,
      errors,
    };
    if (setup.modeKey === "pair" && setup.part) {
      const sent = circuit(setup.day, "pair")[i];
      clock.delivery = relaySeal(sent);
    }
    draw("clock");
  }
  function nextWatch() {
    if (++series.i < series.boards.length) {
      audio.cue("stamp");
      round(clock.errors);
      return;
    }
    const run = {
      day: setup.day,
      mode: setup.modeKey,
      avatar: setup.avatar,
      name: setup.name,
      look: setup.look,
      ms: Math.min(86400000, Math.max(100, Math.round(performance.now() - series.start))),
      misses: Math.min(9999, clock.errors),
    };
    const a = setup.invite?.a;
    const prize = pocket.change((p, cal) => {
      if (a) pairResult(p, a, run);
      return recordRun(p, cal, run, "local", !!a && run.mode === "pair");
    });
    result = { a: a || run, b: a ? run : null, reward: prize };
    audio.cue("win");
    draw("report");
    update();
  }
  function showMystery(ticket, composer, keep = false) {
    mystery = { ...ticket, composer, choice: -1, misses: 0, wrong: false, reveal: false, solved: false };
    draw("press", keep);
  }
  function receive(raw) {
    const hash = raw.trim().split("#").pop();
    if (roomCode.test(hash.replace(/^room-/, "").toUpperCase())) {
      joinCode = "";
      approvedCode = hash.replace(/^room-/, "").toUpperCase();
      return draw("live");
    }
    const postcard = readPocketCase(hash);
    if (postcard) return showMystery(postcard, false);
    const invite = readReceipt(raw);
    if (!invite) {
      if (page !== "arena") draw("arena");
      toast(tr("Bilhete incompleto. Copie o código inteiro.", "Incomplete ticket. Copy the full code."));
      return;
    }
    const { a, b } = invite;
    pocket.change((p, cal) => {
      recordRun(p, cal, a, "friend");
      if (b) {
        recordRun(p, cal, b, "friend", a.mode === "pair");
        pairResult(p, a, b);
      }
    });
    if (b) {
      result = invite;
      return draw("report");
    }
    ready(a.mode, invite);
  }
  function host(team, join = false) {
    if (!liveAllowed()) return draw("live");
    const code = join ? q("#join-code").value.toUpperCase().trim() : "";
    if (join && !roomCode.test(code))
      return toast(tr("Confira o código de seis caracteres.", "Check the six-character code."));
    endRoom();
    draw("sending");
    wire = radio({
      show: syncRoom,
      issue: (why, fatal) => {
        if (dead) return;
        if (fatal) {
          prompt?.remove();
          prompt = null;
          endRoom();
          draw("live");
        } else lastState = "";
        toast(
          {
            occupied: tr("Essa sala já tem dois jogadores.", "This room already has two players."),
            closed: tr("A outra pessoa saiu. Abra outra sala.", "Your partner left. Start another room."),
            expired: tr("Sala expirada ou código incorreto.", "Expired room or wrong code."),
            busy: tr("Servidor cheio. Tente de novo em breve.", "Server full. Try again soon."),
          }[why] ||
            (fatal
              ? tr(
                  "Sem conexão com a sala. Você pode jogar por bilhete.",
                  "Couldn’t reach the room. Play by ticket instead.",
                )
              : tr("Reconectando…", "Reconnecting…")),
        );
      },
    });
    const { avatar, name } = pocket.user;
    wire.send(join ? "join" : "host", { avatar, name, look: outfitCode(pocket.user), code, team });
  }
  function syncRoom(r) {
    if (dead) return;
    const old = live;
    live = r;
    previousTime = performance.now();
    const mine = r.players[r.me],
      m = r.players[1 - r.me];
    const stamp = JSON.stringify([
      r.players,
      r.puzzle?.rules,
      Math.max(0, Math.ceil((r.start - r.now) / 1000)),
    ]);
    if (!r.start || r.start > r.now) {
      if (stamp !== lastState) draw("room", !!old);
      lastState = stamp;
      return;
    }
    if (mine.ms) {
      if (prompt) {
        prompt.remove();
        prompt = null;
      }
      if (!credited) {
        credited = true;
        const { avatar, name, ms, misses, look } = mine;
        reward = pocket.change((p, cal) =>
          recordRun(
            p,
            cal,
            { day: r.day, mode: r.team ? "pair" : "race", avatar, name, ms, misses, look },
            "room",
          ),
        );
        audio.cue("win");
        update();
      }
      if (!r.team && m.ms && !old?.players.every((p) => p.ms))
        pocket.change((p, cal) =>
          recordRun(
            p,
            cal,
            {
              day: r.day,
              mode: "race",
              avatar: m.avatar,
              name: m.name,
              look: m.look,
              ms: m.ms,
              misses: m.misses,
            },
            "friend",
          ),
        );
      if (lastState !== stamp) draw("finish", page === "finish");
      lastState = stamp;
      return;
    }
    const before = old?.players[r.me];
    const reset = page !== "clock" || mine.stage !== before?.stage;
    if (reset) {
      clock = {
        ...blankBoard(r.puzzle),
        label: tr("Relógio ", "Watch ") + (mine.stage + 1) + "/3",
        timed: true,
      };
      audio.cue(mine.stage ? "stamp" : "depart");
    }
    const changed = clock.pending;
    clock.pending = false;
    clock.live = r;
    clock.pz = r.puzzle;
    clock.mate = r.team ? m.choice : -1;
    if (mine.misses > (before?.misses || 0)) {
      if (mine.wrong >= 0) clock.tried.push(mine.wrong);
      clock.choice = -1;
      clock.miss = true;
      audio.cue("error");
    }
    if (reset || changed || stamp !== lastState) draw("clock", !reset);
    lastState = stamp;
  }
  async function buy(id) {
    if (busy || id !== product || page !== "offer") return;
    busy = true;
    try {
      const r = await pocket.exclusive((p) => purchase(p, id));
      if (dead) return;
      if (!r) {
        draw("store");
        toast(tr("Confira o saldo e a oferta atual.", "Check your balance and current offer."));
        return;
      }
      haul = { reward: r, box: id.startsWith("box-") ? +id.split("-")[1] : null };
      audio.cue("win");
      update();
      draw("haul");
    } finally {
      busy = false;
    }
  }
  async function rotate() {
    if (spinning || page !== "wheel") return;
    spinning = true;
    const button = q('[data-trip="spin"]');
    if (button) button.disabled = true;
    let r;
    try {
      r = await pocket.exclusive((p, c) => spin(p, c, draw100()));
    } catch {
      spinning = false;
      draw(page, true);
      return;
    }
    if (dead) return;
    if (!r || page !== "wheel") {
      spinning = false;
      draw(page, true);
      update();
      return;
    }
    const wheel = q(".roulette"),
      angle = wheelAngle(pocket.user.spinSlot);
    const delay = lowMotion() ? 0 : 2260;
    if (delay) {
      wheel.style.transition = "transform 2.2s cubic-bezier(.17,.73,.18,1)";
      wheel.style.transform = "rotate(" + angle + "deg)";
      button.textContent = tr("Girando…", "Spinning…");
      audio.cue("depart");
    }

    giveTimer = setTimeout(() => {
      spinning = false;
      if (page === "wheel") {
        draw("wheel", true);
        audio.cue("win");
        toast(gifts(r, tr), true);
      }
      update();
    }, delay);
  }
  async function readFile(e) {
    if (e.target.id !== "bring-file") return;
    const file = e.target.files[0];
    if (!file) return;
    let next = null;
    try {
      if (file.size <= maxBytes) next = readTicket(await file.text());
    } catch {}
    if (dead || !e.target.isConnected || page !== "passport") return;
    e.target.value = "";
    if (!next) {
      toast(tr("Não reconheci o passaporte BITI.json.", "I couldn’t read that BITI.json passport."));
      return;
    }
    pack = next;
    draw("passport");
  }
  function input(e) {
    if (e.target.id !== "message") return;
    draft = e.target.value.slice(0, 800);
    q("#length").textContent = draft.length + "/800";
    for (const x of root.querySelectorAll('[data-trip$="feedback"]')) x.disabled = !draft.trim();
  }
  async function copy(text, select) {
    try {
      await navigator.clipboard.writeText(text);
      toast(tr("Copiado.", "Copied."));
    } catch {
      let el = select;
      if (!el || el.value !== text) {
        el = document.createElement("textarea");
        el.value = text;
        el.readOnly = true;
        el.setAttribute("aria-label", tr("Texto para copiar", "Text to copy"));
        q(".car-content").append(el);
      }
      el.focus();
      el.select();
      toast(tr("Selecione e copie o texto destacado.", "Copy the highlighted text."));
    }
  }
  const reportText = () =>
    "BITI " +
    edition +
    " · " +
    [tr("Ideia", "Idea"), tr("Crítica", "Feedback"), "Bug"][type] +
    "\n" +
    draft.trim();
  function saveNote(pass = false) {
    if (!pass && !draft.trim()) return;
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([pass ? exportTicket(score, pocket.user) : reportText()], {
        type: pass ? "application/json" : "text/plain;charset=utf-8",
      }),
    );
    link.download = pass ? "BITI.json" : "BITI-" + ["idea", "feedback", "bug"][type] + ".txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 3000);
  }
  async function share() {
    const url = q("#trip-url")?.value;
    if (!url) return;
    const link = url.startsWith("https://") || url.startsWith("http://");
    try {
      await navigator.share({
        title: "BITI",
        text: tr("Vamos jogar?", "Want to play?") + (link ? "" : "\n" + url),
        ...(link ? { url } : {}),
      });
    } catch (e) {
      if (e.name !== "AbortError") toast(tr("Use o botão de copiar link.", "Use Copy link instead."));
    }
  }
  function keys(e) {
    if (
      e.defaultPrevented ||
      e.metaKey ||
      e.altKey ||
      e.ctrlKey ||
      e.repeat ||
      e.target.closest("input,textarea,select")
    )
      return;
    if (e.key.toLowerCase() === "m") {
      e.preventDefault();
      doAction("sound");
      return;
    }
    if (page === "party" && /^[1-3]$/.test(e.key)) {
      e.preventDefault();
      piano(+e.key - 1);
      return;
    }
    if (page === "press" && !mystery.composer && !mystery.solved) {
      if (/^[1-9]$/.test(e.key)) {
        e.preventDefault();
        doAction("guessbox:" + (+e.key - 1));
        q("#sheet-title").focus({ preventScroll: true });
      }
      if (e.key === "Enter" && !e.target.closest("button")) {
        e.preventDefault();
        doAction("sendguess");
      }
      return;
    }
    if (page !== "clock") return;
    if (/^[1-9]$/.test(e.key)) {
      e.preventDefault();
      if (clock.delivery && !clock.opened) root.querySelectorAll(".seal-options button")[+e.key - 1]?.click();
      else {
        pickClock(+e.key - 1);
        q("#sheet-title").focus({ preventScroll: true });
      }
    }
    if (/^[a-f]$/i.test(e.key)) {
      const n = e.key.toLowerCase().charCodeAt(0) - 97;
      const b = q('[data-trip="false:' + n + '"],[data-trip="trace:' + n + '"]');
      if (b) {
        e.preventDefault();
        b.click();
        q("#sheet-title").focus({ preventScroll: true });
      }
    }
    if (e.key === "Enter" && !e.target.closest("button")) {
      e.preventDefault();
      solve();
    }
  }
  function click(e) {
    const el = e.target.closest("[data-trip]");
    if (el && root.contains(el) && !el.disabled) doAction(el.dataset.trip, el);
  }
  async function doAction(raw, el) {
    const [a, v] = raw.split(":"),
      i = Number(v);
    if (dead || busy) return;
    const mode = Number(el?.dataset.replay);
    const replay = dataN(mode, 3) ? mode : undefined;
    const p = pocket.user;
    if (a !== "read") speak.stop();
    if (navKeys.includes(a)) {
      if (a === "mail") pocket.change((p) => (p.seen = edition));
      if (a === "shop") {
        pick = "";
        tab = 0;
      }
      draw(a);
      return;
    }
    switch (a) {
      case "platform":
        location.hash = "quick";
        return;
      case "notebook":
        ctx.guide.openLibrary(["intro", "modes"], el);
        return;
      case "guide":
        ctx.guide.openLibrary(roomLessons(page, { clock, setup, mystery }), el);
        return;
      case "exit":
        leaveGame(close);
        return;
      case "back":
        leaveGame(backAction);
        return;
      case "language":
        ctx.language();
        draw(page, true);
        return;
      case "sound":
        if (page === "party") {
          audio.stop();
          jam.playing = false;
        }
        ctx.sound();
        draw(page, true);
        return;
      case "party":
      case "againparty":
        if (allLetters(p)) {
          jam = newParty();
          draw("party");
        }
        return;
      case "piano":
        piano(i);
        return;
      case "listen":
        conduct();
        return;
      case "opening":
        ctx.replay();
        return;
      case "story":
      case "ending":
      case "bluff":
      case "day":
      case "forge":
      case "help":
      case "level":
        leave(a);
        return;
      case "continue":
        if (dataN(i, ctx.cases.length)) openStory(i, replay);
        return;
      case "episode":
        startEpisode("chapter", i, replay);
        return;
      case "nextletter":
        startEpisode("chapter", clock.index + 1, clock.mode);
        return;
      case "flash":
      case "festival":
        startEpisode(a);
        return;
      case "read":
        speak.read(q(".narration").innerText, wearing(p).voice.i, el, toast);
        return;
      case "again":
        startEpisode(clock.kind, clock.index, clock.mode);
        return;
      case "difficulty":
        if (dataN(i, 3)) {
          clock.mode = i;
          draw(page, true);
        }
        return;
      case "clockstart":
        Object.assign(clock, blankBoard(clock.pz));
        audio.cue("stamp");
        draw("clock");
        return;
      case "clue":
        clueClock(false);
        return;
      case "clocklens":
        ask(
          p.vip ? tr("Usar a lente VIP?", "Use your VIP lens?") : tr("Usar uma lente?", "Use one lens?"),
          tr(
            "Ela elimina até três opções. Como toda dica, limita esta tentativa a 2 ★. ",
            "It rules out up to three watches. Like any hint, it caps this attempt at 2 ★. ",
          ) +
            (p.vip
              ? tr("Uma por caso, sem gastar o estoque.", "One per case, without using your supply.")
              : tr("Lentes disponíveis · ", "Lenses left · ") + p.lenses),
          tr("Usar lente", "Use lens"),
          () => clueClock(true),
        );
        return;
      case "watch":
        pickClock(i);
        return;
      case "trace":
        if (page !== "clock" || clock.timed || clock.mode !== 0 || !dataN(i, clock.pz.rules.length)) return;
        clock.lights = toggle(clock.lights, i, clock.pz.lies ? 1 : clock.pz.rules.length);
        clock.choice = -1;
        clock.tip = "";
        clock.miss = false;
        audio.cue("tap");
        draw(page, true);
        return;
      case "false":
        if (clock.timed || !dataN(i, clock.pz.rules.length)) return;
        clock.pins = toggle(clock.pins, i, clock.pz.lies);
        clock.miss = false;
        clock.tip = "";
        audio.cue("tap");
        draw(page, true);
        return;
      case "solve":
        solve();
        return;
      case "venue":
        if (i === 1 || i === 2) {
          pocket.change((p) => (p.choice = i));
          audio.cue("stamp");
          draw(page, true);
          toast(
            i === 1
              ? tr("Os convites vão para o teto!", "Party on the roof!")
              : tr("Todos para a estação!", "Meet at the station!"),
          );
        }
        return;
      case "spin":
        await rotate();
        return;
      case "claim": {
        const r = await pocket.exclusive((p, cal) => claim(p, cal, v));
        if (dead) return;
        draw(page, true);
        update();
        if (r) {
          audio.cue("win");
          toast(gifts(r, tr), true);
        }
        return;
      }
      case "passport":
      case "decline":
        pack = null;
        draw("passport");
        return;
      case "pack":
        saveNote(true);
        return;
      case "collect": {
        if (!pack || page !== "passport") return;
        const data = pack;
        pack = null;
        const success = pocket.change((p) => collectTicket(p, score, data));
        if (success) {
          ctx.transferred();
          audio.cue("stamp");
          update();
          draw("travel");
          toast(tr("Bem-vindo de volta!", "Welcome back!"));
        } else {
          draw("passport");
          toast(tr("Este perfil já tem progresso.", "This profile has progress."));
        }
        return;
      }
      case "identity":
        returnTo = page === "identity" ? "shop" : page;
        draw("identity");
        return;
      case "face":
      case "alias":
        if (!dataN(i, a === "face" ? 10 : nicknames.length)) return;
        pocket.change((p) => {
          if (a === "face") p.avatar = i;
          else p.name = i;
        });
        audio.cue("voice", wearing(p).voice.i);
        draw(page, true);
        update();
        return;
      case "rack":
        if (dataN(i, slots.length)) {
          tab = i;
          pick = "";
          draw(page);
          q(".rack [aria-pressed=true]")?.focus({ preventScroll: true });
        }
        return;
      case "try":
        if (!validItem(v)) return;
        pick = v;
        audio.cue(gear[v].slot === "voice" ? "voice" : "tap", gear[v].i);
        draw(page, true);
        if (
          q(".fitting").getBoundingClientRect().bottom <
          q(".cab-header").getBoundingClientRect().bottom + 36
        )
          q(".car-content").scrollTop = 0;
        return;
      case "voice":
        if (!ctx.muted()) audio.cue("voice", i);
        else toast(tr("Ligue o som para ouvir.", "Turn on sound to listen."));
        return;
      case "equip":
        if (pocket.change((p) => equip(p, v))) {
          pick = v;
          tab = slots.indexOf(gear[v].slot);
          audio.cue("stamp");
          update();
          draw("shop");
          toast(tr("Visual atualizado.", "Look updated."));
        }
        return;
      case "offer":
        product = v;
        draw("offer");
        return;
      case "buy":
        await buy(v);
        return;
      case "kind":
        if (dataN(i, 3)) {
          type = i;
          draw("suggest", true);
        }
        return;
      case "copyfeedback":
        if (draft.trim()) await copy(reportText());
        return;
      case "savefeedback":
        saveNote();
        return;
      case "race":
      case "pair":
        ready(a);
        return;
      case "rename":
        do {
          setup.name = (setup.name + 1) % nicknames.length;
        } while (setup.name === setup.invite?.a.name);
        draw("prepare", true);
        return;
      case "go":
        startRace();
        return;
      case "handoff":
        ready(result.a.mode, { a: result.a });
        return;
      case "unseal":
        if (!clock.delivery || clock.opened) return;
        if (clock.delivery.answer !== i) {
          clock.sealError = true;
          audio.cue("error");
          draw("clock", true);
          return;
        }
        clock.opened = true;
        audio.cue("stamp");
        draw("clock");
        return;
      case "import":
        receive(q("#run-code").value);
        return;
      case "board":
        teamView = v === "pair";
        draw("leaders");
        return;
      case "press":
        showMystery(newPocketCase(p), true);
        return;
      case "shuffle":
      case "severity":
        if (!mystery?.composer) return;
        if (a === "severity" && (!dataN(i, 3) || i === mystery.pz.lies)) return;
        showMystery(newPocketCase(p, a === "severity" ? i : mystery.pz.lies), true, true);
        audio.cue("stamp");
        return;
      case "peek":
        mystery.reveal = !mystery.reveal;
        draw("press", true);
        if (mystery.reveal) revealVerdict(".press-response", '[data-trip="peek"]', false);
        return;
      case "copyalt":
        await copy(cardText(mystery, tr));
        return;
      case "savepuzzle":
        if (!mystery?.composer) return;
        el.disabled = true;
        try {
          await savePocketPoster(mystery, tr, q("#trip-url").value);
          if (page === "press")
            toast(tr("Seu enigma está pronto para salvar.", "Your puzzle is ready to save."));
        } catch {
          toast(tr("Tente copiar o código do enigma.", "Try copying the puzzle code."));
        } finally {
          el.disabled = false;
        }
        return;
      case "guessbox":
        if (mystery?.composer || mystery.solved || !dataN(i, 9)) return;
        mystery.choice = i;
        mystery.wrong = false;
        audio.cue("select", i);
        draw(page, true);
        return;
      case "sendguess": {
        if (page !== "press" || mystery.composer || mystery.solved || mystery.choice < 0 || mystery.wrong)
          return;
        const ok = checkWatch(mystery.pz, mystery.choice);
        if (ok) {
          mystery.solved = true;
          mystery.prize = pocket.change((player, cal) =>
            finishCase(player, cal, { kind: "pocket", base: mystery.misses ? 2 : 3 }),
          );
          update();
        } else {
          mystery.wrong = true;
          mystery.misses++;
        }
        audio.cue(ok ? "win" : "error");
        draw(page, true);
        revealVerdict(".press-response", ok ? '[data-trip="press"]' : "");
        return;
      }
      case "copycode":
      case "copyurl": {
        const field = q("#trip-url");
        await copy(a === "copyurl" ? field.value : field.value.split("#").pop(), field);
        return;
      }
      case "sendurl":
        await share();
        return;
      case "snapshot":
        if (page !== "report") return;
        el.disabled = true;
        try {
          await saveScoreCard(result, tr, q("#trip-url").value);
          if (page === "report") toast(tr("Cartão pronto para salvar.", "Your card is ready to save."));
        } catch {
          toast(tr("Use o código do bilhete neste aparelho.", "Use the ticket code on this device."));
        } finally {
          el.disabled = false;
        }
        return;
      case "host":
        host(v === "team");
        return;
      case "join":
        host(false, true);
        return;
      case "leave":
        endRoom();
        draw("arena");
        return;
      case "ready":
      case "radio":
        el.disabled = true;
        wire?.send(a);
        return;
      case "wheel":
      case "store":
      case "leaders":
      case "suggest":
      case "express":
      case "live":
        draw(a);
        return;
    }
  }
  root.className = "suite";
  root.addEventListener("click", click);
  root.addEventListener("input", input);
  root.addEventListener("change", readFile);
  root.addEventListener("keydown", keys);
  if (code) receive(code);
  else {
    if (where === "mail") pocket.change((p) => (p.seen = edition));
    draw(where);
  }
  cleanup.requestClose = () => leaveGame(close);
  cleanup.refreshed = () => draw(page, true);
  cleanup.syncSound = () => {
    const control = q('[data-trip="sound"]');
    if (!control) return;
    const muted = ctx.muted();
    const name = muted ? tr("Ligar som", "Sound on") : tr("Desligar som", "Mute");
    control.innerHTML = icon(muted ? "mute" : "sound");
    control.title = name;
    control.setAttribute("aria-label", name);
  };
  return cleanup;
}
