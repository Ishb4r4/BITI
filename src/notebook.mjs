// A lesson never receives a wallet, ticket, winning combination or live clock.
// Skill practice and the player's real attempt are deliberately separate.
export const studyKey = "biti.notebook.1";
export const reversal = ["teachTalk", "teachBag", "teachTape"];
export const grouped = [
  [
    "Primeiros passos|First steps",
    "intro",
    "modes",
    "manual",
    "memory",
    "manualNotes",
    "expert",
    "map",
    "help",
    ...reversal,
  ],
  [
    "Linha da Meia-Noite|Midnight Line",
    ...Array.from({ length: 12 }, (_, i) => "case" + (i + 1)),
    "repair",
    "rhythm",
    "ending",
  ],
  [
    "O Vagão 13|Car 13",
    "express",
    "watch",
    "place",
    "negative",
    "oneLie",
    "twoLies",
    "watchPin",
    "venue",
    "party",
    "festival",
  ],
  [
    "Jogar e criar|Play and create",
    "day",
    "guest",
    "bluff",
    "bluffTwo",
    "bluffLimit",
    "bluffCheck",
    "write",
    "forge",
    "pocket",
    "print",
    "share",
    "arena",
    "race",
    "relay",
    "seal",
    "live",
    "leaders",
  ],
  [
    "Clube do Biti|Biti’s Club",
    "travel",
    "tasks",
    "wheel",
    "shop",
    "store",
    "identity",
    "passport",
    "mail",
    "suggest",
  ],
];
export const allStudy = grouped.flatMap(([, ...keys]) => keys);
const dedupe = (a) => [...new Set(a)];
export const onlyKnown = (a) => (Array.isArray(a) ? dedupe(a.filter((id) => allStudy.includes(id))) : []);
export function progress(raw) {
  let p;
  try {
    p = JSON.parse(raw);
  } catch {}
  const done = onlyKnown(p?.done);
  // Practising a future skill or solving a friend's ticket must never hide
  // a story scene when we reach the corresponding chapter on the train.
  return {
    done,
    seen: onlyKnown(p?.seen),
    away: onlyKnown(p?.away),
    auto: p?.auto !== false,
    still: p?.still === true,
  };
}
export const visits = (p, id, away) => (away && id.startsWith("case") ? p.away : p.seen);
export function readStep(s, chosen, n) {
  const picks = Array.isArray(chosen) ? chosen.slice() : [];
  if (!s.options?.[n] || !s.targets?.length || picks.length === s.targets.length)
    return { picks, ok: false, complete: false };
  const needed = s.sequence ? s.targets[picks.length] === n : s.targets.includes(n);
  if (!s.sequence && picks.includes(n))
    return { picks: picks.filter((i) => i !== n), ok: true, complete: false };
  const ok = needed || Boolean(s.alternate?.includes(n));
  if (ok) picks.push(n);
  return { picks, ok, complete: ok && picks.length === s.targets.length };
}
export function caseLessons(route, c, level) {
  const page = route.mode === "story";
  const n = route.index + 1;
  const start = page ? [...(n === 1 ? ["intro"] : []), "modes"] : [route.mode === "day" ? "day" : "guest"];
  const trick = c.kind === "talk" ? "manual" : c.kind === "photo" ? "memory" : "manualNotes";
  const exercise = page
    ? "case" + n
    : c.kind === "tape"
      ? c.count === 2
        ? c.lies === 2
          ? "case12"
          : "case11"
        : c.lies === 2
          ? "case8"
          : "case3"
      : c.count === 2
        ? c.lies === 2
          ? "case10"
          : "case7"
        : c.lies === 2
          ? "case4"
          : "case1";
  return [...start, exercise, ...(level ? [trick] : []), ...(level === 2 ? ["expert"] : [])];
}
export function watchLessons(pz, mode = 0) {
  return [
    "watch",
    ...(pz.rules.some((r) => r?.[0] > 1) ? ["place"] : []),
    ...(pz.rules.some((r) => r?.[2]) ? ["negative"] : []),
    ...(pz.lies === 2 ? ["twoLies"] : pz.lies === 1 ? ["oneLie"] : []),
    ...(mode && pz.lies ? ["watchPin"] : []),
    ...(mode === 2 ? ["expert"] : []),
  ];
}
export function roomLessons(page, { clock, setup, mystery } = {}) {
  if (page === "clock" && clock && !clock.timed) return watchLessons(clock.pz, clock.mode);
  if (page === "brief" && clock?.kind !== "chapter") return ["festival"];
  if (page === "resolved" && clock?.kind === "chapter" && clock.index === 3) return ["venue"];
  if (page === "press") return mystery.composer ? ["print"] : ["pocket", ...watchLessons(mystery.pz)];
  if (page === "prepare")
    return [
      "watch",
      "place",
      "negative",
      "oneLie",
      "twoLies",
      ...(setup.modeKey === "pair" ? ["relay", ...(setup.part ? ["seal"] : [])] : ["race"]),
    ];
  if (page === "live") return ["watch", "place", "negative", "oneLie", "twoLies", "live"];
  return [
    "express",
    "party",
    "travel",
    "tasks",
    "wheel",
    "shop",
    "store",
    "identity",
    "passport",
    "mail",
    "suggest",
    "arena",
    "leaders",
  ].includes(page)
    ? [page]
    : [];
}
// Each new decision has a worked example, a safe action and an explanation.
// Labels are paired so both languages exercise identical moves.
const opt = (label, no = "", visual = "") => ({ label, no, visual });
const exercise = (art, title, line, task, options, targets, why, more = {}) => ({
  art,
  title,
  line,
  task,
  options,
  targets,
  why,
  ...more,
});
const frame = (art, title, line, action, spot) => ({ art, title, line, action, spot });
const yesNo = (no, yes) => [opt("Sim|Yes", no), opt("Não|No", yes)];
const face = (id, name, no) => opt(name, no, "face:" + id);
const bag = (name, from, to, no) => opt(name, no, "bag:" + from + ":" + to);
const beat = (a, b, no) => opt(a + " / " + b, no, "beat:" + a + ":" + b);
const clock = (symbol, hour, no, tag = "") => opt(tag, no, "watch:" + symbol + ":" + hour);
const line = (who, what, no) => opt(what, no, "claim:" + who);
const beatLegend = "Em cima, a fita. Embaixo, o passe.|Tape on top. Pass below.";
const names = ["Rita", "Nino", "Olívia|Olivia"];
const everyPair = (why) => names.map((person, i) => face(i, person, why));
export const lessons = {
  intro: [
    frame(
      0,
      "Prazer, sou o Biti!|Hi, I’m Biti!",
      "Sou o passarinho que resolve os mistérios deste trem. Hoje é seu primeiro dia na minha equipe!|I’m the bird who solves mysteries on this train. Today’s your first day on my team!",
      "Pegar a lupa|Take the magnifying glass",
      [72, 52],
    ),
    frame(
      1,
      "Falta um minuto|One minute to go",
      "Trouxe bolo para comemorar na chegada. Nosso trem chega à meia-noite. Mas o relógio parou às 23h59!|I brought cake to celebrate when we arrive. Our train gets in at midnight. But the clock is stuck at 11:59!",
      "Olhar o relógio|Check the clock",
      [83, 22],
    ),
    exercise(
      2,
      "Cadê a nossa fatia?|Where’s our slice?",
      "A luz apagou por um segundo. Quando voltou, o bolo tinha sumido!|The lights went out for a second. When they came back on, our cake was gone!",
      "O que sobrou no prato?|What’s left on the plate?",
      [
        opt(
          "O bolo|The cake",
          "Olhe de novo. Antes tinha uma fatia. Agora só vejo migalhas e uma frutinha.|Look again. There used to be a slice. Now I see crumbs and a little fruit.",
          "icon:cake",
        ),
        opt("A cereja|The cherry", "", "cherry"),
        opt(
          "Uma carta|A letter",
          "Boa pista! O bilhete está debaixo do prato. E em cima?|Good eye! The note is under the plate. What’s on top?",
          "icon:ticket",
        ),
      ],
      [1],
      "Essa cereja era do bolo! E alguém escondeu um bilhete debaixo do prato…|That cherry was on our cake! Someone hid a note under the plate…",
      {
        spot: [62, 63],
        detail:
          "Na mesa há um prato com migalhas e uma cereja. A ponta de um bilhete aparece por baixo.|A cherry and some crumbs sit on the plate. A note peeks out from underneath.",
      },
    ),
    exercise(
      3,
      "Três amigos, uma mentira|Three friends, one lie",
      "Só estes três estavam aqui. Quem comeu a fatia viu o bilhete. Uma pessoa mentiu. Pode até ter mentido para proteger um amigo!|Only these three were here. The one who ate the cake saw the note. One told a lie, maybe to protect a friend!",
      "Quem você vai procurar?|Who do we need to find?",
      [
        opt(
          "Quem mentiu|The one who lied",
          "A mentira é uma pista. Mesmo quem não comeu pode mentir. Quem viu o bilhete?|The lie is a clue. Even someone who didn’t eat the cake could lie. Who saw the note?",
          "icon:quote",
        ),
        opt("Quem comeu|The one who ate it", "", "icon:cake"),
      ],
      [1],
      "Isso! Vamos testar um rosto de cada vez. Só vale o palpite que deixa uma fala falsa.|Yes! We’ll test one face at a time. The right guess leaves just one false statement.",
      { captions: true },
    ),
  ],
  modes: [
    {
      title: "Quer ajuda?|Want some help?",
      line: "Você pode trocar a qualquer hora.|You can switch at any time.",
      levels: true,
      art: 0,
    },
  ],
  case1: [
    exercise(
      3,
      "E se foi o Nino?|What if Nino did it?",
      "Faça de conta que Nino comeu o bolo. Rita diz “Foi Nino”. Ela acertou!|Pretend Nino ate our cake. Rita says “It was Nino.” She’s right!",
      "Se foi o Nino, quais duas falas são falsas?|If Nino did it, which two statements are false?",
      [
        line(
          0,
          "Foi Nino.|It was Nino.",
          "Se Nino comeu, Rita falou a verdade. Repare em quem culpa outra pessoa ou defende Nino.|If Nino ate it, Rita told the truth. Who blames someone else or clears Nino?",
        ),
        line(1, "Foi Rita.|It was Rita."),
        line(2, "Nino é inocente.|Nino is innocent."),
      ],
      [1, 2],
      "Deu duas mentiras. Só pode ter uma! Então o Nino não comeu. Agora toque em outro rosto no caso.|That makes two lies. Only one is possible! Nino didn’t eat it. Now try another face in the case.",
      {
        tip: "Inocente quer dizer que não comeu o bolo.|Innocent means they didn’t eat the cake.",
        layout: "rows",
        worked: 0,
        captions: true,
        explain: [
          null,
          "Se foi o Nino, ele mentiu ao culpar a Rita. Falta outra mentira!|If it was Nino, he lied about Rita. Find one more lie!",
          "Se Nino comeu, ele não é inocente. E quem culpou outra pessoa?|If Nino ate it, he isn’t innocent. Who blamed someone else?",
        ],
      },
    ),
  ],
  case2: [
    exercise(
      4,
      "A mala que mudou|A bag switched tags",
      "O bilhete avisa que o relógio travou. A chave dele caiu numa mala! Temos uma foto de antes e outra de depois.|The note says the clock stopped. Its key fell into a bag! We have a photo from before and one from after.",
      "Compare cada par. Qual etiqueta mudou?|Compare each pair. Which tag changed?",
      [
        bag("Nino", "moon", "moon", "Lua antes, lua depois. Ficou igual!|Moon before, moon after. Same!"),
        bag("Rita", "heart", "key"),
        bag(
          "Sol",
          "star",
          "star",
          "Estrela dos dois lados. Procure desenhos diferentes na mesma mala.|Two stars. Look for different shapes on the same bag.",
        ),
      ],
      [1],
      "O coração virou chave. No caso, ache a mudança e toque na pessoa daquela mala.|A heart turned into a key. In the case, find the change and tap that bag’s owner.",
      { bags: true },
    ),
  ],
  case3: [
    exercise(
      5,
      "A porta que canta|The singing door",
      "A chave nos trouxe até uma porta musical. Cada passagem tem uma música. Uma letra da gravação foi trocada.|The key led to a musical door. Each train pass plays a tune. One letter on the recording was changed.",
      "Qual coluna tem letras diferentes?|Which column has different letters?",
      [
        beat("A", "A", "A com A combina. Compare de cima para baixo.|A and A match. Read down the column."),
        beat("B", "B", "B com B combina.|Both are B."),
        beat("B", "C"),
        beat("A", "A", "As duas são A. Tente outra coluna.|Both are A. Try another column."),
      ],
      [2],
      "B em cima e C embaixo. Agora teste os rostos. O passe certo tem só uma diferença. Dá para jogar sem som.|B above C. Now try faces. The right pass has just one difference. Sound is optional.",
      { tip: beatLegend, beats: true },
    ),
  ],
  case4: [
    exercise(
      6,
      "Uma pessoa, duas mentiras|One person, two lies",
      "Entramos! Falta o ponteiro dos minutos. Uma pessoa o levou e duas mentiram.|We’re in! The minute hand is missing. One passenger took it and two lied.",
      "Treino. Se Rita pegou a colher e Nino a protegeu, quantas pessoas pegaram a colher?|Practice. If Rita took the spoon and Nino covered for her, how many took the spoon?",
      [
        opt(
          "Duas|Two",
          "Nino ajudou com uma mentira. Quem pegou a colher foi só Rita.|Nino helped by lying. Only Rita took the spoon.",
        ),
        opt("Uma|One"),
      ],
      [1],
      "Isso! Quem mente pode ser inocente. Escolha só um rosto e procure duas falas falsas.|Yes! A liar can be innocent. Pick just one face and look for two lies.",
    ),
    exercise(
      6,
      "“Só um”|“Exactly one”",
      "A pista diz “Só um entre Rita e Nino”. Ou foi Rita ou foi Nino.|The clue says “Exactly one of Rita and Nino.” It was either Rita or Nino.",
      "Se foi só a Olívia, essa pista é verdadeira?|If only Olivia did it, is that clue true?",
      yesNo(
        "Olívia não é nenhum dos dois. Precisava ser um dos dois citados.|Olivia isn’t either of them. We need one of the two named passengers.",
      ),
      [1],
      "Nenhum dos dois participou. A fala seria mentira. No caso, procure duas mentiras.|Neither took part. That would be a lie. In the case, look for two lies.",
    ),
  ],
  case5: [
    exercise(
      7,
      "Duas malas na ponte|Two bags on the bridge",
      "O relógio voltou a andar… para trás! Duas sombras correram até a ponte. Desta vez, duas malas mudaram.|The clock started ticking… backwards! Two shadows ran to the bridge. This time two bags changed.",
      "Toque nas duas etiquetas que mudaram.|Tap both tags that changed.",
      [
        bag("Rita", "heart", "moon"),
        bag(
          "Nino",
          "bell",
          "bell",
          "Dois sinos. Guarde sua escolha e procure outro par diferente.|Two bells. Keep your other pick and find a different pair.",
        ),
        bag("Sol", "star", "heart"),
      ],
      [0, 2],
      "Achou a dupla! No caso, toque outra vez para tirar uma escolha. Só confirme com duas mudanças.|You found the pair! Tap again to undo a pick. Confirm only when you see two changes.",
      { bags: true },
    ),
  ],
  case6: [
    exercise(
      8,
      "Uma fita, nove rostos|One tape, nine faces",
      "Achamos uma fita na mala. Para saber de quem é, compare as letras da fita com o passe de cada rosto.|We found a tape in a bag. To find its owner, compare it to the letters on each passenger’s pass.",
      "A fita diz A B C. Qual passe tem só uma diferença?|The tape reads A B C. Which pass differs once?",
      [
        opt("A B C", "É igualzinha. A fita foi alterada uma vez.|A perfect match. We need one change."),
        opt(
          "C A C",
          "A primeira e a segunda letras mudaram. Procure só uma.|The first and second letters changed. Look for only one.",
        ),
        opt("A B A"),
      ],
      [2],
      "Só a última letra mudou. Teste um rosto de cada vez. Um novo toque troca seu palpite.|Only the last letter changed. Try one face at a time. Tap another to switch your guess.",
      { mono: true },
    ),
  ],
  case7: [
    exercise(
      9,
      "Dois passes falsos|Two fake passes",
      "Ouvimos uma impressora na fita! Uma dupla fez passes falsos. “Nem Rita nem Nino” quer dizer que os dois ficaram de fora.|We heard a printer on the tape! Two riders forged tickets. “Neither Rita nor Nino” leaves both out.",
      "Qual dupla combina com “só um entre Rita e Nino”?|Which pair fits “exactly one of Rita and Nino”?",
      [
        opt(
          "Rita + Nino",
          "Os dois foram citados. Só um deles pode estar na dupla.|Both are named. Only one belongs in this pair.",
        ),
        opt("Nino + Sol"),
        opt(
          "Sol + Lua",
          "Nenhum dos citados. Isso combina com “nem Rita nem Nino”.|Neither is named. That fits “neither Rita nor Nino”.",
        ),
      ],
      [1],
      "Nino conta, Sol não está na fala. Agora teste duas pessoas até sobrar uma mentira.|Nino counts. Sol isn’t named. Now try pairs until just one statement is false.",
    ),
  ],
  case8: [
    exercise(
      10,
      "Dois chiados no rádio|Two radio glitches",
      "Os passes são para amanhã, mas o relógio não chega lá. Chegou um pedido de socorro com dois erros!|The tickets are for tomorrow, but the clock never gets there. A call for help arrived with two errors!",
      "Toque nas duas colunas que mudaram.|Tap both columns that changed.",
      [
        beat("C", "B"),
        beat("A", "A", "É A nas duas. Procure outro par.|A on both rows. Try a different pair."),
        beat("C", "C", "C combina com C. Leia de cima para baixo.|C matches C. Compare down, not across."),
        beat("A", "B"),
      ],
      [0, 3],
      "Duas colunas mudaram. No caso, um só passageiro tem as duas diferenças.|Two columns changed. In the case, one passenger has both differences.",
      { tip: beatLegend, beats: true },
    ),
  ],
  case9: [
    exercise(
      11,
      "Estrelas na bagagem|Stars in the luggage",
      "O rádio disse que estão vendendo pedaços do céu. Duas estrelas sumiram! Examine uma mala por vez.|The radio says someone is selling bits of sky. Two stars are missing! Check one bag at a time.",
      "Procure duas diferenças. A estrela pode até sumir.|Look for two changes. A star might even disappear.",
      [
        bag(
          "Rita",
          "star",
          "star",
          "Uma estrela igual à outra. Compare o desenho, mesmo que seja uma estrela.|Two identical stars. We’re looking for changes.",
        ),
        bag("Nino", "moon", "bell"),
        bag("Sol", "star", "moon"),
      ],
      [1, 2],
      "Você achou as duas mudanças. Agora compare as nove malas, mesmo as que não têm estrela.|Two changes! Check all nine bags now, even the ones without stars.",
      { bags: true },
    ),
  ],
  case10: [
    exercise(
      12,
      "Quem comprou o tempo?|Who bought time?",
      "A luz das estrelas aponta para um leilão. Uma dupla comprou o minuto que falta. Duas pessoas mentiram.|Starlight led us to an auction. A pair bought the missing minute. Two people lied.",
      "Se foi Rita com Nino, toque nas duas falas falsas.|Suppose it was Rita and Nino. Tap both false statements.",
      [
        line(2, "Só um entre Rita e Nino.|Exactly one of Rita and Nino."),
        line(
          0,
          "Nino participou.|Nino took part.",
          "Nino faz parte da dupla. Essa é verdade.|Nino is in this pair. That statement is true.",
        ),
        line(1, "Nem Rita nem Sol.|Neither Rita nor Sol."),
      ],
      [0, 2],
      "“Só um” falha porque foram os dois. “Nem” falha porque Rita participou. Teste duplas até achar duas mentiras.|“Exactly one” fails because both took part. “Neither” fails because Rita did. Try pairs until you find two lies.",
      { layout: "rows" },
    ),
  ],
  case11: [
    exercise(
      13,
      "Um apito a dois|A duet of whistles",
      "Precisamos chamar a maquinista. Dois passes tocam juntos. AB e BA soam iguais porque têm as mesmas letras.|We need to call the driver. Two passes play together. AB and BA match because they use the same letters.",
      "Qual coluna é diferente de verdade?|Which column is really different?",
      [
        beat(
          "AB",
          "BA",
          "A e B só trocaram de lugar. O par é o mesmo.|A and B just switched places. Same pair.",
        ),
        beat("BB", "AC"),
        beat(
          "BC",
          "CB",
          "Tem B e C nos dois pares. A ordem não importa.|Both have B and C. Order doesn’t matter.",
        ),
      ],
      [1],
      "BB virou AC. Mesmo com duas letras trocadas, conta uma coluna. Teste uma dupla com uma diferença.|BB became AC. Even if both letters change, it counts as one column. Find a pair with one difference.",
      { beats: true, tip: beatLegend },
    ),
  ],
  case12: [
    exercise(
      14,
      "O último minuto|The last minute",
      "Ela ouviu! Dois passes podem fazer o relógio chegar à meia-noite. Duas colunas da gravação são falsas.|She heard us! Two passes can push the clock to midnight. Two columns in the recording are wrong.",
      "Encontre os dois pares de letras que mudaram.|Find both changed pairs of letters.",
      [
        beat(
          "AC",
          "CA",
          "As duas letras continuam aí. A ordem não conta.|Both letters are still there. Ignore the order.",
        ),
        beat("BC", "BB"),
        beat("AA", "AC"),
        beat("AB", "AB", "Esses dois são iguais. Compare outra coluna.|These match. Check another column."),
      ],
      [1, 2],
      "Duas diferenças, duas pessoas. Compare uma coluna por vez. Depois, você escolhe o fim da viagem.|Two differences, two people. Compare one column at a time. Then you get to pick the ending.",
      { beats: true, tip: beatLegend },
    ),
  ],
};

