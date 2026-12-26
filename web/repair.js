import { passenger, solution } from "../src/night-cases.mjs";

// Work on a copy. Revisiting the case must still reveal the damaged recording.
export function repairTape(c, book) {
  if (c.kind !== "tape" || !c.lies || !c.tape?.length || !c.tape.every((note) => /^[ABC]{1,2}$/.test(note)))
    throw Error("Expected a damaged tape");
  const { ids, wrong } = solution(c, book);
  const tape = c.tape.slice(),
    master = book.notes(ids, tape.length);
  const passes = ids.map((id) => ({ id, notes: book.notes([id], tape.length) }));
  const choices = ids.length === 1 ? ["A", "B", "C"] : ["AA", "AB", "AC", "BB", "BC", "CC"];
  const broken = (i) => wrong.includes(i) && tape[i] !== master[i];
  const next = () => wrong.find(broken) ?? -1;
  function fix(i, note) {
    if (!broken(i) || master[i] !== note) return false;
    tape[i] = note;
    return true;
  }
  return { tape, master, passes, choices, wrong, broken, next, fix };
}

export function startRepair({
  root,
  c,
  book,
  tr,
  icon,
  portrait,
  exit,
  audio,
  enablePreview = () => {},
  audioSwitch,
  onWin = () => {},
}) {
  let game = repairTape(c, book),
    phase = "ready",
    current = -1,
    award = false,
    disposed = false;
  let replay = false,
    generation = 0,
    late,
    queued,
    flash;
  const $ = (selector) => root.querySelector(selector);
  const title = tr("Consertar a fita", "Fix the tape");
  const button = (name, content, style = "", attrs = "") =>
    `<button type="button" data-repair="${name}" class="repair-button ${style}" ${attrs}>${content}</button>`;
  const get = (name) => $(`[data-repair="${name}"]`);
  const label = (s) => `aria-label="${s}" title="${s}"`;
  const space = `<kbd aria-hidden="true">${tr("Espaço", "Space")}</kbd>`;
  const reel = `<i class="repair-reel"><i></i></i>`;
  const main = (name, text) => button(name, text + space, "repair-pad", 'aria-keyshortcuts="Space"');
  root.innerHTML = `<div class="repair-play">
   <div class="repair-head"><h2 tabindex="-1" class="repair-title" aria-describedby="repair-guide">${title}</h2>
     ${button("sound", "", "repair-icon", 'aria-keyshortcuts="M"')}
     ${button("exit", icon("x"), "repair-icon", label(tr("Fechar", "Close")))}
   </div>
   <div class="repair-modes" role="group" aria-label="${tr("Modo de jogo", "Play mode")}">
      ${button("rhythm", icon("soundwave") + tr("No ritmo", "On beat"))}
      ${button("untimed", icon("pause") + tr("Sem pressa", "No timer"))}
   </div>
   <div class="repair-deck">
     <div class="repair-spools" aria-hidden="true">${reel}<div class="repair-conductor"></div>${reel}</div>
     <div class="repair-track"></div>
   </div>
   <div class="repair-caption"><span class="repair-count" role="img"></span><p id="repair-guide" role="status" aria-atomic="true"></p></div>
   <div class="repair-controls"></div>
  </div>`;
  const view = $(".repair-play"),
    guide = $("#repair-guide"),
    controls = $(".repair-controls");
  const heading = $(".repair-title"),
    track = $(".repair-track");
  const focus = (el) => el?.focus({ preventScroll: true });
  function sound() {
    const enabled = audio.enabled;
    const name = enabled ? tr("Desligar som", "Mute sound") : tr("Ligar som", "Turn sound on");
    const key = get("sound");
    key.title = name;
    key.setAttribute("aria-label", name);
    key.setAttribute("aria-pressed", String(enabled));
    key.innerHTML = icon(enabled ? "sound" : "mute");
  }
  function stop() {
    generation++;
    clearTimeout(late);
    clearTimeout(flash);
    queued = undefined;
    current = -1;
    replay = false;
    audio.stop();
  }
  function count() {
    const n = game.wrong.filter((i) => !game.broken(i)).length;
    $(".repair-count").innerHTML = icon("check") + n + " / " + game.wrong.length;
    $(".repair-count").setAttribute(
      "aria-label",
      tr("Consertos", "Repairs") + " " + n + " / " + game.wrong.length,
    );
  }
  function drawTape() {
    const manual = phase === "untimed";
    const { passes, tape, wrong, broken } = game;
    const names = passes.map((p) => passenger(p.id, tr));
    const rows = manual
      ? `<div class="repair-labels" aria-hidden="true"><span>№</span>${names.map((n) => `<span>${n}</span>`).join("")}<span>${tr("Fita", "Tape")}</span></div>`
      : "";
    track.style.setProperty("--slots", tape.length);
    track.innerHTML =
      rows +
      tape
        .map((note, i) => {
          const fault = broken(i),
            fixed = !fault && wrong.includes(i);
          const hints = manual ? passes.map((p) => `<span>${p.notes[i]}</span>`).join("") : "";
          const passText = manual
            ? names.map((name, k) => name + " " + passes[k].notes[i]).join(", ") + ", "
            : "";
          const state = fault
            ? tr("com erro", "wrong")
            : fixed
              ? tr("consertado", "fixed")
              : tr("certo", "correct");
          const alt =
            tr("Tempo ", "Beat ") + (i + 1) + ", " + passText + tr("fita ", "tape ") + note + ", " + state;
          return `<div data-slot="${i}" data-state="${fault ? "fault" : fixed ? "fixed" : "clean"}" class="repair-slot" role="img" aria-label="${alt}">
        <small>${i + 1}</small>${hints}<b>${note}</b><i>${fault ? icon("x") : fixed ? icon("check") : ""}</i></div>`;
        })
        .join("");
    count();
    light(current);
  }
  function light(i) {
    current = i;
    view.dataset.current = i;
    for (const slot of track.querySelectorAll("[data-slot]")) {
      const active = Number(slot.dataset.slot) === i;
      slot.classList.toggle("repair-lit", active);
      if (active) slot.setAttribute("aria-current", "step");
      else slot.removeAttribute("aria-current");
    }
    view.dataset.signal = i >= 0 && game.broken(i) ? "hit" : "wait";
    view.dataset.swing = i % 2 ? "left" : "right";
    if (phase === "playing") {
      const pad = get("hit");
      pad.querySelector("span").textContent =
        i < 0
          ? tr("Prepare-se", "Get ready") + "  " + -i
          : game.broken(i)
            ? tr("Agora!", "Now!")
            : tr("Espere…", "Wait…");
    }
  }
  function manualPrompt() {
    const i = game.next();
    const letters = game.passes.map((p) => p.notes[i]).join(" + ");
    return tr("Tempo ", "Beat ") + (i + 1) + " · " + letters + " = ?";
  }
  function draw(message = "") {
    const playing = phase === "playing",
      manual = phase === "untimed",
      won = phase === "won";
    view.dataset.phase = phase;
    view.dataset.rolling = playing || replay;
    get("rhythm").setAttribute("aria-pressed", String(!manual));
    get("untimed").setAttribute("aria-pressed", String(manual));
    $(".repair-modes").hidden = won;
    heading.textContent = won ? tr("Fita consertada!", "Tape fixed!") : title;
    $(".repair-conductor").innerHTML = portrait(
      9,
      won ? "happy" : phase === "miss" ? "caught" : playing ? "suspect" : "idle",
    );
    if (won) {
      controls.innerHTML =
        button(
          "listen",
          icon(replay ? "stop" : "play") + (replay ? tr("Parar", "Stop") : tr("Rever a fita", "Replay tape")),
          "repair-secondary",
        ) +
        button("back", tr("Voltar ao caso", "Back to case") + icon("arrow"), "repair-pad") +
        button("again", icon("retry") + tr("Jogar de novo", "Play again"), "repair-again");
      message = tr("Agora o trem voltou ao ritmo!", "The train is back on beat!");
    } else if (manual) {
      current = game.next();
      controls.innerHTML = game.choices
        .map((note) => button("note-" + note, note, "repair-note", 'aria-describedby="repair-guide"'))
        .join("");
      message =
        game.passes.length > 1
          ? tr("Junte as letras em destaque.", "Combine the highlighted letters.")
          : tr("Copie a letra do passe.", "Match the letter on the pass.");
      message += " " + manualPrompt();
    } else if (playing) {
      controls.innerHTML =
        main("hit", icon("reel") + "<span></span>") +
        button("rewind", icon("retry"), "repair-secondary", label(tr("Recomeçar", "Restart")));
    } else {
      controls.innerHTML = main(
        phase === "miss" ? "retry" : "start",
        icon(phase === "miss" ? "retry" : "play") +
          (phase === "miss" ? tr("Tentar de novo", "Try again") : tr("Começar", "Start")),
      );
    }
    guide.textContent =
      message || tr("Toque no botão quando o × acender.", "Tap the button when an × lights up.");
    sound();
    drawTape();
  }
  function finish() {
    stop();
    phase = "won";
    draw();
    focus(heading);
    // The winning flourish starts with the very sounds the player mended.
    const run = generation;
    if (audio.enabled) {
      audio.play(
        game.wrong.map((i) => game.master[i]),
        (i) => {
          if (run === generation) light(game.wrong[i]);
        },
        () => {
          if (run !== generation) return;
          light(-1);
          audio.cue("win");
        },
      );
    }
    if (!award) {
      award = true;
      onWin();
    }
  }
  function miss(text) {
    stop();
    phase = "miss";
    draw(text);
    focus(get("retry"));
    audio.cue("error");
  }
  function ready() {
    stop();
    phase = "ready";
    draw();
    focus(get("start"));
  }
  function beat(i) {
    if (document.hidden) return ready();
    if (game.broken(current)) {
      // A short release window accommodates touch-up just after the pulse.
      const mark = current + 1;
      queued = i;
      clearTimeout(late);
      late = setTimeout(() => miss(tr("Passou o tempo ", "Missed beat ") + mark + "."), 135);
    } else light(i);
  }
  function play() {
    stop();
    enablePreview();
    phase = "playing";
    current = -2;
    draw();
    focus(get("hit"));
    const run = generation;
    // Two pickup notes let even a first-beat fault be hit from a cold start.
    audio.play(
      ["A", "C", ...game.tape],
      (i) => {
        if (run === generation) beat(i - 2);
      },
      () => {
        if (run === generation) beat(game.tape.length);
      },
    );
  }
  function hit() {
    if (phase !== "playing" || current < 0) return;
    if (!game.broken(current)) {
      if (game.wrong.includes(current)) return;
      return miss(tr("Esse tempo já estava certo. Espere o ×.", "That beat was fine. Wait for ×."));
    }
    game.fix(current, game.master[current]);
    if (game.next() < 0) return finish();
    clearTimeout(late);
    current = queued ?? current;
    queued = undefined;
    drawTape();
    guide.textContent = tr("Boa! Agora pegue o próximo ×.", "Nice! Catch the next ×.");
  }
  function choose(note) {
    if (phase !== "untimed") return;
    $(".repair-wrong")?.classList.remove("repair-wrong");
    const key = get("note-" + note);
    if (game.fix(current, note)) {
      if (game.next() < 0) return finish();
      current = game.next();
      drawTape();
      guide.textContent = tr("Boa! ", "Nice! ") + manualPrompt();
      if (audio.enabled) audio.play([note]);
    } else {
      audio.stop();
      audio.cue("error");
      guide.textContent =
        (game.passes.length > 1
          ? tr("A ordem não importa. ", "Any order works. ")
          : tr("Tente outra vez. ", "Try again. ")) + manualPrompt();
      key.classList.add("repair-wrong");
      clearTimeout(flash);
      flash = setTimeout(() => key.classList.remove("repair-wrong"), 460);
    }
  }
  function listen() {
    const was = replay;
    stop();
    if (!was) {
      enablePreview();
      replay = true;
    }
    draw();
    focus(get("listen"));
    if (!replay) return;
    const run = generation;
    audio.play(
      game.tape,
      (i) => {
        if (run === generation) light(i);
      },
      () => {
        if (run !== generation) return;
        const keep = get("listen") === document.activeElement;
        replay = false;
        current = -1;
        draw();
        if (keep) focus(get("listen"));
      },
    );
  }
  function toggle() {
    if (phase === "playing") ready();
    if (replay) listen();
    else if (phase === "won") {
      stop();
      light(-1);
    }
    audioSwitch();
    sound();
  }
  function click(e) {
    const key = e.target.closest("[data-repair]")?.dataset.repair;
    if (!key) return;
    if (key === "exit" || key === "back") {
      dispose();
      exit();
      return;
    }
    if (key === "sound") return toggle();
    if (key === "listen") return listen();
    if (key === "again") {
      game = repairTape(c, book);
      return ready();
    }
    if (key === "start" || key === "retry" || key === "rewind") return play();
    if (key === "hit") return hit();
    if (key === "rhythm") return ready();
    if (key === "untimed") {
      stop();
      phase = "untimed";
      draw();
      focus(get("note-" + game.choices[0]));
      return;
    }
    if (key.startsWith("note-")) choose(key.slice(5));
  }
  function keydown(e) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing || e.defaultPrevented) return;
    if (e.repeat && e.key === "Enter") {
      e.preventDefault();
      return;
    }
    if (e.key.toLowerCase() === "m") {
      e.preventDefault();
      if (!e.repeat) toggle();
      return;
    }
    if (e.key !== " " && e.code !== "Space") return;
    const name = e.target.closest("button")?.dataset.repair;
    if (name && !["start", "hit", "retry"].includes(name)) return;
    if (!["ready", "playing", "miss"].includes(phase)) return;
    e.preventDefault();
    if (!e.repeat) {
      if (phase === "playing") hit();
      else play();
    }
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    stop();
    root.removeEventListener("click", click);
    root.removeEventListener("keydown", keydown);
    root.replaceChildren();
  }
  root.addEventListener("click", click);
  root.addEventListener("keydown", keydown);
  draw();
  focus(heading);
  dispose.syncSound = sound;
  return dispose;
}
