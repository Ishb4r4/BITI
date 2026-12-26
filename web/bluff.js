// During play the only inputs are group letters. The optional audit opens
// after the reveal and never changes the original prediction.
const letters = ["A", "B", "C"];
const cast = Array.from({ length: 9 }, (_, i) => i);

export function bluffGame(book, count, limit, deal = 0) {
  const length = book.span(count, limit);
  // Rotate passenger identities between games. Solve in the original
  // seat order, then map back to the people in the train.
  const seat = (id) => (id + deal) % cast.length;
  const rider = (k) => (k + 9 - (deal % 9)) % 9;
  const note = (id, i) => book.solo[seat(id)][i];
  const answers = [],
    taps = [];
  return {
    length,
    get tape() {
      return answers.slice();
    },
    get first() {
      return count === 2 && taps.length % 2 ? taps.at(-1) : null;
    },
    group(letter) {
      return answers.length === length ? [] : cast.filter((id) => note(id, answers.length) === letter);
    },
    add(letter) {
      if (!letters.includes(letter) || answers.length === length) return false;
      taps.push(letter);
      if (taps.length % count === 0) answers.push(taps.slice(-count).sort().join(""));
      return true;
    },
    undo() {
      if (!taps.length) return false;
      if (taps.length % count === 0) answers.pop();
      taps.pop();
      return true;
    },
    truth(ids) {
      return answers.map((_, i) =>
        ids
          .map((id) => note(id, i))
          .sort()
          .join(""),
      );
    },
    guess() {
      if (answers.length !== length) return null;
      const matches = book.solve(answers).filter((c) => c.wrong.length <= limit);
      if (matches.length !== 1) return null;
      return { ids: matches[0].ids.map(rider).sort((a, b) => a - b), wrong: matches[0].wrong };
    },
  };
}