const noteKeys = [opt("A", "", "icon:moon"), opt("B", "", "icon:star"), opt("C", "", "icon:heart")];
Object.assign(lessons, {
  manual: [
    exercise(
      3,
      "Você marca a mentira|You mark the lie",
      "No Detetive e no Perito, você escolhe um rosto e toca nas falas falsas. Vamos inventar duas falas sobre a Olívia.|In Detective and Expert, pick a face and tap the lies. Let’s make up two statements about Olivia.",
      "Se foi a Olívia, marque a mentira.|If Olivia did it, mark the lie.",
      [
        line(
          0,
          "Foi a Olívia.|It was Olivia.",
          "Isso confere com nosso palpite. Procure a fala que nega o palpite.|That matches our guess. Find the statement that disagrees.",
        ),
        line(1, "Olívia é inocente.|Olivia is innocent."),
      ],
      [1],
      "Agora é sua vez. Toque no rosto, marque a fala falsa e confirme. Para desmarcar, toque de novo.|Now it’s your turn. Pick a face, tap the lie, then confirm. Tap again to unmark.",
      { layout: "rows" },
    ),
  ],
  memory: [
    exercise(
      4,
      "Antes e depois|Before and after",
      "Neste modo, as fotos ficam separadas. Repare no desenho de cada mala e abra a outra foto.|In this mode, the photos are separate. Remember each bag’s symbol and open the other photo.",
      "Alterne as fotos. Toque na mala que mudou.|Switch photos. Tap the bag that changed.",
      [
        bag("Rita", "star", "heart"),
        bag(
          "Sol",
          "bell",
          "bell",
          "O sino não mudou. Pode voltar à foto de antes quantas vezes quiser.|The bell stayed put. Switch back to Before as often as you like.",
        ),
      ],
      [0],
      "A estrela virou coração. Nos casos com malas, basta escolher a pessoa certa. Não há falas para marcar.|Star turned to heart. In bag cases, just pick the right owner. There are no statements to mark.",
      { flip: true, bags: true },
    ),
  ],
  manualNotes: [
    exercise(
      5,
      "Marque a coluna|Mark the column",
      "No Detetive e no Perito, você conta as diferenças. Escolha um rosto e toque nas colunas que mudaram.|In Detective and Expert, Biti leaves the counting to you. Pick a face, then tap the mismatched columns.",
      "Marque a coluna com a letra trocada.|Mark the column with the swapped letter.",
      [
        beat("C", "C", "Tem duas letras C. Elas combinam.|Both letters are C. They match."),
        beat("A", "C"),
        beat("B", "B", "Tem duas letras B. Elas combinam.|Both letters are B. They match."),
      ],
      [1],
      "Isso! Ao trocar de rosto, confira se as suas marcas ainda valem. Toque de novo para desfazer.|Right! If you change faces, check your marks again. Tap to undo.",
      { beats: true, tip: beatLegend },
    ),
  ],
  expert: [
    exercise(
      14,
      "Recomeço do Perito|The Expert reset",
      "Sem dica nem lente. Se confirmar algo errado, as escolhas somem. Suas vitórias anteriores ficam guardadas.|No hints or lenses. A wrong submission clears your picks. Previous wins stay safe.",
      "Você errou e os rostos ficaram sem marca. O que faz agora?|You missed and the faces are clear. What now?",
      [
        opt(
          "Pedir dica|Ask for a hint",
          "No Perito não há dicas. Pode rever este treino pelo Guia.|Expert has no hints. You can replay this lesson in the Guide.",
        ),
        opt("Escolher de novo|Pick again"),
      ],
      [1],
      "Pode tentar de novo. Para ganhar 5 estrelas, resolva sem errar desde o começo.|You can try again. Earn 5 stars by solving without a single miss from the start.",
    ),
  ],
  map: [
    exercise(
      7,
      "Que caminho seguir?|Which way next?",
      "Na Linha da Meia-Noite, 12 casos contam a história. Depois da primeira estrela aparece uma aventura extra, o Vagão 13.|Twelve cases tell the Midnight Line story. The first star opens a side adventure called Car 13.",
      "Você fechou o caso 1. Para seguir a história, o que escolhe?|You finished case 1. What continues the main story?",
      [
        opt("Caso 02|Case 02", "", "icon:ticket"),
        opt(
          "Vagão 13|Car 13",
          "As cartas são outra aventura. Você pode voltar a elas depois.|Letters are a side story. You can play them later.",
          "icon:clock",
        ),
      ],
      [0],
      "Isso! Casos leva ao mapa do trem. A estrela mostra onde você já resolveu o mistério.|Yes! Cases opens the train map. A star means you already solved that case.",
    ),
  ],
  help: [
    exercise(
      0,
      "Treino, dica ou lente?|Practice, hint or lens?",
      "O Guia explica sem gastar estrelas. A dica revela uma pista. A lente descarta opções. Dica ou lente limita a tentativa a 2 estrelas.|The Guide costs no stars. A hint reveals a clue. A lens rules out choices. Either caps your attempt at 2 stars.",
      "Onde treinar sem perder estrelas?|Where can you practice without losing stars?",
      [
        opt(
          "Dica|Hint",
          "Dica dá uma pista do caso e limita a nota.|A hint helps with this case and caps your score.",
          "icon:light",
        ),
        opt(
          "Lente|Lens",
          "A lente risca opções. Para praticar, use o livro.|A lens rules out choices. Practice with the book.",
          "icon:search",
        ),
        opt("Guia|Guide", "", "icon:book"),
      ],
      [2],
      "Pode repetir qualquer treino de graça. Sua escolha no caso fica guardada enquanto pratica.|Repeat any lesson for free. Your current picks stay put while you practice.",
    ),
  ],
  repair: [
    exercise(
      8,
      "Conserte a fita|Repair the tape",
      "Este é um bônus. Em “Sem pressa”, copie a letra do passe. Para dois passes, junte as letras.|This is a bonus. In No timer, copy the letter on the pass. For two passes, combine their letters.",
      "Um passe tem A e o outro tem C. Que par vai na fita?|One pass has A and the other has C. What pair goes on the tape?",
      [
        opt("AA", "O segundo passe tem C. Junte as duas letras.|The second pass is C. Combine both letters."),
        opt("AC"),
        opt("BC", "Um passe tem A. Confira a primeira letra.|One pass has A. Check the first letter."),
      ],
      [1],
      "Consertou! Um passe pede uma letra. Para uma dupla, use as duas. Mude para “No ritmo” quando quiser.|Fixed! Use one letter for a solo pass and both for a pair. Switch to On beat whenever you like.",
      { mono: true },
    ),
  ],
  rhythm: [
    exercise(
      10,
      "Na batida|On the beat",
      "Em “No ritmo”, uma luz passeia pela fita. Espere a luz chegar ao ×. Aí o botão muda para “Agora!”.|In On beat, a light crosses the tape. Wait until it reaches ×. The button will say “Now!”",
      "Treino parado. Em qual batida você toca?|Practice on pause. Which beat gets a tap?",
      [
        opt("1 · ✓", "✓ já está certo. Espere o ×.|✓ is already right. Wait for ×."),
        opt("2 · ×"),
        opt("3 · ✓", "O × ficou na batida anterior.|The × was on the previous beat."),
      ],
      [1],
      "Toque quando aparecer “Agora!”. Dá para tentar de novo ou escolher “Sem pressa”.|Tap when you see “Now!” Try again or choose No timer any time.",
    ),
  ],
  ending: [
    exercise(
      14,
      "Como termina a viagem?|How does the trip end?",
      "Conseguimos devolver o último minuto! Agora você decide o que fazer com ele. As duas escolhas valem.|We got the last minute back! Now you decide what to do with it. Both endings count.",
      "Existe uma escolha errada?|Is there a wrong choice?",
      yesNo(
        "Pode escolher com o coração. Você já resolveu o caso.|Choose what feels right. You already solved the case.",
      ),
      [1],
      "O fim é seu. E ainda dá para voltar ao mapa e jogar de novo.|The ending is yours. You can still return to the map and play again.",
    ),
  ],
  express: [
    exercise(
      15,
      "A porta escondida|The hidden door",
      "Este trem tinha 12 vagões… de onde veio mais um? Oito cartas escondem uma palavra. Cada relógio certo revela uma letra.|This train had 12 cars… where did the extra one come from? Eight letters hide a word. Each solved watch reveals a piece.",
      "A próxima carta está trancada. O que ajuda a abrir?|Your next envelope is locked. What helps open it?",
      [
        opt(
          "Diamantes|Gems",
          "Diamantes servem para a loja. Resolva a carta anterior e reúna estrelas.|Gems are for the shop. Solve the previous letter and collect stars.",
          "icon:gem",
        ),
        opt("Estrelas|Stars", "", "icon:star"),
      ],
      [1],
      "Resolva as cartas em ordem. Junte estrelas nos casos e nas cartas. A melhor nota de cada um é a que vale.|Solve letters in order. Collect stars from cases and letters. Only your best score on each counts.",
    ),
  ],
  watch: [
    exercise(
      15,
      "Dois detalhes no relógio|Two details on a watch",
      "Cada relógio tem um desenho e uma hora. Um bolo na hora 1 não serve se a pista pede hora 3.|Every watch has a symbol and an hour. Cake at hour 1 won’t fit a clue asking for hour 3.",
      "Nenhuma mentira. Toque no bolo com a hora 3.|No lies. Tap the cake showing hour 3.",
      [
        clock("cake", 1, "O desenho confere. Falta a hora 3.|Right picture. We still need hour 3."),
        clock("moon", 3, "A hora confere. Falta o bolo.|Right hour. We still need the cake."),
        clock("cake", 3),
      ],
      [2],
      "Hora e desenho no mesmo relógio! No Guiado, toque em cada pista verdadeira para cruzar as luzes.|Symbol and hour on one watch! On Guided, when all clues are true, tap each clue to combine their lights.",
      { lights: ["cake", 3] },
    ),
  ],
  place: [
    exercise(
      14,
      "Onde ele está?|Where is it?",
      "Linha é deitada, como os trilhos. Coluna fica em pé, como um poste. Procure o lugar onde elas se cruzam.|Rows go across like rails. Columns stand upright like posts. Find the spot where they meet.",
      "Toque na casa da linha de baixo, coluna do meio.|Tap the bottom row, middle column.",
      Array.from({ length: 9 }, (_, i) =>
        opt(
          String(i + 1),
          i < 6
            ? "Fique na última linha, a de baixo.|Stay in the last row, at the bottom."
            : "A linha está certa. Vá para o meio dela.|Right row! Move to its middle.",
        ),
      ),
      [7],
      "Isso! Nos relógios, o lugar também pode ser pista. Veja se a pista diz “não”.|Yes! A watch’s position can be a clue. Look out for “not”.",
      { grid: true },
    ),
  ],
  negative: [
    exercise(
      15,
      "Uma pista com “não”|A clue with “not”",
      "Leia até o fim. “Não é lua” vale para tudo que tem outro desenho. Uma pista com “não” também pode mentir.|Read to the end. “Not a moon” fits any other symbol. A clue with “not” can lie too.",
      "Em qual relógio “não é lua” é mentira?|For which watch is “not a moon” a lie?",
      [
        clock("cake", 2, "Aqui não há lua. A pista seria verdadeira.|No moon here. The clue would be true."),
        clock("moon", 1),
        clock(
          "key",
          3,
          "Uma chave não é lua. A pista seria verdadeira.|A key isn’t a moon. The clue would be true.",
        ),
      ],
      [1],
      "É lua, sim! Por isso “não é lua” é falso. Conte essa mentira também.|It is a moon! That makes “not a moon” false. Count that lie too.",
    ),
  ],
  oneLie: [
    exercise(
      15,
      "Uma pista enganosa|One tricky clue",
      "Agora uma pista mente. O relógio certo combina com todas, menos uma. No Guiado, a luz mostra uma pista por vez.|One clue lies now. The right watch fits all but one. Guided lights up a single clue at a time.",
      "Pistas “lua” e “hora 2”. Qual relógio erra só uma?|Clues “moon” and “hour 2”. Which watch misses just one?",
      [
        clock("cake", 1, "Errou as duas. Precisamos de um acerto.|Both miss. We need one match."),
        clock(
          "moon",
          2,
          "Acertou as duas! Desta vez queremos uma mentira.|Both match! This time we want one lie.",
        ),
        clock("moon", 3),
      ],
      [2],
      "É lua, mas a hora é 3. Uma mentira. Teste um relógio e confira quantas pistas falham.|It’s a moon, but it shows 3. One lie. Try a watch and count the clues that miss.",
    ),
  ],
  twoLies: [
    exercise(
      15,
      "Duas pistas falsas|Two false clues",
      "Compare uma pista por vez. Se a pista pede bolo e o relógio tem lua, conte um erro. Repita com a hora.|Check each clue. If a clue says cake and you see a moon, count one miss. Check the hour too.",
      "Pistas “bolo” e “hora 2”. Toque onde as duas mentem.|Clues “cake” and “hour 2”. Where do both lie?",
      [
        clock("moon", 3),
        clock("cake", 1, "Bolo confere. Só a hora está errada.|Cake matches. Only the hour is wrong."),
        clock("moon", 2, "A hora confere. Falta uma mentira.|The hour matches. We need one more lie."),
      ],
      [0],
      "Lua em vez de bolo e 3 em vez de 2. Duas mentiras! As demais pistas do caso precisam ser verdadeiras.|Moon instead of cake. 3 instead of 2. Two lies! All other clues in the case must be true.",
    ),
  ],
  watchPin: [
    exercise(
      14,
      "Marque a pista falsa|Mark the false clue",
      "No Detetive e no Perito, primeiro escolha um relógio. Depois, marque só as pistas que mentem.|In Detective and Expert, choose a watch first. Then mark only the clues that lie.",
      "Seu relógio é lua, hora 2. Marque a mentira.|Your watch is a moon at hour 2. Mark the lie.",
      [
        opt(
          "Hora 2|Hour 2",
          "O relógio mostra 2. A hora está certa.|It shows 2. The hour matches.",
          "icon:clock",
        ),
        opt("Bolo|Cake", "", "icon:cake"),
        opt(
          "Não é chave|Not a key",
          "Uma lua não é chave. A pista é verdadeira.|A moon is not a key. This clue is true.",
          "icon:key",
        ),
      ],
      [1],
      "Era lua! Marque só as falsas. Se todas forem verdadeiras, basta escolher o relógio e abrir.|It was a moon! Only mark false clues. With no lies, just pick the watch and tap Open.",
      { sample: ["moon", 2] },
    ),
  ],
  venue: [
    exercise(
      7,
      "Uma festa em segredo|A secret party",
      "Você decide onde os convidados vão se encontrar. Cada lugar muda um pedacinho da história.|You decide where the guests will meet. Each place changes part of the story.",
      "Onde dá para ver as estrelas sobre o trem?|Where can you see stars right above the train?",
      [
        opt("No teto|On the roof", "", "icon:star"),
        opt(
          "Na estação|At the station",
          "Na estação, a plataforma vira a mesa da festa. Para subir no trem, escolha o teto.|The platform hosts the party at the station. Climb onto the roof to ride under the stars.",
          "icon:train",
        ),
      ],
      [0],
      "Agora escolha o lugar que quiser na carta. Seu ensaio não mudou o convite.|Now pick either place on the letter. This rehearsal didn’t change your invitation.",
    ),
  ],
  party: [
    exercise(
      1,
      "Ensaio da banda|Band rehearsal",
      "Cada letra é uma tecla. A é lua, B é estrela e C é coração. Acompanhe as letras mesmo sem som.|Each letter is a key. A is a moon, B a star, C a heart. Follow the letters even on mute.",
      "Toque nesta ordem, sem pressa. B · A · C|Play in order at your own pace. B · A · C",
      noteKeys,
      [1, 0, 2],
      "Agora repita as quatro notas da festa. Se errar uma, só tente essa nota de novo.|Now repeat the four party notes. If you miss one, try that note again.",
      { sequence: true, music: true },
    ),
  ],
  festival: [
    exercise(
      10,
      "Uma visita especial|A special stop",
      "Às vezes o trem faz uma parada extra. O desenho muda, mas as pistas funcionam como nas cartas.|Sometimes we make an extra stop. The picture changes, but the clues work just like the letters.",
      "Qual relógio mostra um sino na hora 2?|Which watch shows a bell at hour 2?",
      [clock("bell", 1, "É o sino, mas o número é 1.|Right bell, but the number is 1."), clock("bell", 2)],
      [1],
      "Confira o número de mentiras antes de começar. A parada extra tem data para acabar.|Check the lie count before starting. Special stops are available for a limited time.",
    ),
  ],
});

