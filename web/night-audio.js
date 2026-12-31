// Linha da Meia-Noite • original choro for a train, a pocket brass band
// and a set of punched tickets. All instruments are synthesized on demand.
// PCM renderers also work in Node so pitch and timing can be tested.
const hz = 24000;
const scale = { A: 69, B: 71, C: 72 };
const theme = [scale.A, scale.C, scale.B, scale.A];
const sine = Float32Array.from({ length: 8192 }, (_, i) => Math.sin((2 * Math.PI * i) / 8192));
const sin = (phase) => sine[(phase * 8192) & 8191];
const freq = (key) => 440 * 2 ** ((key - 69) / 12);

// The little room is part of the score only. The note comparison below
// deliberately has no room tail, pitch bend, rhythm section or masking.
function studio(seconds) {
  const left = new Float32Array(Math.round(hz * seconds));
  const right = new Float32Array(left.length);
  let seed = 4711;
  function add(part, key, time, length, level, pan = 0) {
    const f = freq(key),
      start = Math.round(time * hz),
      count = Math.min(left.length - start, Math.round(length * hz));
    const l = level * Math.sqrt(1 - pan),
      r = level * Math.sqrt(1 + pan);
    const attack = hz * ({ reed: 0.019, horn: 0.023, whistle: 0.035, hiss: 0.025 }[part] ?? 0.003);
    const release = hz * Math.min(length * 0.32, 0.071);
    let prev = 0;
    for (let i = 0; i < count; i++) {
      const t = i / hz,
        p = t * f;
      let signal;
      switch (part) {
        case "bass": {
          const q = p + 0.055 * (1 - Math.exp(-t * 63));
          signal =
            (sin(q) +
              0.51 * sin(2 * q) +
              0.27 * sin(3 * q) * Math.exp(-5 * t) +
              0.25 * sin(5 * q) * Math.exp(-51 * t)) *
            Math.exp(-2.8 * t);
          break;
        }
        case "nylon":
          signal =
            (sin(p) + 0.36 * sin(2.001 * p) + (0.27 * sin(3 * p) + 0.2 * sin(5 * p)) * Math.exp(-18 * t)) *
            Math.exp(-5.2 * t);
          break;
        case "reed": {
          const q = p + 0.065 * sin(5.3 * t) * Math.min(1, t * 3) - 0.12 * (1 - Math.exp(-35 * t));
          signal = (sin(q) + 0.26 * sin(q * 3) + 0.07 * sin(q * 5)) * (0.74 + 0.26 * Math.exp(-21 * t));
          break;
        }
        case "horn": {
          const q = p - 0.54 * (1 - Math.exp(-39 * t)) + 0.09 * sin(5.1 * t) * Math.min(1, t * 3);
          signal =
            (sin(q) + 0.56 * sin(2 * q) + 0.29 * sin(3 * q) + 0.15 * sin(4 * q) + 0.07 * sin(5 * q)) *
            Math.exp(-2.3 * t);
          break;
        }
        case "whistle": {
          const q = p - 0.64 * (1 - Math.exp(-28 * t)) + 0.07 * sin(5.5 * t);
          signal = (sin(q) + 0.095 * sin(q * 2)) * (1 - 0.12 * sin(3 * t));
          break;
        }
        case "shoe":
          signal = sin(68 * t + 1.87 * (1 - Math.exp(-34 * t))) * Math.exp(-17 * t);
          break;
        case "brush":
        case "hiss":
        case "rail": {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
          const x = seed / 2147483648 - 1;
          const a = x - prev;
          prev += a * (part === "hiss" ? 0.23 : 0.81);
          if (part === "rail") signal = (0.33 * a + sin(p) + 0.43 * sin(1.46 * p)) * Math.exp(-90 * t);
          else signal = part === "brush" ? a * Math.exp(-48 * t) : prev * Math.exp(-4.7 * t);
          break;
        }
        default:
          signal =
            (sin(p) + 0.24 * sin(2 * p) * Math.exp(-8 * t) + 0.45 * sin(4.016 * p) * Math.exp(-32 * t)) *
            Math.exp(-4.15 * t);
      }
      const y = signal * Math.min(1, i / attack, (count - 1 - i) / release);
      left[start + i] += y * l;
      right[start + i] += y * r;
    }
  }
  function finish(room = true) {
    if (room) {
      for (let i = 0; i < left.length; i++) {
        if (i >= 1169) left[i] += 0.12 * right[i - 1169];
        if (i >= 1951) right[i] += 0.13 * left[i - 1951];
        if (i >= 3161) left[i] += 0.09 * right[i - 3161];
        if (i >= 3729) right[i] += 0.07 * left[i - 3729];
      }
    }
    // Ease the last 8 ms of room reflections back to digital silence.
    if (room)
      for (let k = 0; k < 192; k++) {
        const i = left.length - 1 - k;
        left[i] *= k / 192;
        right[i] *= k / 192;
      }
    return [left, right];
  }
  return { add, finish };
}

