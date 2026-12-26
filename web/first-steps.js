// These lessons use the same observations as the board. An example is a
// reversible trial on that board, never a second puzzle or a saved answer.
import { passenger, statement } from "../src/night-cases.mjs";
import { inspect } from "../src/detective.mjs";

export const lessonRule = (kind, tr) =>
  ({
    talk: tr(
      "Só uma fala é mentira. Toque num rosto para testar.",
      "Exactly one lie. Tap a face to try a guess.",
    ),
    photo: tr(
      "Uma mala mudou. Toque em quem tem dois desenhos diferentes.",
      "One bag changed. Tap the passenger with two different symbols.",
    ),
    tape: tr(
      "Toque num rosto. Procure uma única letra diferente da fita.",
      "Tap a face. Look for exactly one letter that differs from the tape.",
    ),
  })[kind];

export function examplePick(c, book, guess) {
  return c.cast.find((id) => !guess.out?.includes(id) && !inspect(c, book, { ...guess, ids: [id] }, 0).right);
}

export function coaching(c, guess, v, tr) {
  if (!v.full) {
    return {
      talk: tr(
        "Eu marco as mentiras. Teste à vontade, sem perder estrelas.",
        "I’ll mark the lies. Try any face without losing stars.",
      ),
      photo: tr(
        "Siga a seta. O desenho mudou de um lado para o outro?",
        "Follow the arrow. Does the symbol change?",
      ),
      tape: tr(
        "Compare as letras de cima com as de baixo. Pode jogar sem som.",
        "Compare the top and bottom letters. Sound is optional.",
      ),
    }[c.kind];
  }
  const who = passenger(guess.ids[0], tr),
    n = v.clashes.length;
  if (c.kind === "talk") {
    if (v.right)
      return tr(
        `Se foi ${who}, só uma fala é falsa. Pode confirmar!`,
        `With ${who}, only one statement is false. Confirm your pick!`,
      );
    return tr(
      `Se foi ${who}, há ${n} mentiras. Só vale 1. Teste outro rosto.`,
      `With ${who} there’d be ${n} lies. We need 1. Try another face.`,
    );
  }
  if (c.kind === "photo") {
    return v.right
      ? tr(
          `Os desenhos de ${who} são diferentes. Pode confirmar!`,
          `${who} has two different symbols. Confirm your pick!`,
        )
      : tr(
          `A etiqueta de ${who} ficou igual. Teste outra mala.`,
          `${who}’s tag stayed the same. Try another bag.`,
        );
  }
  if (v.right)
    return tr(
      `Só a coluna ${v.clashes[0] + 1} mudou. Pode confirmar!`,
      `Only column ${v.clashes[0] + 1} differs. Confirm your pick!`,
    );
  return n === 0
    ? tr("Todas as letras batem. Procure uma diferença.", "All letters match. Look for one difference.")
    : tr(
        `${n} colunas diferentes. Só vale 1. Teste outro rosto.`,
        `${n} columns differ. We need 1. Try another face.`,
      );
}

