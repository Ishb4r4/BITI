import { studyKey } from "../src/notebook.mjs";
import assert from "node:assert/strict";

// Both the drawing and the accessible value should match the scoring context.
// A single turn is out of 3/4/5, but the album always compares all difficulties.
export async function checkStars(row, earned, maximum) {
  const actual = await row.evaluate((el) => ({
    name: el.getAttribute("aria-label"),
    shown: el.querySelectorAll("i").length,
    filled: el.querySelectorAll("i.won, i.master").length,
  }));
  assert.deepEqual(actual, { name: earned + " / " + maximum, shown: maximum, filled: earned });
}

// Regression suites play with the same manual-only option available in
// Biti's Guide. Fresh starts and lesson transitions live in school.mjs.
export async function returning(player) {
  await player.addInitScript((key) => {
    try {
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ auto: false }));
    } catch {
      /* Storage-free players can still use Skip. */
    }
  }, studyKey);
}
export async function enter(player) {
  const cover = player.locator(".board-now");
  if (await cover.isVisible()) await cover.click();
}
export async function skipLesson(player) {
  await player.locator('.school[open] [data-school="close"]').click();
}