// Two-beat bars. A bass note on the second beat pushes the next chord.
// The first two bars introduce the train’s A–C–B–A motif.
const band = [
  [45, 40, 55, 60, 64, 71],
  [43, 40, 57, 60, 64, 69],
  [42, 45, 57, 60, 64, 69],
  [40, 39, 56, 62, 65, 71],
  [38, 45, 53, 60, 64, 69],
  [43, 38, 53, 59, 64, 69],
  [36, 43, 52, 57, 62, 67],
  [37, 43, 52, 58, 64, 67],
  [38, 45, 53, 57, 60, 64],
  [43, 38, 53, 59, 64, 69],
  [36, 40, 55, 59, 62, 64],
  [41, 40, 57, 60, 64, 67],
  [35, 41, 53, 57, 62, 65],
  [40, 44, 56, 62, 65, 72],
  [45, 40, 54, 60, 64, 69],
  [40, 44, 56, 62, 65, 71],
];
const solo = [
  [],
  [],
  [72, 0, 69, 0, 64, 0, 66],
  [68, 0, 0, 71, 0, 68, 0, 64],
  [0, 0, 65, 0, 69, 0, 72, 71],
  [69, 0, 67, 0, 0, 0, 71],
  [0, 0, 64, 0, 62, 0, 60],
  [0, 0, 0, 0, 0, 0, 0, 61],
  [62, 0, 65, 0, 0, 0, 69],
  [71, 0, 0, 69, 0, 67],
  [64, 0, 0, 0, 62, 0, 60],
  [0, 0, 0, 0, 0, 0, 64, 65],
  [0, 0, 62, 0, 65, 0, 69],
  [68, 0, 0, 71, 0, 68, 0, 64],
  [69],
  [0, 0, 0, 0, 0, 0, 64, 68],
];
export function nightBar(station, tension, bar) {
  const index = bar % 16,
    side = (bar >> 4) % 2;
  const samples = Math.round((hz * 120) / (101 + station * 1.45));
  const duration = samples / hz,
    grid = duration / 8;
  const { add, finish } = studio(duration + 0.46);
  const at = (i) => grid * (i + (i % 2 ? 0.09 : 0));
  const [root, fifth, ...chord] = band[index];
  add("bass", root, 0, 4.1 * grid, 0.091, 0.01);
  add("bass", fifth, 4 * grid, 2.8 * grid, 0.12, 0.01);
  if (index % 4 === 3 || tension === 2)
    add("bass", band[(index + 1) % 16][0] - 1, 7 * grid, grid, 0.059, 0.01);
  const strum = (i, g) =>
    chord.forEach((n, k) => add("nylon", n, at(i) + k * 0.006, grid * (i === 0 ? 2.4 : 1.68), g, -0.31));
  const strokes = (bar + station) % 4;
  for (const i of [
    [0, 3, 6],
    [2, 5, 7],
    [0, 3, 5],
    [2, 4, 7],
  ][strokes])
    strum(i, i === 0 ? 0.032 : 0.024);
  // Train bogies and a quiet pandeiro share the sixteenth notes.
  for (let i = 0; i < 8; i++) {
    if (i % 4 === 0) add("shoe", 0, at(i), 0.21, i ? 0.07 : 0.046);
    if (i % 4 !== 2) add("brush", 0, at(i), 0.081, [0.012, 0.008, 0.01, 0.02][i % 4], 0.38);
  }
  for (const i of [0, 1, 4, 5]) add("rail", i % 2 ? 80 : 75, at(i), 0.053, i % 2 ? 0.012 : 0.023, -0.48);
  if (tension) for (const i of [2, 6]) add("rail", 89, at(i), 0.061, 0.022, 0.31);
  if (tension === 2)
    for (const i of [1, 3, 5, 7]) add("bell", chord[i >> 1] + 12, at(i), grid * 0.9, 0.021, 0.36);
  const lead = ["bell", "reed", "horn"][(station + side + (index >= 8 ? 1 : 0)) % 3];
  const play = (n, i, len, g) => add(lead, n, at(i), grid * len, g * (lead === "horn" ? 0.84 : 1), 0.12);
  const [a, b, c, d] = theme;
  const line = index === 0 ? [a, 0, 0, b, 0, 0, c] : index === 1 ? [d] : solo[index];
  line.forEach((n, i) => {
    if (!n) return;
    const next = line.findIndex((m, j) => m && j > i);
    const len = Math.min(lead === "bell" ? 4 : 2.9, (next < 0 ? 8 : next) - i - 0.08);
    play(n, i, len, index < 2 ? 0.101 : side ? 0.059 : 0.073);
  });
  if (index % 4 === 3)
    for (const i of [2, 5]) add("bell", chord[i === 2 ? 3 : 1] + 12, at(i), 2.3 * grid, 0.039, 0.4);
  return { samples, channels: finish() };
}