// Explain this specific guess without disclosing a different passenger.
export function explainTrial(c, guess, v, tags, tr) {
  const id = guess.ids[0],
    who = passenger(id, tr);
  if (c.kind === "talk") {
    return {
      title: tr(`E se foi ${who}?`, `What if it was ${who}?`),
      rows: c.claims.map((claim, i) => ({
        label: passenger(claim[0], tr),
        text: statement(claim, tr),
        mismatch: v.rows[i].bad,
        result: v.rows[i].bad ? tr("Mentira", "Lie") : tr("Verdade", "True"),
      })),
      note: v.right
        ? tr(
            "Nino acertou ao apontar Rita. Olívia acertou ao defender Nino. Sobra uma mentira, a de Rita.",
            "Nino was right to name Rita. Olivia was right to clear Nino. That leaves just one lie, Rita’s.",
          )
        : id === c.claims[0][1][0]
          ? tr(
              "Nino teria mentido ao culpar Rita. Olívia também teria mentido ao defender Nino. São duas mentiras. Só vale uma.",
              "Nino would be lying about Rita. Olivia would be lying about Nino. That’s two lies. Only one is possible.",
            )
          : tr(
              "Rita e Nino culparam um ao outro. Se foi Olívia, os dois mentiram. Só pode haver uma mentira.",
              "Rita and Nino blamed each other. If Olivia did it, both would be lying. We need just one lie.",
            ),
      tip: tr(
        "Procure quem comeu o bolo. Até um inocente pode mentir.",
        "Find the cake thief. Even an innocent passenger can lie.",
      ),
    };
  }
  if (c.kind === "photo") {
    const i = c.cast.indexOf(id);
    return {
      title: tr(`A mala de ${who}`, `${who}’s bag`),
      rows: [
        { label: tr("Antes", "Before"), text: tags[c.before[i]] },
        { label: tr("Depois", "After"), text: tags[c.after[i]] },
      ],
      note: v.right
        ? tr("O desenho mudou. É esta a mala que procuramos!", "The symbol changed. This is the bag we need!")
        : tr(
            "O mesmo desenho aparece dos dois lados. Procure outra mala.",
            "Same symbol on both sides. Try another bag.",
          ),
      tip: tr("Compare os dois desenhos da mesma pessoa.", "Compare the two symbols for the same passenger."),
    };
  }
  return {
    title: tr(`O passe de ${who}`, `${who}’s pass`),
    rows: v.rows.map(({ actual, report, bad }, i) => ({
      label: tr("Coluna ", "Column ") + (i + 1),
      text: tr(`Fita ${report} · Passe ${actual}`, `Tape ${report} · Pass ${actual}`),
      mismatch: bad,
      result: bad ? tr("Difere", "Differs") : tr("Igual", "Match"),
    })),
    note: coaching(c, guess, v, tr),
    tip: tr(
      "Compare de cima para baixo. Cada coluna com letras diferentes conta uma vez.",
      "Read from top to bottom. Each column with different letters counts once.",
    ),
  };
}

// One short, case-specific path. Higher levels ask for the extra marks
// without spoiling their location or exposing the solver.
export function directions(c, level, tr) {
  const pair = c.count === 2;
  const first = pair
    ? tr("Toque em dois rostos para testar uma dupla.", "Tap two faces to try a pair.")
    : tr("Toque em um rosto para testar sua ideia.", "Tap a face to try your guess.");
  const confirm = tr(
    "Pode mudar de ideia antes de confirmar.",
    "You can change your pick before confirming.",
  );
  if (c.kind === "photo")
    return [
      level
        ? tr(
            "Alterne entre Antes e Depois. Compare os desenhos de cada pessoa.",
            "Switch between Before and After. Compare each person’s symbols.",
          )
        : tr(
            "Compare os desenhos dos dois lados da seta em cada mala.",
            "Compare the symbols on either side of each bag’s arrow.",
          ),
      pair
        ? tr("Toque nas duas pessoas cujos desenhos mudaram.", "Tap the two people whose symbols changed.")
        : tr("Toque na pessoa cujo desenho mudou.", "Tap the person whose symbol changed."),
      confirm,
    ];
  const talk = c.kind === "talk";
  const target = talk
    ? c.lies === 1
      ? tr("Só uma fala pode ser mentira.", "Exactly one statement must be a lie.")
      : tr("Procure exatamente duas falas falsas.", "Exactly two statements must be lies.")
    : c.lies === 1
      ? tr("Uma coluna precisa ter letras diferentes.", "Exactly one column must differ.")
      : tr("Duas colunas precisam ter letras diferentes.", "Exactly two columns must differ.");
  const example = talk
    ? c.claims.some(([, group, n]) => group.length === 2 && n === 1)
      ? tr(
          "“Só um” significa que uma das duas pessoas citadas participou e a outra ficou de fora.",
          "“Exactly one” means one of the two named passengers was involved and the other was not.",
        )
      : tr(
          "Até um inocente pode mentir. Procure quem fez isso.",
          "A liar can be innocent. Look for whoever did it.",
        )
    : pair
      ? tr(
          "Compare cada coluna de cima para baixo. AB e BA são iguais. Uma coluna conta uma vez.",
          "Compare each column from top to bottom. AB and BA match. Count each column once.",
        )
      : tr(
          "Compare a letra de cima com a de baixo em cada coluna. O som é opcional.",
          "Compare the top and bottom letters in each column. Sound is optional.",
        );
  const last = level
    ? talk
      ? tr("Toque também nas falas falsas. Depois, confirme.", "Tap the false statements too. Then confirm.")
      : tr(
          "Toque também nas colunas diferentes. Depois, confirme.",
          "Tap the mismatched columns too. Then confirm.",
        )
    : confirm;
  return [first, target + " " + example, last];
}

