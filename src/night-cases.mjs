// A passenger's statement is [speaker, group, number of culprits in the group].
// Cases contain observations. The investigator derives the verdict by trying
// every legal party against the evidence the player sees.
export const names = ["Rita", "Nino", "Olívia", "Caju", "Lua", "Zeca", "Pingo", "Sol", "Noa"];
export const stamps = ["moon", "star", "key", "cake", "heart", "bolt", "bell", "crown", "gem"];
export const deckIds = names.map((_, i) => i);
export const num = (n) => String(n).padStart(2, "0");
const english = (n) => (n === "Olívia" ? "Olivia" : n);
export function passenger(id, tr) {
  return tr(names[id], english(names[id]));
}
export function statement([speaker, group, number], tr, count = 1) {
  const [a, b] = group.map((i) => passenger(i, tr));
  if (!b && number && count === 2) return tr(a + " participou.", a + " was in on it.");
  if (!b)
    return number ? tr("Foi " + a + ".", "It was " + a + ".") : tr(a + " é inocente.", a + " is innocent.");
  return number
    ? tr("Só um entre " + a + " e " + b + ".", "Exactly one of " + a + " and " + b + ".")
    : tr("Nem " + a + " nem " + b + ".", "Neither " + a + " nor " + b + ".");
}
export function combinations(cast, count) {
  return count === 1 ? cast.map((a) => [a]) : cast.flatMap((a, i) => cast.slice(i + 1).map((b) => [a, b]));
}
export function evidence(c, book, ids) {
  if (c.kind === "photo")
    return c.cast.map((id, i) => ({
      actual: c.before[i],
      report: c.after[i],
      bad: c.before[i] !== c.after[i],
    }));
  if (c.kind === "talk")
    return c.claims.map(([, pool, report]) => {
      const actual = pool.filter((x) => ids.includes(x)).length;
      return { actual, report, bad: actual !== report };
    });
  const notes = book.notes(ids, c.tape.length);
  return c.tape.map((report, i) => ({ actual: notes[i], report, bad: notes[i] !== report }));
}
export function theories(c, book) {
  return combinations(c.cast, c.count).map((ids) => {
    const rows = evidence(c, book, ids);
    const wrong = rows.flatMap((v, i) => (v.bad ? [i] : []));
    return {
      ids,
      wrong,
      accepted:
        c.kind === "photo"
          ? wrong.length === ids.length && wrong.every((i) => ids.includes(c.cast[i]))
          : wrong.length === c.lies,
    };
  });
}
export function solution(c, book) {
  const possible = theories(c, book).filter((x) => x.accepted);
  if (possible.length !== 1) throw Error("This case needs one solution");
  return possible[0];
}
export function campaign(tr, book) {
  const story = (station, title, prop, hook, confession, next) => ({
    station,
    title,
    prop,
    hook,
    confession,
    next,
  });
  const talk = (claims, count, lies) => ({
    kind: "talk",
    cast: claims.map((v) => v[0]),
    claims,
    count,
    lies,
  });
  const photo = (cast, a, b, count) => ({
    kind: "photo",
    cast,
    count,
    lies: 0,
    before: [...a].map((n) => stamps[+n]),
    after: [...b].map((n) => stamps[+n]),
  });
  const tape = (cast, ids, length, changes) => ({
    kind: "tape",
    cast,
    count: ids.length,
    lies: Object.keys(changes).length,
    tape: book.notes(ids, length).map((v, i) => changes[i] ?? v),
  });
  return [
    {
      ...story(
        tr("Vagão-restaurante", "Dining car"),
        tr("Quem comeu o bolo?", "Who ate the cake?"),
        "cake",
        tr(
          "Sobrou só uma cereja. Uma das três falas é mentira.",
          "One lonely cherry left. Exactly one statement is a lie.",
        ),
        tr(
          "“Eu ia deixar metade. Mas aí ficou uma metade muito sozinha.”",
          "“I left half. Then it looked so lonely.”",
        ),
        tr(
          "Sob o prato, um bilhete. O relógio da estação parou às 23h59.",
          "A note under the plate. The station clock stopped at 11:59.",
        ),
      ),
      ...talk(
        [
          [0, [1], 1],
          [1, [0], 1],
          [2, [1], 0],
        ],
        1,
        1,
      ),
    },
    {
      ...story(
        tr("Achados e perdidos", "Lost & Found"),
        tr("Quem trocou de mala?", "Whose bag changed?"),
        "key",
        tr(
          "Compare as duas fotos. Uma etiqueta mudou de desenho.",
          "Compare the two photos. One luggage tag changed its symbol.",
        ),
        tr(
          "“Essa chave caiu do relógio. Eu ia devolver, palavra de capivara!”",
          "“The key fell out of the clock. Capybara’s honour, I was giving it back!”",
        ),
        tr(
          "A chave abre uma cabine. Alguém apagou uma nota da fechadura.",
          "The key opens a cabin. Someone tampered with its musical lock.",
        ),
      ),
      ...photo([4, 3, 0, 6], "6134", "6234", 1),
    },
    {
      ...story(
        tr("Cabine 03", "Cabin 03"),
        tr("Quem abriu a porta?", "Who opened the door?"),
        "bell",
        tr(
          "Cada passe toca quatro notas. Uma nota da gravação é falsa.",
          "Each pass plays four notes. One note on the recording is fake.",
        ),
        tr(
          "“Eu só entrei para apagar a luz. A lua estava acordada.”",
          "“I just turned the lights off. The moon was still awake.”",
        ),
        tr(
          "Falta uma peça no relógio. Sumiu o ponteiro dos minutos.",
          "Something’s missing from the clock. Where’s the minute hand?",
        ),
      ),
      ...tape([3, 1, 4, 7], [4], 4, { 1: "C" }),
    },
    {
      ...story(
        tr("Salão de chá", "Tea room"),
        tr("Cadê o ponteiro?", "Who took the hand?"),
        "clock",
        tr(
          "Uma pessoa levou o ponteiro. Desta vez, duas falas são falsas.",
          "One passenger took the minute hand. This time two statements are false.",
        ),
        tr(
          "“Achei que era uma colher. Uma colher muito pontual.”",
          "“I thought it was a spoon. A very punctual spoon.”",
        ),
        tr(
          "O relógio volta a andar… para trás. Duas sombras correm até a ponte.",
          "The clock starts ticking… backwards. Two shadows race to the bridge.",
        ),
      ),
      ...talk(
        [
          [3, [4, 5], 1],
          [4, [3], 1],
          [5, [0], 1],
          [0, [5], 1],
        ],
        1,
        2,
      ),
    },
    {
      ...story(
        tr("Ponte da Lua", "Moon Bridge"),
        tr("Quem fez a troca?", "Who made the swap?"),
        "moon",
        tr(
          "Um apagão, duas malas trocadas. Marque os dois passageiros.",
          "Two bags traded hands in the dark. Pick both passengers.",
        ),
        tr(
          "“Eu tenho medo do escuro.” “E eu sou um morcego. Fui ajudar.”",
          "“I’m scared of the dark.” “I’m a bat. I was helping.”",
        ),
        tr(
          "No fundo falso, uma fita com o selo da Lua Rosa.",
          "Under the lining, a tape bears the Pink Moon seal.",
        ),
      ),
      ...photo([8, 4, 6, 7, 1], "67012", "17062", 2),
    },
    {
      ...story(
        tr("Arquivo lunar", "Moon archive"),
        tr("De quem é a fita?", "Whose tape is this?"),
        "reel",
        tr(
          "O selo da Lua Rosa abriu o arquivo. Uma nota da fita é falsa.",
          "The Pink Moon seal opened the archive. One note on the tape is fake.",
        ),
        tr("“Eu fui proteger a fita. Dormi em cima.”", "“I guarded the tape by sleeping on it.”"),
        tr(
          "Na fita, o barulho da impressora da bilheteria. Alguém fez dois passes falsos.",
          "On the tape, a printer at the ticket office. Someone made two fake passes.",
        ),
      ),
      ...tape(deckIds, [1], 4, { 2: "B" }),
    },
    {
      ...story(
        tr("Bilheteria", "Ticket office"),
        tr("Quem falsificou?", "Who forged the passes?"),
        "ticket",
        tr(
          "Procure a dupla que deixa só uma fala falsa. “Só um” exclui os dois juntos.",
          "Pick the pair that makes just one statement false. “One” excludes both together.",
        ),
        tr(
          "“Era promoção. Compre um ontem e ganhe um amanhã.”",
          "“A special offer. Buy one yesterday, get one tomorrow free.”",
        ),
        tr(
          "O destino impresso é amanhã. Neste trem, amanhã ainda não existe.",
          "The passes say tomorrow. This train hasn’t got one yet.",
        ),
      ),
      ...talk(
        [
          [2, [5], 1],
          [0, [4, 6], 1],
          [4, [5, 6], 1],
          [6, [0, 5], 0],
          [5, [2], 0],
        ],
        2,
        1,
      ),
    },
    {
      ...story(
        tr("Rádio Aurora", "Aurora Radio"),
        tr("Quem pediu socorro?", "Who sent the SOS?"),
        "bolt",
        tr(
          "A tempestade trocou duas das sete notas. Reconstrua o chamado.",
          "Lightning changed two of seven notes. Rebuild the call.",
        ),
        tr(
          "“Não estou preso. É que o alto-falante engoliu meu coaxo.”",
          "“I’m fine. The loudspeaker swallowed my croak.”",
        ),
        tr(
          "O rádio chia. “Estão vendendo pedaços do céu no observatório!”",
          "The radio crackles. “They’re selling bits of sky at the observatory!”",
        ),
      ),
      ...tape([1, 2, 6, 4, 0, 3], [6], 7, { 0: "A", 5: "A" }),
    },
    {
      ...story(
        tr("Observatório", "Observatory"),
        tr("Duas estrelas sumiram", "Two missing stars"),
        "star",
        tr(
          "Dois passageiros esconderam estrelas nas malas. Quais etiquetas mudaram?",
          "Two passengers smuggled stars aboard. Which tags changed?",
        ),
        tr(
          "“Não são estrelas. São vaga-lumes com muito talento.”",
          "“Those aren’t stars. They’re gifted fireflies.”",
        ),
        tr(
          "Um feixe de luz aponta para o vagão onde o tempo foi vendido.",
          "A beam points to the carriage where time was sold.",
        ),
      ),
      ...photo([7, 2, 0, 4, 3, 5, 8, 6, 1], "568120743", "548120763", 2),
    },
    {
      ...story(
        tr("Leilão das horas", "Time auction"),
        tr("Quem comprou a noite?", "Who bought the night?"),
        "gem",
        tr(
          "Uma dupla levou o último minuto. Duas das seis falas são mentiras.",
          "Two passengers bought the last minute. Two of six statements are false.",
        ),
        tr("“Queríamos mais um minuto antes do adeus.”", "“We just wanted one more minute before goodbye.”"),
        tr(
          "O trem vai parar para sempre. Só duas vozes podem chamar a maquinista.",
          "The train is slowing to a halt. Two voices can call the driver.",
        ),
      ),
      ...talk(
        [
          [1, [7], 1],
          [8, [1, 7], 0],
          [7, [1], 1],
          [3, [0, 1], 0],
          [0, [3, 4], 0],
          [4, [3, 8], 1],
        ],
        2,
        2,
      ),
    },
    {
      ...story(
        tr("Casa de máquinas", "Engine room"),
        tr("Quem chamou o trem?", "Who called the train?"),
        "whistle",
        tr(
          "Dois passes. AB vale BA. Um único acorde é falso.",
          "Pick two passes. AB equals BA. One chord is fake.",
        ),
        tr(
          "“A gente assobia em dupla. Um sopra, o outro afina.”",
          "“We whistle together. One blows, the other tunes.”",
        ),
        tr(
          "A maquinista ouviu! Falta o acorde de duas passagens para dar meia-noite.",
          "The driver heard us! Two passes hold the chord that can strike midnight.",
        ),
      ),
      ...tape([3, 1, 4, 0, 5, 7], [1, 3], 7, { 4: "BB" }),
    },
    {
      ...story(
        tr("Estação Zero", "Station Zero"),
        tr("Quem traz a meia-noite?", "Who brings midnight?"),
        "clock",
        tr(
          "Escolha dois passes. Exatamente dois dos nove acordes são falsos.",
          "Pick two passes. Exactly two of nine chords are fake.",
        ),
        tr(
          "“O último minuto era seu. Você escolhe como gastar.”",
          "“That last minute was yours. You get to spend it.”",
        ),
        tr(
          "00h00. O relógio voltou a andar. Biti guardou uma fatia de bolo para você.",
          "12:00 AM. The clock is ticking again. Biti saved you a slice of cake.",
        ),
      ),
      ...tape(deckIds, [2, 8], 9, { 1: "AC", 7: "CC" }),
    },
  ];
}