// Three original miniature scores for the picture book. Each bar has a short
// room tail. The next bar starts on the sample clock, never on a reading timer.
// The second pass trades instruments, adds an answer, then leaves space.
const chapters = [
  // A lupa de latão. Lilting 6/8, a music box handed to the player.
  [
    1.54,
    6,
    [
      [41, 53, 57, 60, 64, [76, 79, 0, 81, 0, 72]],
      [40, 52, 55, 60, 64, [74, 0, 72, 67]],
      [38, 53, 57, 60, 65, [69, 0, 72, 76, 77]],
      [43, 53, 59, 62, 65, [74, 0, 0, 71, 0, 67]],
      [36, 52, 55, 59, 64, [72, 76, 0, 79, 0, 76]],
      [45, 52, 57, 60, 67, [81, 0, 79, 76, 72]],
      [38, 53, 57, 62, 65, [74, 0, 69, 72, 0, 65]],
      [43, 53, 59, 62, 67, [67, 0, 0, 71, 0, 74]],
    ],
  ],
  // Pegadas de açúcar. Short plucks in the gaps between footsteps.
  [
    1.32,
    8,
    [
      [38, 53, 57, 60, 64, [0, 69, 72, 0, 0, 65, 0, 64]],
      [45, 55, 58, 61, 64, [0, 0, 61, 0, 64, 0, 0, 67]],
      [38, 53, 57, 62, 65, [65, 0, 0, 69, 0, 72, 0, 0]],
      [43, 53, 58, 62, 69, [0, 70, 0, 0, 69, 0, 0, 65]],
      [40, 55, 59, 62, 65, [64, 0, 0, 67, 0, 71, 72, 0]],
      [45, 55, 58, 61, 64, [0, 0, 73, 0, 76, 0, 0, 70]],
      [38, 53, 57, 62, 65, [69, 0, 65, 0, 0, 64, 0, 0]],
      [37, 52, 55, 58, 64, [61, 0, 0, 0, 0, 0, 0, 64]],
    ],
  ],
  // Confete nos trilhos. Bright syncopated brass and an answering whistle.
  [
    1.08,
    8,
    [
      [43, 55, 59, 62, 69, [71, 0, 74, 0, 0, 76, 0, 74]],
      [42, 54, 57, 60, 64, [0, 0, 69, 0, 72, 0, 0, 69]],
      [40, 55, 59, 62, 67, [67, 0, 71, 74, 0, 0, 79]],
      [45, 55, 57, 61, 64, [0, 0, 76, 0, 73, 0, 0, 69]],
      [38, 54, 57, 62, 66, [74, 0, 0, 69, 0, 66, 0, 0]],
      [43, 53, 59, 62, 67, [0, 67, 0, 71, 74, 0, 0, 77]],
      [36, 52, 55, 60, 64, [76, 0, 0, 72, 0, 67, 0, 0]],
      [38, 54, 57, 60, 64, [69, 0, 0, 0, 0, 66, 0, 69]],
    ],
  ],
];
export function chapterBar(chapter, bar) {
  const [seconds, meter, tune] = chapters[chapter],
    index = bar % tune.length,
    reply = (bar >> 3) % 2;
  const [root, ...voice] = tune[index],
    melody = voice.pop();
  const samples = Math.round(hz * seconds),
    step = samples / (hz * meter);
  const { add, finish } = studio(seconds + 0.65);
  const beat = (i) => step * (i + (chapter && i % 2 ? 0.1 : 0));
  const intro = !chapter,
    party = chapter === 2;
  const pick = (at, gain) =>
    voice.forEach((n, i) => add("nylon", n, beat(at) + i * 0.009, step * 1.63, gain, -0.35));
  add("bass", root, 0, step * (intro ? 2.6 : 1.75), 0.108, 0.04);
  add("bass", root + (index % 3 ? 7 : 12), beat(meter / 2), step * 1.42, 0.078, 0.07);
  if (intro) {
    voice.forEach((n, i) => add("nylon", n, beat([0, 1, 3, 4][i]), step * 2.47, 0.057, -0.26));
    if (reply) pick(2, 0.019);
    add("brush", 0, beat(3), 0.14, 0.029, 0.45);
  } else {
    for (const b of party ? [0, 3, 6] : [2, 5]) pick(b, party ? 0.031 : 0.022);
    for (const b of [0, 4]) {
      add("shoe", 0, beat(b), 0.18, party ? 0.108 : 0.057);
      add("rail", b ? 83 : 78, beat(b + 1), 0.072, party ? 0.035 : 0.022, 0.24);
    }
    if (party) for (const b of [1, 2, 3, 5, 6, 7]) add("brush", 0, beat(b), 0.07, b % 2 ? 0.02 : 0.033, 0.47);
  }
  const instrument = (reply ? ["reed", "nylon", "whistle"] : ["bell", "reed", "horn"])[chapter];
  melody.forEach((note, i) => {
    if (!note) return;
    const next = melody.findIndex((v, j) => v && j > i);
    const len = Math.min(intro ? 2.45 : 1.69, (next < 0 ? meter : next) - i - 0.06);
    add(instrument, note, beat(i), step * len, intro ? 0.091 : party ? 0.089 : 0.065, 0.1);
  });
  if (reply || index % 2) {
    for (const i of [meter - 2, meter - 1])
      if (!melody[i]) add("bell", voice[i % 4] + 12, beat(i), 0.255, 0.039, 0.36);
  }
  return { samples, channels: finish() };
}