// A child can inspect the result of their *own* hypothesis on any Guided
// board. Only the rows already on screen are used. No search for a winner.
export function checkMyPick(c, guess, v, tags, tr) {
  if (!v.full || v.manual) return null;
  const label = (id) => passenger(id, tr);
  const names = guess.ids.map(label).join(tr(" e ", " and "));
  const title = tr("Seu palpite: ", "Your guess: ") + names;
  if (c.kind === "photo") {
    const rows = guess.ids.map((id) => {
      const n = c.cast.indexOf(id),
        change = v.rows[n].bad;
      return {
        label: label(id),
        text: tags[c.before[n]] + " → " + tags[c.after[n]],
        mismatch: !change,
        result: change ? tr("Mudou", "Changed") : tr("Igual", "Same"),
      };
    });
    return {
      title,
      tip: tr(
        "Compare os desenhos de cada mala, da esquerda para a direita.",
        "Compare the tags on each bag from left to right.",
      ),
      rows,
      note: v.right
        ? tr(
            "Todas as malas que você escolheu mudaram. Pode confirmar!",
            "All the bags you picked changed. Confirm your pick!",
          )
        : tr(
            "Uma etiqueta ficou igual. Toque nesse rosto para tirar a marca. Procure uma mala que mudou.",
            "A tag stayed the same. Tap that face to undo it. Look for a bag that changed.",
          ),
    };
  }
  const tape = c.kind === "tape";
  const tip = tape
    ? c.count === 2
      ? tr(
          "Compare um par por vez. AB e BA têm as mesmas letras. Mesmo se as duas mudarem, conte só uma coluna.",
          "Compare a pair at a time. AB and BA have the same letters. If both change, it still counts as one column.",
        )
      : tr(
          "Leia de cima para baixo. Em cada coluna, compare a letra da fita com a do passe.",
          "Read down each column. Compare the tape letter to the one on the pass.",
        )
    : tr(
        "Vamos fingir que seu palpite está certo. Veja se cada fala combina com os rostos marcados.",
        "Imagine your guess is right. See if each statement fits the faces you picked.",
      );
  const rows = v.rows.map(({ bad, actual, report }, i) => {
    if (tape)
      return {
        label: tr("Coluna ", "Column ") + (i + 1),
        text: tr("Fita ", "Tape ") + report + tr(" · Passe ", " · Pass ") + actual,
        mismatch: bad,
        result: bad ? tr("Difere", "Differs") : tr("Igual", "Match"),
      };
    const claim = c.claims[i],
      pool = claim[1],
      who = label(pool[0]);
    const reason =
      pool.length === 1
        ? actual
          ? tr(who + " está no seu palpite.", who + " is in your guess.")
          : tr(who + " ficou de fora.", who + " is outside your guess.")
        : actual === 2
          ? tr("Você marcou os dois nomes da fala.", "You picked both names in the statement.")
          : actual === 0
            ? tr("Você não marcou nenhum dos dois.", "Neither name is in your guess.")
            : tr(
                "Só " + label(pool.find((x) => guess.ids.includes(x))) + " está no seu palpite.",
                "Only " + label(pool.find((x) => guess.ids.includes(x))) + " is in your guess.",
              );
    return {
      label: label(claim[0]),
      text: statement(claim, tr, c.count),
      reason,
      mismatch: bad,
      result: bad ? tr("Mentira", "Lie") : tr("Verdade", "True"),
    };
  });
  const n = v.clashes.length;
  const count = tape ? tr("Colunas diferentes", "Different columns") : tr("Falas falsas", "False statements");
  const note =
    count +
    ": " +
    n +
    tr(". Precisamos de ", ". We need ") +
    c.lies +
    ". " +
    (v.right
      ? tr("Pode confirmar!", "Confirm your pick!")
      : c.count === 1
        ? tr("Teste outro rosto.", "Try another face.")
        : tr("Desmarque um rosto e escolha outro.", "Unpick a face and try another."));
  return { title, tip, rows, note };
}
export function moveLabel(c, guess, v, tr) {
  if (!v.full) return tr("Rostos ", "Faces ") + guess.ids.length + "/" + c.count;
  if (v.manual && !v.ready)
    return (
      (c.kind === "tape" ? tr("Colunas ", "Columns ") : tr("Mentiras ", "Lies ")) +
      guess.marks.length +
      "/" +
      c.lies
    );
  if (!v.manual && c.kind !== "photo")
    return (
      (c.kind === "tape" ? tr("Diferenças ", "Changes ") : tr("Mentiras ", "Lies ")) +
      v.clashes.length +
      tr(" · meta ", " · goal ") +
      c.lies
    );
  return tr("Conferir", "Check");
}
