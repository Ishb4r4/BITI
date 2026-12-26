import { loadScore } from "./detective.mjs";
import { freshProfile, readProfile, totalStars } from "./club.mjs";
import { free } from "./wardrobe.mjs";

// A personal transfer between copies on different devices. Never merge,
// sum, or replace two wallets. The scoreboards stay on the original device.
export const maxBytes = 350000;
export function blankTicket(p, s) {
  const fresh = freshProfile();
  return (
    !totalStars(p, s) &&
    !s.repaired.length &&
    !s.end &&
    !s.daily &&
    !p.vip &&
    !p.spin &&
    !p.xp &&
    p.gems === fresh.gems &&
    p.lenses === fresh.lenses &&
    p.owned.length === free.length &&
    // A received result is a spectator's bookmark, not an earned result.
    // Neither races nor teams are part of the inbound passport.
    p.races.every((x) => x.source === "friend") &&
    !Object.keys(p.marks).length &&
    !Object.keys(p.paid).length &&
    !Object.keys(p.claimed).length
  );
}
function extract(score, player) {
  const { stars, last, day, daily, repaired, end } = loadScore(JSON.stringify(score));
  const {
    xp,
    gems,
    lenses,
    vip,
    avatar,
    name,
    owned,
    looks,
    spin,
    spinSlot,
    chapter,
    paid,
    marks,
    claimed,
    choice,
    boxes,
    daily: bonus,
    concert,
  } = readProfile(JSON.stringify(player));
  return {
    format: "BITI-2",
    story: { stars, last, day, daily, repaired, end },
    club: {
      xp,
      gems,
      lenses,
      vip,
      avatar,
      name,
      owned,
      looks,
      spin,
      spinSlot,
      chapter,
      paid,
      marks,
      claimed,
      choice,
      boxes,
      daily: bonus,
      concert,
    },
  };
}
export function exportTicket(score, player) {
  return JSON.stringify(extract(score, player));
}
export function readTicket(raw) {
  if (typeof raw !== "string" || raw.length > maxBytes) return null;
  try {
    const x = JSON.parse(raw);
    if (x?.format !== "BITI-2" || !x?.club || !x?.story) return null;
    const clean = extract(x.story, x.club);
    if (JSON.stringify(clean) !== JSON.stringify(x)) return null;
    return clean;
  } catch {
    return null;
  }
}
export function collectTicket(p, s, pack) {
  if (!pack || !blankTicket(p, s)) return false;
  Object.assign(p, pack.club);
  Object.assign(s, pack.story);
  return true;
}