export const tokenSeconds = 0.525;
export function nightToken(token) {
  if (typeof token !== "string" || !/^[ABC]{1,2}$/.test(token)) throw Error("Invalid note");
  const { add, finish } = studio(tokenSeconds);
  const pair = token.length === 2;
  // Damp the first strike of a repeated pitch. Otherwise the two B notes
  // interfere destructively on a phone speaker, masking the second hit.
  [...token].forEach((n, i) => {
    const length = !pair ? 0.448 : !i && token[0] === token[1] ? 0.15 : 0.326;
    add("bell", scale[n], i * 0.157, length, pair ? 0.219 : 0.262, pair ? (i ? 0.28 : -0.28) : 0);
  });
  return finish(false);
}

export function nightCue(name, id = 0) {
  const length = {
    tap: 0.125,
    select: 0.41,
    switch: 0.24,
    stamp: 0.42,
    voice: 0.49,
    clue: 0.71,
    error: 0.72,
    win: 1.21,
    final: 2.94,
    depart: 1.35,
  }[name];
  if (!Number.isFinite(length)) return;
  const { add, finish } = studio(length);
  if (name === "voice") {
    // Each actor has a tiny wordless chirp, including on devices with no
    // installed narrator. It never plays over evidence on a punched tape.
    const [part, root, pace] = [
      ["whistle", 72, 0.094],
      ["reed", 64, 0.073],
      ["nylon", 80, 0.067],
      ["horn", 55, 0.125],
      ["reed", 61, 0.114],
      ["bell", 77, 0.119],
    ][id] || ["whistle", 72, 0.094];
    add(part, root, 0, pace, 0.148, -0.12);
    add(part, root + 4, pace * 1.13, pace * 0.72, 0.139);
    add(part, root + 2, pace * 1.99, pace * 1.4, 0.124, 0.1);
  } else if (name === "tap" || name === "switch" || name === "stamp") {
    const stamp = name === "stamp";
    const press = stamp ? id & 3 : 0;
    add("rail", stamp ? 59 : 80, 0, 0.06, stamp ? 0.24 : 0.14, -0.17 + press * 0.073);
    add("brush", 0, 0, 0.08, 0.06);
    if (stamp) add("shoe", 0, 0, 0.31 - press * 0.018, 0.32 + press * 0.015);
    if (name !== "tap")
      add("rail", stamp ? 73 : 75, 0.069 + press * 0.008, 0.06, 0.099, 0.16 - press * 0.073);
  } else if (name === "select") {
    const key = [69, 72, 76, 67, 71, 62, 64, 79, 81][id % 9] ?? 69;
    add("nylon", key, 0, 0.32, 0.18);
    add("bell", key + 12, 0.046, 0.25, 0.056, 0.14);
  } else if (name === "clue") {
    [64, 69, 71, 76].forEach((n, i) => add("bell", n, 0.084 * i, 0.392, 0.145, i * 0.12 - 0.2));
  } else if (name === "error") {
    [62, 61, 57].forEach((n, i) =>
      add("horn", n, [0, 0.099, 0.237][i], i === 2 ? 0.317 : 0.095, 0.123, 0.13),
    );
    add("shoe", 0, 0.245, 0.28, 0.135);
  } else if (name === "depart") {
    for (const t of [0.013, 0.32]) {
      [64, 69, 72].forEach((n, k) =>
        add("whistle", n, t, t < 0.2 ? 0.21 : 0.68, [0.056, 0.067, 0.036][k], 0.26 - k * 0.22),
      );
    }
    add("hiss", 0, 0.06, 1.12, 0.143, -0.18);
  } else {
    const finale = name === "final";
    const harmony = finale ? [...theme, 72, 76, 79, 76, 81] : [...theme, 76, 81];
    harmony.forEach((n, i) => {
      const t = (
        finale ? [0, 0.2, 0.36, 0.52, 0.76, 0.99, 1.35, 1.51, 1.72] : [0, 0.116, 0.221, 0.356, 0.536, 0.664]
      )[i];
      const end = i === harmony.length - 1;
      add("bell", n, t, end ? 0.66 : 0.247, 0.131, 0.07);
      if (finale || end) add("horn", n - 12, t, end ? 0.65 : 0.161, 0.085, -0.21);
      if (end) {
        [45, 60, 64, 69, 78].forEach((v, k) => add("nylon", v, t + k * 0.009, 0.76, 0.062, 0.21));
        add("shoe", 0, t, 0.34, 0.16);
        add("hiss", 0, t, 0.6, 0.13, -0.11);
      }
    });
  }
  return finish();
}

