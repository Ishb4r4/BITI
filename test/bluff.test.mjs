import { test } from "node:test";
import assert from "node:assert/strict";
import { ticketBook } from "../src/night-tickets.mjs";
import { bluffGame } from "../web/bluff.js";

const book = ticketBook();
const seats = book.seats;
const alphabet = "ABC";
const combos = seats.flatMap((a) => [[a], ...seats.filter((b) => b > a).map((b) => [a, b])]);

test("Bluff • all 45 picks on nine deals, 1–3 permitted lies, with or without bluffs", () => {
  let exact = 0;
  for (let deal = 0; deal < 9; deal++)
    for (const ids of combos)
      for (let limit = 1; limit <= 3; limit++) {
        for (let lies = 0; lies <= limit; lies++) {
          const game = bluffGame(book, ids.length, limit, deal);
          const score = book.notes(
            ids.map((id) => (id + deal) % 9),
            game.length,
          );
          assert.deepEqual(game.truth(ids), []);
          assert.equal(game.guess(), null);
          const wrong = [];
          score.forEach((token, i) => {
            const reply = ids.map((id) => [...alphabet].find((letter) => game.group(letter).includes(id)));
            assert.deepEqual(reply.slice().sort().join(""), token);
            if (i >= game.length - lies) {
              wrong.push(i);
              reply[0] = alphabet[(alphabet.indexOf(reply[0]) + 1) % 3];
            }
            // A duet counts as a single statement, regardless of pitch order.
            for (const note of reply.reverse()) assert.ok(game.add(note));
          });
          assert.deepEqual(game.truth(ids), score);
          assert.deepEqual(game.guess(), { ids, wrong });
          assert.equal(game.add("B"), false);
          assert.equal(game.tape.length, score.length);
          exact++;
        }
      }
  assert.equal(exact, 3645);
});

test("Bluff • a single undo remembers the first tap even with reversed chords, repeated rows and a full tape", () => {
  const g = bluffGame(book, 2, 3);
  assert.equal(g.undo(), false);
  assert.equal(g.add("Z"), false);
  g.add("C");
  assert.equal(g.first, "C");
  g.add("A");
  assert.deepEqual(g.tape, ["AC"]);
  assert.equal(g.first, null);
  g.undo();
  assert.equal(g.first, "C");
  g.add("C");
  assert.deepEqual(g.tape, ["CC"]);
  const note = book.notes([0, 1], 11);
  for (const ch of note.slice(1).join("")) g.add(ch);
  assert.deepEqual(g.guess(), { ids: [0, 1], wrong: [0] });
  g.undo();
  assert.equal(g.first, note.at(-1)[0]);
  assert.equal(g.guess(), null);
  g.add(note.at(-1)[1]);
  assert.deepEqual(g.guess(), { ids: [0, 1], wrong: [0] });
});

test("Bluff • incompatible or ambiguous evidence yields no automatic verdict", () => {
  const none = bluffGame(book, 2, 1);
  for (const token of "AAAAAAAAAAAAAA") none.add(token);
  assert.equal(none.guess(), null);
  const ambiguous = bluffGame(
    {
      ...book,
      solve: () => [
        { ids: [0], wrong: [] },
        { ids: [4], wrong: [1] },
      ],
    },
    1,
    1,
  );
  for (const token of "ABCA") ambiguous.add(token);
  assert.equal(ambiguous.guess(), null);
});