const lesson = (...args) => [exercise(...args)];
const truth = [opt("A", "", "group:0"), opt("B", "", "group:1"), opt("C", "", "group:2")];
Object.assign(lessons, {
  day: lesson(
    10,
    "O desafio do dia|Today’s challenge",
    "Todo dia chega uma gravação diferente. Um rosto vale um passe. Para uma dupla, junte as notas de dois passes.|A new recording arrives each day. One face means one pass. For a pair, combine the notes on both passes.",
    "Se pedirmos uma dupla, quantos rostos você toca?|If we ask for a pair, how many faces do you tap?",
    [
      opt(
        "1",
        "Uma dupla tem duas pessoas. Toque no segundo rosto também.|A pair has two people. Tap a second face too.",
      ),
      opt("2"),
    ],
    [1],
    "Compare as letras e conte as colunas diferentes. A cada dia do jogo chega uma fita nova.|Compare the letters and count the columns that changed. Each game day brings a new tape.",
  ),
  guest: lesson(
    9,
    "Chegou um bilhete|Someone sent a ticket",
    "Você recebeu um caso separado da história. Descubra quem participou e confira a quantidade de mentiras.|This mystery is separate from the story. Find who took part and check how many clues are false.",
    "Se uma pista deve ser falsa, quantas diferenças servem?|If one clue must be false, how many differences do we need?",
    [
      opt(
        "0",
        "Assim todas seriam verdadeiras. Precisamos de uma falsa.|Then all would be true. We need one false clue.",
      ),
      opt("1"),
      opt("2", "Duas são demais. Busque o número exato.|Two is too many. Match the exact number."),
    ],
    [1],
    "No seu bilhete, confira a meta antes de começar. Testar um rosto não envia sua resposta.|Read the goal on your ticket. Trying a face doesn’t send anyone your answer.",
  ),
  bluff: [
    exercise(
      3,
      "Guarde um segredo|Keep a secret",
      "Agora é o Biti que adivinha. Pense num rosto sem tocar nele. Cada rodada troca os grupos. Responda com a letra do grupo.|Now Biti guesses. Think of a face without tapping it. Groups change each round. Answer with its group letter.",
      "Seu segredo é Nino. Qual é o grupo dele?|Your secret is Nino. Which group is he in?",
      truth,
      [1],
      "B! O gato está no grupo B. Na próxima, você vai enganar o Biti de propósito.|B! The cat is in group B. Next, you’ll fool Biti on purpose.",
      {
        wrong:
          "Siga o gato de boné azul. Toque na letra embaixo dele.|Follow the cat in the blue cap. Tap his letter.",
      },
    ),
    exercise(
      3,
      "Uma mentira de propósito|A deliberate lie",
      "Nino está no grupo A agora. Mentir é tocar na letra de outro grupo. O limite é o máximo. Você também pode dizer a verdade sempre.|Nino is in group A now. To lie, tap a different group’s letter. The limit is a maximum. You can also tell the truth every time.",
      "Engane o Biti uma vez. Escolha outro grupo.|Fool Biti once. Choose a different group.",
      [
        opt(
          "A",
          "Esse é o grupo do Nino. Seria verdade. Teste uma letra diferente.|That’s Nino’s group. That would be true. Try a different letter.",
          "group:1",
        ),
        opt("B", "", "group:2"),
        opt("C", "", "group:0"),
      ],
      [1],
      "Boa! Cada rodada falsa conta uma vez. Se tocar sem querer, use Desfazer. No fim, confira o palpite do Biti.|Nice! Each false round counts once. Use Undo if you slip. Check Biti’s guess at the end.",
      { alternate: [2] },
    ),
  ],
  bluffTwo: lesson(
    3,
    "Dois segredos|Two secrets",
    "Pense em dois rostos. Dê duas respostas por rodada. Quando os dois estão no mesmo grupo, toque duas vezes na mesma letra.|Think of two faces. Give two answers per round. If both are together, tap the same letter twice.",
    "Rita e Nino estão no grupo C. Diga a verdade.|Rita and Nino are both in group C. Tell the truth.",
    [opt("A", "", "group:2"), opt("B", "", "group:7"), opt("C", "", "group:0:1")],
    [2, 2],
    "C e C. Mesmo que você troque as duas letras, é uma rodada de mentira.|C and C. Even if you change both letters, that’s one round of lying.",
    {
      sequence: true,
      wrong: "Um toque por passageiro. Os dois estão em C.|One tap per passenger. Both are in C.",
    },
  ),
  teachTalk: lesson(
    0,
    "Eu já sei! Será?|I know! Or do I?",
    "Rita ou Nino pegou meu apito. Só um mentiu. Rita diz “Foi Nino”. Nino diz “Não fui”. Acho que foi ele!|Rita or Nino took my whistle. One lied. Rita says “It was Nino.” Nino says “It wasn’t me.” I think he did it!",
    "Já dá para descobrir quem pegou?|Can we tell who took it yet?",
    [
      opt(
        "Sim, Nino|Yes, Nino",
        "Se foi Nino, ele mentiu. Mas e se Rita mentiu para esconder o que fez?|If it was Nino, he lied. But what if Rita lied to cover up what she did?",
      ),
      opt(
        "Sim, Rita|Yes, Rita",
        "Se foi Rita, ela mentiu. E se Nino é que mentiu?|If it was Rita, she lied. But what if Nino was lying?",
      ),
      opt("Falta uma pista|We need a clue"),
    ],
    [2],
    "Quase acusei sem saber! Se foi Rita, ela mentiu. Se foi Nino, ele mentiu. Cada palpite dá uma mentira. Falta uma pista!|I nearly jumped to a conclusion! If Rita did it, she lied. If Nino did it, he lied. Each guess has one lie. We need another clue!",
    { layout: "rows" },
  ),
  teachBag: lesson(
    4,
    "Opa, troquei a ordem!|Oops, I mixed them up!",
    "As malas mudaram de lugar. Eu olhei só a primeira e acusei Sol. Melhor conferir pelo nome!|The bags moved. I only looked at the first one and blamed Sol. Let’s check the names!",
    "Qual pessoa está com um desenho novo?|Whose bag has a new symbol?",
    [
      opt(
        "Sol",
        "Sol continua com o sino. A mala só mudou de lugar.|Sol still has a bell. The bag just moved.",
        "icon:bell",
      ),
      opt("Nino", "", "icon:heart"),
      opt(
        "Rita",
        "Rita continua com a lua. Compare cada nome com a foto de antes.|Rita still has a moon. Match each name to the earlier photo.",
        "icon:moon",
      ),
    ],
    [1],
    "Nino tinha uma estrela e agora tem um coração. O lugar mudou para todos. O desenho, só para Nino!|Nino had a star and now has a heart. Everyone moved. Only Nino’s picture changed!",
    {
      before: [
        [1, "star"],
        [0, "moon"],
        [7, "bell"],
      ],
    },
  ),
  teachTape: lesson(
    8,
    "Afine meu ouvido|Tune my ears",
    "A fita toca C A B. Escolhi o passe C A B porque soa igual. Mas a máquina trocou uma nota!|The tape plays C A B. I chose the pass C A B because it sounds the same. But the machine changed one note!",
    "Qual passe tem uma única troca?|Which pass has just one swap?",
    [
      opt("B A B"),
      opt(
        "C A B",
        "É igualzinho. Eu também caí nessa! Procure uma letra diferente.|It’s the same. That fooled me too! Look for one different letter.",
      ),
      opt(
        "A C B",
        "A primeira e a segunda letras mudaram. Precisamos de uma troca só.|Both the first and the second letters changed. We only need one swap.",
      ),
    ],
    [0],
    "Só o começo mudou de C para B. O resto ainda é A B. Agora até meu apito toca afinado!|Only the first letter changed from C to B. The rest is still A B. Even my whistle is in tune now!",
    { mono: true },
  ),
  bluffLimit: lesson(
    3,
    "Quantas vezes posso mentir?|How many lies can I tell?",
    "Você escolhe o máximo de rodadas em que pode enganar o Biti. Se escolher 2, pode mentir uma vez, duas ou nenhuma.|Choose how many rounds you can fool Biti in. With a limit of 2, you can lie twice, once or not at all.",
    "Você pode mentir até 2 vezes. Já mentiu uma. Quantas mentiras ainda pode contar?|Your limit is 2. You’ve lied once. How many lies are left?",
    [
      opt("0", "Você só usou uma das duas. Faça 2 menos 1.|You only used one of two. Try 2 minus 1."),
      opt("1"),
      opt("2", "Você já usou uma das duas.|You already used one of the two."),
    ],
    [1],
    "Falta uma, se quiser. Com limite 3, pode mentir em até três rodadas. Guarde o mesmo segredo até o fim!|You have one left if you want. A limit of 3 lets you lie in up to three rounds. Keep the same secret to the end!",
  ),
  bluffCheck: lesson(
    8,
    "Confira o palpite do Biti|Check Biti’s guess",
    "Chegou a hora de revelar o segredo. Escolha os rostos em que pensou no começo. O Biti compara cada resposta com o grupo certo.|Reveal your secret. Choose the faces you thought of at the start. Biti checks each answer against the right group.",
    "O grupo certo era B. Você respondeu C. Foi verdade ou mentira?|Your group was B. You said C. Truth or lie?",
    [
      opt("Uma mentira|One lie"),
      opt(
        "Verdade|The truth",
        "C é outro grupo. Só B seria verdade.|C is another group. Only B would be true.",
      ),
    ],
    [0],
    "Uma mentira! Compare a gravação com a verdade. Se passou do limite, o Biti pode ter errado.|One lie! Compare the recording with the truth. Biti can miss if you went over the limit.",
  ),
  write: lesson(
    9,
    "Invente um mistério|Write a mystery",
    "No seu caso, escolha quem fez e depois quem mente. Pode escolher uma ou duas pessoas em cada parte. Elas podem ser diferentes.|Choose who did it, then who lies. Pick one or two people in each part. They can be different.",
    "Rita pegou a lua. Nino mentiu para ajudar. Quem vai na parte “quem mente”?|Rita took the moon. Nino lied to help. Who goes in “who lies”?",
    everyPair("Rita pegou a lua. Quem contou uma mentira para ajudar?|Rita took the moon. Who lied to help?"),
    [1],
    "Nino! O Biti inventa falas com uma única solução. Quando terminar, esconda a resposta antes de passar o celular.|Nino! Biti builds statements with one solution. Hide the answer before handing over the phone.",
  ),
  forge: lesson(
    8,
    "Troque uma batida|Change a beat",
    "Escolha quem viajou. Toque em uma batida para abrir as letras. Troque uma ou duas. Para desfazer, escolha a letra original.|Pick who travelled. Tap a beat to see letters. Change one or two. Restore the original letter to undo.",
    "Você trocou A por C. Qual letra desfaz a troca?|You changed A to C. Which letter undoes it?",
    [
      opt("A"),
      opt(
        "B",
        "B troca por outra letra. Volte à letra de antes.|B makes a different change. Pick the original letter.",
      ),
      opt("C", "C é a letra trocada. Volte à original.|C is the changed note. Restore the original."),
    ],
    [0],
    "Isso! Para criar um bilhete válido, deixe uma ou duas trocas. Você decide se quer mostrar a alguém.|Yes! Leave one or two changes for a valid ticket. You decide whether to show it to anyone.",
    { mono: true },
  ),
  pocket: lesson(
    15,
    "Hora ou etiqueta?|Hour or tag?",
    "O número no círculo é a hora. A etiqueta fora do círculo é o número que seu amigo vai receber como resposta.|The number inside the circle is the hour. The tag outside is the answer number for your friend.",
    "Ache a lua da hora 2. Toque na etiqueta dela.|Find the moon at hour 2. Tap its tag.",
    [
      clock("cake", 2, "A hora bate. Procure a lua.|Correct hour. Find the moon.", "2"),
      clock("moon", 2, "", "7"),
      clock("moon", 1, "É lua, mas a hora é 1.|It’s a moon, but the hour is 1.", "9"),
    ],
    [1],
    "A etiqueta é 7. A hora 2 era só uma pista. No bilhete, você escolhe o relógio e confirma o número.|The tag is 7. Hour 2 was a clue. Choose a watch and confirm its tag on your ticket.",
  ),
  print: lesson(
    15,
    "Desafio em uma imagem|A puzzle in a picture",
    "Escolha zero, uma ou duas mentiras. Salve a imagem do enigma e confira a solução em segredo.|Choose zero, one or two lies. Save the puzzle picture and check the answer in private.",
    "O que seu amigo deve responder?|What should your friend reply with?",
    [
      opt(
        "A hora|The hour",
        "A hora é uma pista. O número de fora é a resposta.|The hour is a clue. The outside number is the answer.",
        "icon:clock",
      ),
      opt("A etiqueta|The tag", "", "icon:ticket"),
    ],
    [1],
    "A etiqueta de 1 a 9! A imagem salva esconde a resposta. O texto alternativo descreve o enigma.|The tag from 1 to 9! The saved picture keeps the answer secret. The alt text describes the puzzle.",
  ),
  share: lesson(
    9,
    "Passe o caso adiante|Pass it on",
    "A outra pessoa ganha o enigma para resolver. Você escolhe se quer copiar o link ou guardar uma imagem do bilhete.|The other person gets the puzzle to solve. You can copy the link or keep a picture of the ticket.",
    "Onde pegar o endereço para jogar?|Which button gives you the game address?",
    [
      opt("Copiar link|Copy link", "", "icon:ticket"),
      opt(
        "Salvar imagem|Save picture",
        "A imagem guarda o bilhete. Para pegar o endereço em texto, copie o link.|A picture stores the ticket. To get the address as text, copy the link.",
        "icon:camera",
      ),
    ],
    [0],
    "O treino não copiou nem enviou nada. Só compartilhe com pessoas de confiança.|Practice didn’t copy or send anything. Share only with people you trust.",
  ),
  arena: lesson(
    7,
    "Com quem jogar?|Who’s playing?",
    "No Duelo, compare seus pontos com os de um amigo. No Correio, vocês somam os pontos, cada um na sua vez.|In a race, compare scores with a friend. In Split mail you add scores, taking turns.",
    "Querem ajudar um ao outro, mas em horários diferentes. Aonde vão?|You want to help each other at different times. Where do you go?",
    [
      opt(
        "Duelo|Race",
        "O duelo compara resultados. Para somar, procure o correio.|A race compares scores. Choose mail to pool them.",
        "icon:bolt",
      ),
      opt("Correio partido|Split mail", "", "icon:duo"),
    ],
    [1],
    "Cada um faz metade. Se recebeu um bilhete, cole o código no espaço indicado.|Each of you plays a half. Got a ticket? Paste the code in the ticket box.",
  ),
  race: lesson(
    12,
    "Precisão antes de pressa|Accuracy first",
    "São três relógios seguidos. Um erro custa 300 pontos. O bônus inteiro de rapidez vale até 299. Sem dicas.|Play three watches in a row. A mistake costs 300 points. The whole speed bonus is worth up to 299. No hints.",
    "Vale a pena dar um chute para ganhar um segundo?|Is a wild guess worth saving one second?",
    yesNo(
      "Um segundo custa só um ponto. Um erro custa 300.|One second costs just one point. A miss costs 300.",
    ),
    [1],
    "Confira as pistas. O tempo começa quando iniciar a corrida. O treino não entra no placar.|Check your clues. Timing starts when you start the race. Practice stays off the scoreboard.",
  ),
  relay: lesson(
    9,
    "Metade para cada um|Half each",
    "Você resolve dois relógios. Passe o bilhete a alguém de confiança. Suas pistas ajudam essa pessoa a resolver mais dois.|Solve two watches. Pass the ticket to someone you trust. Your clues help them solve two more.",
    "Quantos relógios cada pessoa resolve?|How many watches per person?",
    [opt("2"), opt("4", "Quatro no total, divididos ao meio.|Four in all, split equally.")],
    [0],
    "Cada um resolve dois. Vocês podem jogar em horários diferentes. O placar soma os pontos.|Two each. You can take turns at different times. Your scores add up.",
  ),
  seal: lesson(
    15,
    "Abra o selo|Break the seal",
    "O relógio do seu par virou uma chave. Combine o desenho e a hora do selo para revelar uma pista.|Your partner’s watch became a key. Match the seal’s symbol and hour to reveal a clue.",
    "O selo pede chave, hora 1. Toque no par certo.|The seal needs key, hour 1. Match both.",
    [
      clock("key", 2, "Acertou o desenho. Confira a hora.|Right symbol. Check the hour."),
      clock("moon", 1, "A hora bate. Procure a chave.|Right hour. Look for the key."),
      clock("key", 1),
    ],
    [2],
    "Agora a pista aparece. Confira todas as pistas antes de escolher o relógio da sua vez.|Now you can see the clue. Check all clues before choosing your own watch.",
  ),
  live: lesson(
    10,
    "Jogando na mesma hora|Playing at the same time",
    "Em uma sala de dupla, cada um vê metade das pistas. Troquem as pistas, escolham um relógio e votem igual.|In a live team room you each see half the clues. Exchange clues, choose a watch and vote for the same one.",
    "Se metade das pistas está escondida, o que fazer primeiro?|If half the clues are hidden, what comes first?",
    [
      opt("Trocar pistas|Send clues", "", "icon:share"),
      opt(
        "Votar|Vote",
        "Antes de votar, os dois precisam ver todas as pistas.|Both players need to see all the clues before voting.",
        "icon:duo",
      ),
    ],
    [0],
    "Aguarde o seu par. Use o código só com quem conhece. Esta sala precisa do servidor de partidas.|Wait for your partner. Only give the code to someone you know. Live play needs a room server.",
  ),
  leaders: lesson(
    12,
    "Placar entre amigos|Friends’ scoreboard",
    "Aqui ficam as melhores marcas deste navegador e os bilhetes que você abriu. As salas ao vivo têm outro placar.|Here are this browser’s best scores and tickets you opened. Live rooms have separate standings.",
    "Onde conferir a soma do Correio partido?|Where’s your combined Split mail score?",
    [
      opt(
        "Corridas|Races",
        "Esse é o placar individual. Você procura duas pessoas juntas.|These are individual scores. You need two players together.",
      ),
      opt("Duplas|Teams"),
    ],
    [1],
    "Abra Duplas para ver os dois apelidos e a soma do dia.|Open Teams to see both nicknames and today’s sum.",
  ),
});

