import test from "node:test";
import assert from "node:assert/strict";
import { nightAudio, nightBar, nightCue, nightToken, tokenSeconds } from "../web/night-audio.js";

function peak(channels) {
  const [left, right] = channels;
  assert.equal(left.length, right.length);
  let high = 0;
  for (const channel of channels) {
    assert.equal(Math.abs(channel[0]), 0);
    assert.equal(Math.abs(channel.at(-1)), 0);
    for (const v of channel) high = Math.max(high, Math.abs(v));
  }
  assert.ok(high > 0.01 && high < 0.58, "finite samples with mixing headroom");
}

// Listen in mono to each attack with an independent three-bin detector.
// Unison pairs count twice, even if a phone combines the stereo channels.
function hear([left, right], offset, minimum = 162) {
  const values = [440, 493.8833, 523.2511].map((f) => {
    const start = Math.round(24000 * (offset + 0.027));
    let real = 0,
      imag = 0;
    for (let i = start; i < start + 2660; i++) {
      const phase = (2 * Math.PI * f * i) / 24000;
      const mono = (left[i] + right[i]) / 2;
      real += Math.cos(phase) * mono;
      imag += Math.sin(phase) * mono;
    }
    return Math.hypot(real, imag);
  });
  const top = Math.max(...values);
  assert.ok(top > minimum, "clearly audible attack");
  assert.equal(values.filter((v) => v > top * 0.65).length, 1, "unambiguous pitch");
  return "ABC"[values.indexOf(top)];
}

test("Midnight train • the nine printed tickets play the stated pitches, including doubles", () => {
  for (const token of ["A", "B", "C", "AA", "AB", "AC", "BB", "BC", "CC"]) {
    const clip = nightToken(token);
    peak(clip);
    assert.equal(clip[0].length, tokenSeconds * 24000);
    const result = Array.from(token, (_, i) => hear(clip, 0.157 * i)).join("");
    assert.equal(result, token);
  }
  assert.throws(() => nightToken("D"));
});

test("Midnight train • the four-note signature returns at the final stop", () => {
  const { channels, samples } = nightBar(0, 0, 0);
  const grid = samples / 24000 / 8;
  const melody = [0, 3.09, 6].map((i) => hear(channels, grid * i, 70));
  melody.push(hear(nightBar(0, 0, 1).channels, 0, 70));
  assert.equal(melody.join(""), "ACBA");
  const finale = nightCue("final");
  const closing = [0, 0.2, 0.36, 0.52].map((at) => hear(finale, at, 115));
  assert.deepEqual(closing, melody);
  for (const cue of ["tap", "select", "switch", "stamp", "clue", "error", "win", "depart", "final"])
    peak(nightCue(cue));
});

test("Midnight train • a faster pulse at each stop, same beat across tension changes", () => {
  let previous = Infinity;
  for (let i = 0; i < 12; i++) {
    const a = nightBar(i, 0, i);
    const b = nightBar(i, 2, i);
    peak(a.channels);
    peak(b.channels);
    assert.ok(a.samples < previous);
    previous = a.samples;
    assert.equal(a.samples, b.samples);
    assert.notDeepEqual(a.channels[0], b.channels[0]);
  }
});

test("Midnight train • visual playback survives mute, replacement and absent audio", async () => {
  const audio = nightAudio();
  const beats = [];
  let stale = 0;
  assert.equal(audio.enabled, false);
  if (!globalThis.AudioContext && !globalThis.webkitAudioContext) assert.equal(audio.enable(), false);
  audio.score(4, 2);
  audio.cue("stamp");
  audio.play(
    ["A", "A"],
    () => {},
    () => stale++,
  );
  audio.stop();
  audio.play(
    ["A"],
    () => {},
    () => stale++,
  );
  await new Promise((done) => audio.play(["BC", "CC"], (i) => beats.push(i), done));
  assert.equal(stale, 0);
  assert.deepEqual(beats, [0, 1]);
  audio.disable();
  audio.destroy();
  assert.equal(audio.enable(), false);
});