export function startBluff({
  root,
  book,
  tr,
  passenger,
  portrait,
  audio,
  exit,
  icon,
  enablePreview = () => {},
  audioSwitch,
  lesson = () => {},
}) {
  let count = 1,
    limit = 1,
    deal = 0,
    phase = "pick",
    game,
    guess,
    audit = [],
    listening = "",
    closed = false;
  const name = (id) => passenger(id, tr);
  const title = tr("Engane o Biti", "Bluff Biti");
  const limitText = () =>
    tr(
      "Até " + limit + (limit === 1 ? " mentira" : " mentiras"),
      "Up to " + limit + (limit === 1 ? " lie" : " lies"),
    );
  const question = () =>
    count === 1
      ? tr("Onde está seu passageiro?", "Where’s your passenger?")
      : tr("Onde está a dupla?", "Where’s your pair?");
  const pickText = () =>
    count === 1
      ? tr("Pense em um passageiro. Não diga quem!", "Pick someone in your head. Don’t tell me!")
      : tr("Pense em dois passageiros. Guarde segredo!", "Pick two different passengers in your head.");
  const query = (selector) => root.querySelector(selector);
  const button = (id, text, cls = "", extra = "") =>
    `<button type="button" data-bluff="${id}" class="bluff-btn ${cls}" ${extra}>${text}</button>`;
  function header(heading, detail, face = "suspect") {
    return `<div class="bluff-head">${portrait(9, face)}<div><h2 tabindex="-1" class="bluff-title" aria-describedby="bluff-caption">${heading}</h2><p id="bluff-caption">${detail}</p></div>
      ${button("exit", icon("x"), "bluff-exit", `aria-label="${tr("Sair do blefe", "Exit bluff")}"`)}</div>`;
  }
  const person = (id, mood = "idle") =>
    `<span class="bluff-person" data-passenger="${id}">${portrait(id, mood)}<span>${name(id)}</span></span>`;
  function rowOfPeople(selectable = false) {
    return `<div class="bluff-roster">${cast
      .map((id) => {
        if (!selectable) return person(id);
        const picked = audit.includes(id);
        return button(
          "person-" + id,
          person(id, picked ? "happy" : "idle") + (picked ? icon("check") : ""),
          "bluff-person-btn",
          `aria-pressed="${picked}"`,
        );
      })
      .join("")}</div>`;
  }
  function pick() {
    const n = book.span(count, limit);
    return (
      header(title, pickText()) +
      `<div class="bluff-switch" role="group" aria-label="${tr("Passageiros", "Passengers")}">
      ${[1, 2].map((c) => button("count-" + c, c === 1 ? tr("Um só", "Just one") : tr("Uma dupla", "A pair"), "bluff-option", `aria-pressed="${count === c}"`)).join("")}</div>` +
      rowOfPeople() +
      `<div class="bluff-limit" role="group" aria-label="${tr("Limite de mentiras", "Lie limit")}"><b>${tr("Mentiras", "Lies")}</b>
      ${[1, 2, 3].map((n) => button("limit-" + n, n, "bluff-option", `aria-pressed="${limit === n}"`)).join("")}</div>
      <p class="bluff-copy" aria-live="polite">${tr("Vou descobrir até em que rodada você mentiu!", "I’ll even guess which rounds you lied in!")}<br>${limitText()} ${tr("em", "in")} ${n} ${tr("rodadas.", "rounds.")}</p>` +
      button("start", tr("Já escolhi", "I’m ready") + icon("arrow"), "bluff-start bluff-primary")
    );
  }
  function rail() {
    const tape = game.tape;
    return `<div class="bluff-rail" aria-hidden="true">${Array.from({ length: game.length }, (_, i) => `<span class="${i === tape.length ? "bluff-now" : i < tape.length ? "bluff-done" : ""}">${tape[i] ?? (i === tape.length && game.first ? game.first + "·" : i + 1)}</span>`).join("")}</div>`;
  }
  function play() {
    const i = game.tape.length,
      answered = game.first;
    const round = tr("Rodada ", "Round ") + (i + 1) + " / " + game.length;
    const ask =
      count === 1
        ? tr(
            "Toque no grupo certo ou escolha outro para mentir.",
            "Tap the right group or pick another to lie.",
          )
        : tr(
            "Um toque por passageiro. Juntos? Toque no mesmo grupo duas vezes.",
            "One tap per passenger. Together? Tap the same group twice.",
          );
    return (
      header(round, limitText() + tr(" na partida", " this game")) +
      rail() +
      `<div class="bluff-ask" id="bluff-question"><b>${question()}</b><p>${ask}</p></div>
      <div class="bluff-rows">${letters
        .map((letter) => {
          const group = game.group(letter);
          const label =
            letter +
            ", " +
            group.map(name).join(", ") +
            (answered === letter
              ? tr(". Primeiro toque. Falta mais um.", ". First tap. One more to go.")
              : "");
          return button(
            "pick-" + letter,
            `<b>${letter}</b>${group.map((id) => person(id)).join("")}`,
            "bluff-row" + (answered === letter ? " bluff-first" : ""),
            `aria-label="${label}" aria-keyshortcuts="${letter}"`,
          );
        })
        .join("")}</div>
      <div class="bluff-controls">
       ${button("undo", icon("back") + (i || answered ? tr("Desfazer", "Undo") : tr("Voltar", "Back")), "bluff-quiet", 'aria-keyshortcuts="Backspace"')}
       <strong class="bluff-reply" role="status">${count === 1 ? tr("Um toque", "One tap") : answered ? tr(`${answered} + ? · falta um`, `${answered} + ? · one more`) : tr("Dois toques", "Two taps")}</strong>
      </div>
      <p class="bluff-copy">${count === 2 ? tr("Cada rodada errada vale uma mentira.", "A wrong round counts as one lie.") : tr("Pode dizer a verdade o tempo todo.", "Telling the truth every time is fine.")}</p>`
    );
  }
  function receipt(ids, wrong) {
    const tape = game.tape,
      truth = game.truth(ids);
    const rounds = wrong.map((i) => i + 1).join(", ");
    const verdict =
      wrong.length === 0
        ? tr("Tudo verdade. Nem um blefe!", "All true. Not a single bluff!")
        : (wrong.length === 1
            ? tr("Blefe na rodada ", "Bluff in round ")
            : tr("Blefes nas rodadas ", "Bluffs in rounds ")) +
          rounds +
          ".";
    const label = tr("Tocar", "Play");
    return `<div class="bluff-guessed" id="bluff-guess">${ids.map((id) => person(id, "happy")).join("")}</div>
      <p class="bluff-verdict" id="bluff-verdict" role="status">${verdict}</p>
      <div class="bluff-proof">
       <div class="bluff-key"><span>${tr("Rodada", "Round")}</span><span>${tr("Você", "You")}</span><span>${tr("Real", "True")}</span></div>
       <div class="bluff-history" style="--bluff-cols:${game.length}">${tape.map((v, i) => `<div class="bluff-note ${wrong.includes(i) ? "bluff-wrong" : ""}" data-step="${i}" role="img" aria-label="${tr("Rodada", "Round")} ${i + 1}. ${tr("Você", "You")} ${v}. ${tr("Real", "True")} ${truth[i]}."><small>${i + 1}</small><b>${v}</b><b>${truth[i]}</b></div>`).join("")}</div>
      </div>
      <div class="bluff-controls bluff-duo">
       ${button("sound", icon(audio.enabled ? "sound" : "mute"), "bluff-exit", `aria-label="${audio.enabled ? tr("Desligar som", "Mute sound") : tr("Ligar som", "Enable sound")}" aria-pressed="${audio.enabled}"`)}
        ${button("play-tape", icon("play") + label + tr(" resposta", " reply"), "bluff-quiet", 'aria-pressed="false"')}
        ${button("play-truth", icon("play") + label + tr(" verdade", " truth"), "bluff-quiet", 'aria-pressed="false"')}
      </div>`;
  }
  function reveal() {
    const checking = phase === "audit";
    if (checking && audit.length !== count) {
      return (
        header(
          tr("Quem era?", "Who was it?"),
          count === 2
            ? tr("Marque dois passageiros.", "Mark two passengers.")
            : tr("Marque um passageiro.", "Mark one passenger."),
          "caught",
        ) +
        rowOfPeople(true) +
        button("result", icon("back") + tr("Voltar", "Back"), "bluff-quiet")
      );
    }
    const names = checking ? audit : guess?.ids;
    const wrong = checking
      ? game.truth(audit).flatMap((v, i) => (v === game.tape[i] ? [] : [i]))
      : guess?.wrong;
    let html;
    if (!names) {
      html =
        header(
          tr("Você me pegou!", "You got me!"),
          tr("Nenhuma resposta cabe nesse limite.", "No pick fits that lie limit."),
          "caught",
        ) +
        `<div class="bluff-unknown">${icon("question")}</div>` +
        rail() +
        `<p class="bluff-copy">${tr("Talvez você tenha trocado de passageiro no caminho ou mentido além da conta.", "Maybe you changed your pick along the way or slipped in one lie too many.")}</p>`;
    } else {
      html =
        header(
          checking ? tr("Revisão", "Replay") : tr("Acertei?", "Did I get it?"),
          checking
            ? wrong.length > limit
              ? tr("Passou do limite de blefes.", "More lies than allowed.")
              : tr("Dentro do limite.", "Within the limit.")
            : tr("Meu bico diz que sim.", "My beak says yes."),
          checking ? "suspect" : "happy",
        ) + receipt(names, wrong);
    }
    if (!checking)
      html += `<p class="bluff-copy">${names ? tr("Se você mentiu além do limite, posso ter errado.", "If you went over the lie limit, I may be wrong.") : ""}</p>`;
    html += `<div class="bluff-controls bluff-tools">
      ${button("undo", icon("back") + tr("Desfazer", "Undo"), "bluff-quiet")}
      ${checking ? button("audit", icon("retry") + tr("Trocar", "Change pick"), "bluff-quiet") : button("audit", icon("search") + tr("Conferir", "Check pick"), "bluff-quiet")}
     </div>`;
    return html + button("again", icon("retry") + tr("Outra partida", "Play again"), "bluff-primary");
  }
  function render(focus) {
    if (closed) return;
    audio.stop();
    listening = "";
    root.innerHTML = `<section class="bluff-play" data-bluff-phase="${phase}">${phase === "pick" ? pick() : phase === "play" ? play() : reveal()}</section>`;
    const heading = query(".bluff-title");
    if (phase === "play") heading.setAttribute("aria-describedby", "bluff-caption bluff-question");
    if (query(".bluff-guessed"))
      heading.setAttribute("aria-describedby", "bluff-caption bluff-guess bluff-verdict");
    const target = focus && query(`[data-bluff="${focus}"]`);
    if (target) target.focus({ preventScroll: true });
    else {
      heading.focus({ preventScroll: true });
      root.scrollTop = 0;
      const d = root.closest("dialog");
      if (d) d.scrollTop = 0;
    }
  }
  function perform(key) {
    const old = listening;
    audio.stop();
    listening = "";
    for (const b of root.querySelectorAll(".bluff-duo .bluff-quiet")) b.setAttribute("aria-pressed", "false");
    query(".bluff-proof")?.removeAttribute("data-reading");
    query(".bluff-beat")?.classList.remove("bluff-beat");
    if (key === old) return;
    enablePreview();
    syncSound();
    const b = query(`[data-bluff="${key}"]`);
    listening = key;
    b.setAttribute("aria-pressed", "true");
    query(".bluff-proof").dataset.reading = key;
    audio.play(
      key === "play-tape" ? game.tape : game.truth(phase === "audit" ? audit : guess.ids),
      (i) => {
        if (closed || listening !== key) return;
        query(".bluff-beat")?.classList.remove("bluff-beat");
        query(`[data-step="${i}"]`)?.classList.add("bluff-beat");
      },
      () => {
        if (!closed && listening === key) perform(key);
      },
    );
  }
  function syncSound() {
    const b = query('[data-bluff="sound"]');
    if (!b) return;
    b.setAttribute("aria-pressed", String(audio.enabled));
    b.setAttribute(
      "aria-label",
      audio.enabled ? tr("Desligar som", "Mute sound") : tr("Ligar som", "Enable sound"),
    );
    b.innerHTML = icon(audio.enabled ? "sound" : "mute");
  }
  function act(key) {
    if (closed) return;
    if (key === "sound") {
      if (listening) perform(listening);
      audioSwitch?.();
      syncSound();
      return;
    }
    if (key === "exit") {
      stop();
      exit();
      return;
    }
    if (key === "play-tape" || key === "play-truth") return perform(key);
    let focus,
      cue = "tap",
      pitch = 0;
    if (key.startsWith("count-")) {
      count = +key.at(-1);
      focus = key;
    } else if (key.startsWith("limit-")) {
      limit = +key.at(-1);
      focus = key;
    } else if (key === "start") {
      game = bluffGame(book, count, limit, deal);
      phase = "play";
      cue = "depart";
    } else if (key.startsWith("pick-") && phase === "play") {
      const letter = key.at(-1);
      game.add(letter);
      pitch = letters.indexOf(letter);
      cue = "select";
      if (game.tape.length === game.length) {
        guess = game.guess();
        phase = "result";
        cue = guess ? "win" : "error";
      } else if (game.first) focus = key;
    } else if (key === "undo" && game) {
      if (!game.undo()) phase = "pick";
      else phase = "play";
      cue = "switch";
    } else if (key === "audit") {
      phase = "audit";
      audit = [];
    } else if (key === "result") {
      phase = "result";
    } else if (key.startsWith("person-") && phase === "audit") {
      const id = +key.at(-1);
      audit = audit.includes(id) ? audit.filter((x) => x !== id) : [...audit, id];
      if (audit.length < count) focus = key;
    } else if (key === "again") {
      deal = (deal + 1) % 9;
      phase = "pick";
      game = null;
      guess = null;
      audit = [];
    } else return;
    render(focus);
    audio.cue(cue, pitch);
    if (key === "count-2") lesson("bluffTwo");
    if (key === "limit-2" || key === "limit-3") lesson("bluffLimit");
    if (key === "audit") lesson("bluffCheck");
  }
  function onKey(e) {
    if (closed || e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.repeat || e.isComposing)
      return;
    if (e.target !== root.closest("dialog") && !root.contains(e.target)) return;
    let key;
    if (e.key.toLowerCase() === "m") key = "sound";
    if (phase === "play" && /^[abc]$/i.test(e.key)) key = "pick-" + e.key.toUpperCase();
    if (phase === "play" && e.key === "Backspace") key = "undo";
    if (phase === "pick" && e.key === "Enter" && !e.target.closest("button")) key = "start";
    if (key) {
      e.preventDefault();
      e.stopPropagation();
      act(key);
    }
  }
  function stop() {
    if (closed) return;
    closed = true;
    audio.stop();
    document.removeEventListener("keydown", onKey, true);
    root.onclick = null;
  }
  document.addEventListener("keydown", onKey, true);
  root.onclick = (e) => {
    const b = e.target.closest("[data-bluff]");
    if (b && root.contains(b)) act(b.dataset.bluff);
  };
  render();
  stop.syncSound = syncSound;
  return stop;
}