Object.assign(lessons, {
  travel: lesson(
    7,
    "A bordo do clube|All aboard the club",
    "Na Viagem você encontra os casos do trem. As cartas contam a história do Vagão 13. Há também missões e roupas.|Travel holds the train cases. Letters tell the Car 13 story. There are missions and outfits too.",
    "Onde você toca para voltar ao mistério do bolo?|You’re looking for the missing cake. Which way?",
    [
      opt(
        "Cartas|Letters",
        "As cartas contam a aventura extra com relógios.|Letters tell the extra watch adventure.",
        "icon:clock",
      ),
      opt("Casos|Cases", "", "icon:ticket"),
    ],
    [1],
    "Os 12 casos estão no mapa. Fechar o clube também leva você de volta ao jogo.|Find all 12 cases on the map. Closing the club takes you back to play.",
  ),
  tasks: lesson(
    9,
    "Missão cumprida|Mission complete",
    "A barrinha mostra o que falta. Em 1/2, falta um. Em 2/2, o prêmio está pronto para pegar.|The bar shows what’s left. At 1/2 you need one more. At 2/2 your prize is ready.",
    "A missão pede dois casos. Apareceu 2/2. Onde você toca para pegar o prêmio?|The mission asks for two cases. You see 2/2. Where do you tap to get the prize?",
    [
      opt("Resgatar|Claim", "", "icon:star"),
      opt(
        "Jogar|Play",
        "Já fez os dois! Toque em Resgatar para receber.|You did both! Tap Claim to collect.",
        "icon:play",
      ),
    ],
    [0],
    "Isso! Pegue seu prêmio antes que a missão mude. Este treino deixa seus prêmios guardados.|Yes! Claim your reward before the mission changes. Your real prizes are safe.",
  ),
  wheel: lesson(
    12,
    "Giro grátis|Free spin",
    "Você pode girar uma vez por dia. Sempre ganha um presente. Não perde nada se ficar um dia sem jogar.|You get one free spin a day and always win a prize. Missing a day costs nothing.",
    "Já girou hoje. Quando pode girar de novo?|You spun today. When can you spin again?",
    [
      opt(
        "Agora|Now",
        "Você já girou. Espere o próximo dia do jogo.|You’ve already spun today. Wait for the next game day.",
      ),
      opt("No próximo dia|Next day"),
    ],
    [1],
    "Isso! Este treino não usou seu giro de verdade.|Right! Practice didn’t use your real spin.",
  ),
  shop: lesson(
    0,
    "Vista seu detetive|Dress your detective",
    "Toque em um acessório para experimentar. Se for seu, escolha Usar para vestir de verdade.|Tap an accessory to try it on. If you own it, choose Equip to wear it.",
    "O chapéu já é seu. Como vesti-lo?|You already own the hat. How do you wear it?",
    [
      opt(
        "Comprar|Get",
        "O chapéu já é seu. Pode vestir sem gastar diamantes.|You own the hat. You can wear it without spending gems.",
        "icon:gem",
      ),
      opt("Usar|Equip", "", "icon:check"),
    ],
    [1],
    "Procure a marca Em uso. Alguns itens são prêmios. Este provador não mexeu na sua roupa.|Look for Equipped. Some items are prizes. Practice didn’t change your outfit.",
  ),
  store: lesson(
    4,
    "O que vale cada prêmio?|What does each prize do?",
    "Estrelas abrem cartas. Pontos de experiência (XP) fazem seu nível subir. Diamantes compram itens dentro do jogo.|Stars open letters. Experience points (XP) raise your level. Spend gems on items in the game.",
    "O que o Biti aceita na loja?|What can you spend in the shop?",
    [
      opt(
        "Estrelas|Stars",
        "Estrelas abrem cartas. São os diamantes que você pode gastar.|Stars open letters. Spend gems instead.",
        "icon:star",
      ),
      opt(
        "XP",
        "XP faz seu nível subir. Para comprar, use diamantes.|XP raises your level. Use gems to buy items.",
        "icon:bolt",
      ),
      opt("Diamantes|Gems", "", "icon:gem"),
    ],
    [2],
    "Confira o preço antes de confirmar. O treino não gasta nada. O jogo não cobra dinheiro real.|Check the price before confirming. Practice spends nothing. The game doesn’t use real money.",
  ),
  identity: lesson(
    0,
    "O seu detetive|Your detective",
    "Escolha um rosto e um apelido. Seus pontos de experiência (XP) aumentam seu nível no clube. Você escolhe a dificuldade.|Pick a face and a nickname. Experience points (XP) raise your club level. You choose the difficulty.",
    "Quanto mais XP, maior o quê?|What grows as you earn XP?",
    [
      opt("Nível do clube|Club level"),
      opt(
        "Dificuldade|Difficulty",
        "Você muda a dificuldade quando quiser. XP muda o nível do clube.|You choose the difficulty. XP raises your club level.",
      ),
    ],
    [0],
    "Isso! Você pode jogar com ajuda em qualquer nível.|That’s it! You can play with help at any club level.",
  ),
  passport: lesson(
    9,
    "Leve suas conquistas|Take your progress along",
    "Seu passaporte guarda vitórias e itens. Salve o arquivo e abra em um navegador onde ainda não começou a jogar.|Your passport holds wins and items. Save it and open it in a browser where you haven’t started playing.",
    "Qual arquivo guardar só para você?|Which file should you keep private?",
    [
      opt(
        "Enigma de bolso|Pocket puzzle",
        "A imagem do enigma é para jogar com amigos. Guarde suas conquistas em particular.|A puzzle picture is for friends. Keep your own progress private.",
      ),
      opt("Passaporte|Passport"),
    ],
    [1],
    "O passaporte é pessoal. O Guia e os placares ficam aqui. Nada foi exportado neste treino.|Your passport is private. The Guide and scores stay here. Practice exported nothing.",
  ),
  mail: lesson(
    15,
    "Correio do Biti|Biti’s mail",
    "Aqui ficam as novidades. Cada cartão tem um atalho para conhecer aquela parte do jogo.|Here’s what’s new. Each card has a shortcut to that part of the game.",
    "Qual símbolo mostra as novidades?|Which icon takes you to the latest changes?",
    [
      opt("Sino|Bell", "", "icon:bell"),
      opt(
        "Coroa|Crown",
        "A coroa leva a outros prêmios. Procure o sino de novidades.|The crown is for other rewards. Look for the bell.",
        "icon:crown",
      ),
    ],
    [0],
    "Procure o sino de Novidades no clube. Pode voltar sempre que quiser.|Find the What’s new bell in the club. Return any time.",
  ),
  suggest: lesson(
    15,
    "Um recado para Olívia|A note for Olivia",
    "Você pode escrever uma ideia e guardar o texto no aparelho. Deixe de fora nome completo, endereço, foto e telefone.|Write an idea and save it on your device. Leave out full names, addresses, photos and phone numbers.",
    "Qual recado é seguro?|Which note is safe?",
    [
      opt(
        "Meu telefone…|My phone number…",
        "Guarde seu telefone só para você. Fale da aventura.|Keep your number private. Tell us about the adventure.",
      ),
      opt("Quero mais trens!|More trains, please!"),
    ],
    [1],
    "Ótima ideia! O jogo não envia o rascunho. Peça ajuda a um adulto antes de compartilhar fora do jogo.|Great idea! The game won’t send your draft. Ask a grown-up before sharing outside the game.",
  ),
});
export const modes = [
  [
    "Guiado|Guided",
    "Com ajuda|With help",
    "Você escolhe os rostos. Eu marco as mentiras.|You pick faces. I mark the lies.",
    "light",
  ],
  [
    "Detetive|Detective",
    "Você investiga|You investigate",
    "Você marca as mentiras. Pode pedir dicas.|You mark the lies. You can ask for hints.",
    "search",
  ],
  [
    "Perito|Expert",
    "Sem dicas|No hints",
    "Você marca tudo. Errou? Escolha de novo, sem perder vitórias.|You mark everything. A miss clears your picks. You keep your wins.",
    "crown",
  ],
];
// Do not turn the narrative of an unrelated train case into a friend's invitation.
export function lessonStep(id, n = 0, away = false) {
  const step = lessons[id][n];
  if (!away || !id.startsWith("case")) return step;
  const kind = step.beats ? "Fita|Tape" : "Falas|Statements";
  return {
    ...step,
    art: step.beats ? 8 : 3,
    title: kind,
    line:
      {
        case3:
          "Cada rosto tem um passe. Compare as letras de cada coluna.|Each face has a pass. Compare the letters in each column.",
        case4: n
          ? step.line
          : "Uma pessoa pode mentir para proteger outra. Conte pessoas e mentiras em separado.|People can lie for each other. Count suspects and lies separately.",
        case7:
          "Uma dupla participou. “Nem Rita nem Nino” exclui os dois.|Two took part. “Neither Rita nor Nino” rules out both.",
        case8:
          "Observe cada par de letras. Vamos procurar duas diferenças.|Check each pair of letters. Let’s look for two changes.",
        case10:
          "Um caso pode ter duas pessoas e duas mentiras. Elas podem ser de pessoas diferentes.|Two people took part, and two people lied. They might not be the same people.",
        case11:
          "Os passes se juntam. AB é igual a BA. Conte uma troca por coluna.|Passes combine. AB matches BA. Count one change per column.",
        case12:
          "Os passes se juntam. AB é igual a BA. Procure duas colunas trocadas.|Passes combine. AB matches BA. Find two changed columns.",
      }[id] || step.line,
    why:
      id === "case12"
        ? "As duas colunas do meio mudaram. No bilhete, encontre uma dupla com duas diferenças.|Both middle columns changed. On your ticket find a pair with two differences."
        : id === "case1"
          ? "Duas mentiras neste exemplo. No seu bilhete, teste cada rosto até chegar à quantidade pedida.|Two lies in this example. Try faces on your ticket to match the required number."
          : step.why,
  };
}