// Schedule notes in a single PCM buffer. Timers only move the view.
// A silent or unavailable sound device still gets every visual beat.
export function nightAudio() {
  const doc = globalThis.document;
  let context,
    music,
    fx,
    station = 0,
    chapter = null,
    tension = 0,
    wanted = false,
    disposed = false;
  let cursor = 0,
    bar = 0,
    timer,
    showing,
    attempt = 0;
  const active = new Set();
  const effects = new Map();
  const enabled = () => wanted && !disposed && !!context && context.state !== "closed";
  const audible = () => enabled() && !doc?.hidden;

  function bus() {
    const output = context.createGain();
    output.connect(context.destination);
    return output;
  }
  function level(gain, value, duration = 0.026) {
    if (!gain || context.state === "closed") return;
    const now = context.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.linearRampToValueAtTime(value, now + duration);
  }
  function cancel(node) {
    if (!node || !active.delete(node)) return;
    level(node.gain, 0, 0.013);
    node.sound.stop(context.currentTime + 0.016);
  }
  function buffer(channels) {
    const result = context.createBuffer(2, channels[0].length, hz);
    channels.forEach((ch, i) => result.copyToChannel(ch, i));
    return result;
  }
  // Synthesis of a celebration can take a full frame on a phone. Hold
  // only short, immutable effects. The score and clue playback stay live.
  function effect(name, id) {
    const key = ["stamp", "voice", "select"].includes(name) ? name + "." + id : name;
    let clip = effects.get(key);
    if (clip) effects.delete(key);
    else {
      const channels = nightCue(name, id);
      if (!channels) return;
      clip = buffer(channels);
      if (effects.size >= 8) effects.delete(effects.keys().next().value);
    }
    effects.set(key, clip);
    return clip;
  }
  function sound(data, group, at) {
    const dest = group === "music" ? music : group === "fx" ? fx : context.destination;
    const gain = context.createGain(),
      source = context.createBufferSource();
    source.buffer = data;
    source.connect(gain).connect(dest);
    const node = { sound: source, gain, group };
    source.onended = () => active.delete(node);
    active.add(node);
    source.start(at);
    return node;
  }
  function schedule() {
    clearTimeout(timer);
    if (showing || !audible() || context.state !== "running") return;
    if (cursor - context.currentTime < 0.45) {
      const clip = chapter === null ? nightBar(station, tension, bar++) : chapterBar(chapter, bar++);
      cursor = Math.max(cursor, context.currentTime + 0.023);
      sound(buffer(clip.channels), "music", cursor);
      cursor += clip.samples / hz;
    }
    timer = setTimeout(schedule, Math.max(55, (cursor - context.currentTime - 0.38) * 1000));
  }
  function enable() {
    if (disposed) return false;
    try {
      if (!context || context.state === "closed") {
        const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext;
        if (!Audio) return false;
        context = new Audio();
        music = bus();
        fx = bus();
        context.onstatechange = () => {
          if (audible()) schedule();
        };
      }
      wanted = true;
      const request = ++attempt;
      context.resume()?.catch(() => {
        if (request === attempt && context.state !== "running") {
          wanted = false;
          release();
        }
      });
      level(music, showing ? 0 : 0.68);
      level(fx, showing ? 0 : 0.91);
      schedule();
      return true;
    } catch {
      disable();
      return false;
    }
  }
  function release() {
    clearTimeout(timer);
    for (const node of active) cancel(node);
    cursor = 0;
  }
  function complete(reading, notify, replacing = false) {
    if (!reading || showing !== reading) return;
    showing = null;
    clearTimeout(reading.timer);
    cancel(reading.node);
    if (!replacing && audible()) {
      level(music, 0.68, 0.11);
      level(fx, 0.91);
      // Resume on the next bar, without spending CPU on muted bars.
      timer = setTimeout(schedule, 0);
    }
    if (notify) reading.done();
  }
  function stop() {
    complete(showing, false);
  }
  function disable() {
    wanted = false;
    stop();
    release();
    context?.suspend()?.catch(() => {});
  }
  function play(tokens, onBeat = () => {}, done = () => {}) {
    if (disposed) return;
    const list = Array.from(tokens);
    complete(showing, false, list.length > 0);
    if (!list.length) {
      done();
      return;
    }
    const reading = (showing = { done, i: 0 });
    let start = 0;
    // A just-created WebKit / Firefox context can still be suspended in
    // the enabling gesture. Queue evidence before resume() settles.
    if (audible()) {
      const n = Math.round(tokenSeconds * hz);
      const track = [new Float32Array(n * list.length), new Float32Array(n * list.length)];
      list.forEach((token, i) => nightToken(token).forEach((channel, k) => track[k].set(channel, i * n)));
      clearTimeout(timer);
      for (const node of active) if (node.group === "fx") cancel(node);
      level(music, 0);
      level(fx, 0);
      // A cold device can pre-fill a small output queue and then pause.
      // Reserve that queue before the first beat, keeping warm starts fast.
      const now = context.currentTime;
      start = now + (context.state !== "running" || now < 0.15 ? 0.118 : 0.043);
      reading.node = sound(buffer(track), "lead", start);
    }
    let origin = performance.now(),
      changed = origin,
      previous = -1;
    function tick() {
      if (reading !== showing) return;
      const now = performance.now();
      if (start) {
        const clock = context.currentTime - start;
        if (clock !== previous) {
          changed = now;
          previous = clock;
        }
        // Opening a new device can stall the clock for a second. Wait for
        // the first frame. If it never arrives, switch once to visual time.
        if (!audible() || now - changed > (clock < 0.1 ? 2450 : 800)) {
          cancel(reading.node);
          origin = now - 1000 * Math.max(0, clock);
          start = 0;
        }
      }
      const t = start ? previous : (now - origin) / 1000;
      while (reading.i < list.length && reading.i * tokenSeconds <= t + 0.004) {
        onBeat(reading.i++);
        if (reading !== showing) return;
      }
      if (t >= list.length * tokenSeconds) {
        complete(reading, true);
        return;
      }
      reading.timer = setTimeout(tick, Math.max(6, Math.min(90, (reading.i * tokenSeconds - t) * 1000)));
    }
    tick();
  }
  function visibility() {
    if (doc.hidden) {
      attempt++;
      release();
      context?.suspend()?.catch(() => {});
      complete(showing, true);
    } else if (enabled()) enable();
  }
  doc?.addEventListener("visibilitychange", visibility);
  return {
    enable,
    disable,
    get enabled() {
      return enabled();
    },
    chapter(id) {
      if (chapter === id) return;
      chapter = id;
      bar = 0;
      for (const node of active) if (node.group === "music") cancel(node);
      cursor = 0;
      schedule();
    },
    score(n, level = 0) {
      const next = Math.max(0, Math.min(14, n | 0));
      tension = Math.max(0, Math.min(2, level | 0));
      if (next === station) return;
      station = next;
      bar = 0;
      for (const node of active) if (node.group === "music") cancel(node);
      cursor = 0;
      schedule();
    },
    duck(quiet) {
      if (audible() && !showing) level(music, quiet ? 0.09 : 0.68, 0.085);
    },
    cue(name, id = 0) {
      if (showing || !audible()) return;
      const clip = effect(name, id);
      if (!clip) return;
      for (const node of active) if (node.group === "fx") cancel(node);
      const now = context.currentTime;
      if (["error", "win", "final", "depart"].includes(name)) {
        level(music, 0.103);
        const end = now + clip.length / hz;
        music.gain.setValueAtTime(0.103, end - 0.19);
        music.gain.linearRampToValueAtTime(0.68, end + 0.05);
      }
      sound(clip, "fx", now + 0.002);
    },
    play,
    stop,
    destroy() {
      if (disposed) return;
      disposed = true;
      effects.clear();
      disable();
      doc?.removeEventListener("visibilitychange", visibility);
      if (context) {
        context.onstatechange = null;
        context.close()?.catch(() => {});
      }
    },
  };
}
