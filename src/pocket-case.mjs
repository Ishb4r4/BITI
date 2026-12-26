// v1 pocket case. The recipient reproduces the same numbered board locally.
// The ticket has no profile, answer, or dependency on the date or language.
import { makeClocks, liesAt, positions } from "./clockwork.mjs";
import { outfitCode, validLook, nicknames } from "./wardrobe.mjs";

const limit = 36 ** 5;

// Don't print a clue that merely restates another. With any one clue
// covered, a reader must still have at least two plausible watches.
export function needsEveryClue(pz) {
  if (!pz.lies) return true;
  if (new Set(pz.rules.map((rule) => rule[0])).size !== 4) return false;
  const contradictions = positions.map((i) => liesAt(pz, i));
  const seen = new Set();
  return pz.rules.every((_, i) => {
    const bit = contradictions.map((ids) => ids.includes(i));
    const pattern = bit.map((v) => Number(v === bit[0])).join("");
    if (seen.has(pattern)) return false;
    seen.add(pattern);
    return (
      contradictions.filter((ids, j) => {
        const rest = ids.length - Number(bit[j]);
        return rest === pz.lies || rest === pz.lies - 1;
      }).length > 1
    );
  });
}
function numberedGrid(n, lies) {
  for (let step = 0; step < 32; step++) {
    const pz = makeClocks(n + step * 79, lies * 3, n % 8);
    if (needsEveryClue(pz)) return pz;
  }
  return makeClocks(lies === 1 ? 0 : 8, lies * 3, n % 8);
}
function make(avatar, name, look, lies, n) {
  if (
    !Number.isInteger(avatar) ||
    avatar < 0 ||
    avatar > 9 ||
    !Number.isInteger(name) ||
    name < 0 ||
    name >= nicknames.length ||
    !validLook(look) ||
    ![0, 1, 2].includes(lies) ||
    !Number.isSafeInteger(n) ||
    n < 0 ||
    n >= limit
  )
    return null;
  const code = ["p1-" + lies, avatar, name.toString(36), look, n.toString(36)].join(".");
  return { code, sender: { avatar, name, look }, pz: numberedGrid(n, lies) };
}
export function newPocketCase(user, lies = 1, n = Math.floor(Math.random() * limit)) {
  return make(user.avatar, user.name, outfitCode(user), lies, n);
}
export function readPocketCase(raw) {
  if (typeof raw !== "string" || raw.length > 256) return null;
  const text = raw.trim().split("#").pop();
  const m = /^p1-([012])\.([0-9])\.([0-9a-z])\.([0-9a-z]{4})\.([0-9a-z]{1,5})$/.exec(text);
  if (!m) return null;
  const data = make(+m[2], parseInt(m[3], 36), m[4], +m[1], parseInt(m[5], 36));
  return data?.code === text ? data : null;
}
