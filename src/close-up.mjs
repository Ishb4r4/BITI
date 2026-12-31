// Opening line. Every challenge can be solved at the player's pace with
// the two visible records. No clock, hidden hints or additional save state.
export function shuffled(kept, mix) {
  const after = mix(kept);
  // A shuffle may return the input. Always move at least two objects.
  if (after.every((x, i) => x === kept[i])) after.push(after.shift());
  return after;
}

// There are two missing objects. Either order counts. A false stamped
// row, if present, will lack a different pair of selectable objects.
export function missingPair(before, mix, draw) {
  // The first souvenir remains the one in the story. It must not depend
  // on which button the player happens to press first.
  const left = before[draw(before.length)];
  const [right, ...stock] = mix(before.filter((x) => x !== left));
  const options = mix(before.filter((x) => x !== stock.at(-1)));
  return {
    before,
    after: shuffled(
      before.filter((x) => x !== left && x !== right),
      mix,
    ),
    options,
    answers: [options.indexOf(left), options.indexOf(right)],
    twoLost: true,
  };
}

export function silhouettesBoard(shapes, rank, mix) {
  const [a, b, c, d] = shapes;
  if (rank === 4) {
    // Restore colour one beam at a time. All permutations are possible.
    const wanted = [a, b, c];
    const options = mix(shapes.slice(0, 5));
    return { wanted, options, answers: wanted.map((x) => options.indexOf(x)), beam: true };
  }
  const wanted = rank === 3 ? [a, b] : [a];
  // All four pairings are legal. Each column splits the possibilities
  // exactly in half, so neither the order of buttons nor one column suffices.
  const options = mix(
    rank === 3 ? [wanted, [a, d], [c, b], [c, d]] : shapes.slice(0, rank === 1 ? 3 : 4).map((x) => [x]),
  );
  return { wanted, options, answers: [options.findIndex((row) => row[0] === a && row[1] === wanted[1])] };
}

// Stage a few scenes by hand on the first journey. A reshuffle uses the
// same rule, with different passengers, stamps, positions and evidence.
export function seatChallenge(id, rank, draw, deck, animals, answers, variant) {
  const swap =
    id === 4 || id === 9 || id === 15 || id === 20 || (rank === 3 && id > 20 && variant && draw(2) === 0);
  const matchedSets = [9, 10, 18, 20].includes(id);
  const start = deck.slice(0, rank);
  const rows = animals.slice(0, 3).map((actor, i) => {
    let said = deck.slice(i * rank, (i + 1) * rank);
    if (matchedSets) {
      // The passengers carry the same set, each in a different order.
      said = start.slice(i).concat(start.slice(0, i));
    }
    const bag = said.slice();
    if (i === answers[0]) {
      if (swap) {
        const j = rank === 2 ? 0 : variant ? draw(2) : id === 9 || id === 20 ? 1 : 0;
        [bag[j], bag[j + 1]] = [bag[j + 1], bag[j]];
      } else {
        const placed = { 3: 1, 5: 1, 8: 2, 10: 0, 18: 1, 25: 1, 30: 2 };
        const slot = variant ? draw(rank) : (placed[id] ?? draw(rank));
        bag[slot] = deck[3 * rank];
      }
    }
    return { id: actor, said, bag };
  });
  return { rows, answers, swap };
}
