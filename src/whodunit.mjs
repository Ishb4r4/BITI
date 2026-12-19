// A cast of six has 441 possible choices of culprits and liars, but just
// nine different relationships between the two groups. Relabel a balanced
// scene for each relationship and return the statements in seating order.
// Keys: number of culprits, number of liars, number who are both.
// Each row has four stagings. Each digit is one speech (see unpack below).
const scenes = {
  5: {
    110: ["05d1i", "e71e9", "83gd6", "ihb42"],
    111: ["56e9b", "d9421", "146de", "31de6"],
    120: ["c53di", "a3hi1", "i75eb", "gf71g"],
    121: ["351gi", "17ibe", "73ei1", "5hg1i"],
    210: ["12edb", "eig13", "d4ai1", "i184h"],
    211: ["363di", "52if1", "8g136", "714if"],
    220: ["11gci", "1ecg1", "e1cg3", "e1gc3"],
    221: ["aga31", "cec13", "a1ai3", "c1c3i"],
    222: ["aa1i3", "88i31", "cc31i", "cc13i"],
  },
  6: {
    110: ["m92kf1", "o381kh", "s712od", "k5ih12"],
    111: ["r8fi18", "p4b8q1", "tm412d", "l12bs6"],
    120: ["079qfs", "qp3k41", "a35s1k", "257bsm"],
    121: ["57qoh2", "934sfi", "b5m1o8", "7r18kq"],
    210: ["1sro61", "o1kh34", "qi961n", "k8b1s3"],
    211: ["tm314s", "nk4f83", "g1o3d4", "78jh6q"],
    220: ["q1a93q", "1s7a1o", "si5a31", "moa713"],
    221: ["3qao13", "9oa3q1", "5ma13s", "71as3o"],
    222: ["35s3oh", "53hq3s", "n73os1", "9lo1q3"],
  },
};

function validGroup(ids, sizes, cast) {
  if (!Array.isArray(ids) || !sizes.includes(ids.length) || new Set(ids).size !== ids.length) return false;
  for (const id of ids) {
    if (!Number.isInteger(id) || id < 0 || id > 8 || (cast && !cast.includes(id))) return false;
  }
  return true;
}

// All singles followed by all unordered pairs, both in seating order.
// Omit the speaker so it is impossible to encode self-testimony.
function groups(cast, speaker) {
  const others = cast.filter((id) => id !== speaker);
  return [...others.map((a) => [a]), ...others.flatMap((a, i) => others.slice(i + 1).map((b) => [a, b]))];
}

function unpack(cast, digit, speaker) {
  const n = parseInt(digit, 32);
  const group = groups(cast, speaker)[n >> 1];
  return group ? [speaker, group, n & 1] : null;
}

export function testimony(cast, culprits, liars, variant = 0) {
  if (
    !validGroup(cast, [5, 6]) ||
    !validGroup(culprits, [1, 2], cast) ||
    !validGroup(liars, [1, 2], cast) ||
    ![0, 1, 2, 3].includes(variant)
  )
    throw Error("Invalid cast, roles or story");

  const count = culprits.length;
  const lies = liars.length;
  const both = culprits.filter((id) => liars.includes(id)).length;
  const scene = scenes[cast.length][count * 100 + lies * 10 + both][variant];
  // Both roles first, then culprits only, liars only, and bystanders.
  const role = (id) => Number(culprits.includes(id)) * 2 + Number(liars.includes(id));
  const actors = cast.slice().sort((a, b) => role(b) - role(a));
  const claims = cast.map((id) => {
    const [, group, report] = unpack(actors, scene[actors.indexOf(id)], id);
    return [id, cast.filter((x) => group.includes(x)), report];
  });
  return { kind: "talk", cast: cast.slice(), count, lies, claims, prompt: variant };
}

// A rival theory with fewer lies would make a guest's deduction confusing.
// Require precisely one explanation at or below the budget, using it all.
function unique({ count, cast, claims, lies }) {
  let found = false;
  for (const ids of groups(cast)) {
    if (ids.length !== count) continue;
    let falsehoods = 0;
    for (const [, group, report] of claims) {
      if (group.filter((id) => ids.includes(id)).length !== report) falsehoods++;
    }
    if (falsehoods > lies) continue;
    if (found || falsehoods < lies) return false;
    found = true;
  }
  return found;
}

// The last digit catches transcription errors. A link records only the
// rules, seating and what people said, never the author's selections.
function check(body) {
  let sum = 0;
  for (const digit of body) sum = (sum * 7 + parseInt(digit, 32)) % 31;
  return sum.toString(32);
}

export function writeMystery(c) {
  const { kind, cast, count, lies, claims, prompt = 0 } = c;
  if (
    kind !== "talk" ||
    !validGroup(cast, [5, 6]) ||
    ![1, 2].includes(count) ||
    ![1, 2].includes(lies) ||
    ![0, 1, 2, 3].includes(prompt) ||
    !Array.isArray(claims) ||
    claims.length !== cast.length
  )
    throw Error("Invalid mystery");
  const speeches = cast.map((id, i) => {
    const row = claims[i];
    if (!Array.isArray(row) || row.length !== 3) throw Error("Missing statement");
    const [speaker, group, report] = row;
    if (speaker !== id || !validGroup(group, [1, 2], cast) || ![0, 1].includes(report))
      throw Error("Invalid statement");
    const index = groups(cast, id).findIndex(
      (g) => g.length === group.length && g.every((x) => group.includes(x)),
    );
    if (index < 0) throw Error("A witness cannot speak about themselves");
    return (index * 2 + report).toString(32);
  });
  if (!unique(c)) throw Error("The mystery needs a unique explanation");
  const rules = (count - 1) * 8 + (lies - 1) * 4 + prompt;
  const body = rules.toString(32) + cast.join("") + speeches.join("");
  return "ink-" + body + check(body);
}

export function readMystery(hash) {
  if (typeof hash !== "string" || ![16, 18].includes(hash.length)) return null;
  if (!/^ink-[0-9a-f](?:[0-8]{5}[0-9a-j]{5}|[0-8]{6}[0-9a-t]{6})[0-9a-u]$/.test(hash)) return null;
  const body = hash.slice(4, -1);
  if (check(body) !== hash.at(-1)) return null;
  const rules = parseInt(body[0], 32);
  const cast = Array.from(body.slice(1, (body.length + 1) / 2), Number);
  if (!validGroup(cast, [5, 6])) return null;
  const claims = cast.map((id, i) => unpack(cast, body[1 + cast.length + i], id));
  if (claims.includes(null)) return null;
  const count = 1 + (rules >> 3);
  const lies = 1 + ((rules >> 2) & 1);
  const c = { kind: "talk", cast, count, lies, claims, prompt: rules & 3 };
  return unique(c) ? c : null;
}
