// Art direction catalog. Each entry has permanent, language-neutral ID.
// The same painter serves portraits on the ticket, in the workshop and in play.
export const slots = ["coat", "hat", "eyes", "neck", "voice"];
export const tones = [
  ["#26d1bc", "#006765", "#ffda87"],
  ["#ff8c9a", "#9a164c", "#fff2b3"],
  ["#b199ff", "#482c8f", "#ffcc73"],
  ["#ffd36b", "#ab4d17", "#fff3c3"],
  ["#a4ddff", "#325396", "#ffdfaa"],
  ["#b1e673", "#1f6141", "#f3fca8"],
  ["#ff8051", "#a02027", "#fff0c3"],
  ["#fdc5fb", "#8b437f", "#83f9f5"],
  ["#e7efe5", "#606c88", "#ffce62"],
  ["#83f5ff", "#0a427e", "#fff4f1"],
  ["#7784a7", "#161937", "#fce1a3"],
  ["#f2ca7b", "#5b2c26", "#5ff2d9"],
];
const labels = {
  coat: [
    "Original|Original",
    "Casaca de esmeralda|Emerald tails",
    "Correio da cereja|Cherry express",
    "Céu de veludo|Velvet sky",
    "Jaqueta do sol|Sun jacket",
    "Garoa de cetim|Satin drizzle",
    "Poncho do bosque|Forest poncho",
    "Chama da caldeira|Furnace flame",
    "Nuvem de algodão|Candy cloud",
    "Lua de prata|Silver moon",
    "Onda de maré|Tidal wave",
    "Agente secreto|Undercover",
    "Regente de ouro|Gold conductor",
  ],
  hat: [
    "Original|Original",
    "Boina do vagão|Train beret",
    "Cereja do bolo|Cherry on top",
    "Cartola astral|Stargazer",
    "Coroa de papel|Paper crown",
    "Capitão da linha|Captain",
    "Broto viajante|Travelling sprout",
    "Boné do foguista|Stoker’s cap",
    "Laço de baile|Ballroom bow",
    "Capuz polar|Polar hood",
    "Asas de gelo|Ice wings",
    "Céu à meia-noite|Midnight sky",
    "Farol de bronze|Brass lamp",
  ],
  eyes: [
    "Originais|Original",
    "Argolas de jade|Jade rings",
    "Corações|Hearts",
    "Estrela pop|Pop star",
    "Monóculo solar|Sun monocle",
    "Aviador|Pilot",
    "Gatinho|Cat eye",
    "Chama dupla|Double flame",
    "Borboleta|Butterfly",
    "Leitor de nuvens|Cloud reader",
    "Visor de gelo|Ice visor",
    "Cinema mudo|Silent film",
    "Inspetor|Inspector",
  ],
  neck: [
    "Original|Original",
    "Lenço da sorte|Lucky scarf",
    "Gravata doce|Candy bow tie",
    "Medalha lunar|Moon medal",
    "Laço do maestro|Maestro’s bow",
    "Gola de marinheiro|Sailor collar",
    "Folha de chá|Tea leaf",
    "Bandana|Bandanna",
    "Pérolas de amora|Berry pearls",
    "Fita de prata|Silver ribbon",
    "Cachecol de gelo|Ice scarf",
    "Gravata de gala|Black tie",
    "Relógio de bolso|Pocket watch",
  ],
  voice: [
    "Biti|Biti",
    "Radinho|Pocket radio",
    "Pipoca|Popcorn",
    "Coruja da noite|Night owl",
    "Chefe da estação|Stationmaster",
    "Fantasma|Ghost",
  ],
};
export const months = [
  "Férias na praia|Beach holidays",
  "Baile de máscaras|Masquerade",
  "Pomar de outono|Autumn orchard",
  "Chuva de bilhetes|Ticket showers",
  "Jardim das cartas|Letter garden",
  "São João na linha|Bonfire train",
  "Inverno na serra|Frosty hills",
  "Vento de pipas|Kite race",
  "Primavera de bolso|Pocket spring",
  "Baile dos fantasmas|Ghost ball",
  "Festival das luzes|Festival of lights",
  "Natal às avessas|Backwards Christmas",
];
export const flares = [
  "Maquinista celeste|Star driver",
  "Capitã do confete|Confetti captain",
  "Cacau crocante|Cocoa crunch",
  "Chapéu de chuva|Rainy day",
  "Pétalas|Petals",
  "Fogueira|Bonfire",
  "Expedição polar|Ice trek",
  "Brisa|Breeze",
  "Jardineiro lunar|Moon gardener",
  "Morceguinho|Bat wings",
  "Luar de papel|Paper moon",
  "Gorro de nata|Cream puff",
];
export const textOf = (label, tr) => tr(...label.split("|"));
export const gear = {};
for (const slot of slots) {
  labels[slot].forEach((label, i) => {
    const id = slot + i;
    gear[id] = {
      id,
      slot,
      label,
      i,
      tone: (i + 11) % 12,
      cost: i === 0 ? 0 : 14 + Math.floor((i - 1) / 3) * 6 + (slot === "voice" ? 5 : 0),
    };
  });
}
for (let i = 0; i < 12; i++) {
  gear["season" + i] = {
    id: "season" + i,
    slot: "coat",
    i: i + 13,
    tone: [9, 2, 3, 4, 7, 6, 8, 0, 5, 10, 11, 1][i],
    label: months[i],
    gift: true,
  };
  gear["flash" + i] = {
    id: "flash" + i,
    slot: "hat",
    i: i + 13,
    tone: [4, 7, 11, 0, 1, 3, 8, 9, 5, 2, 10, 6][i],
    label: flares[i],
    gift: true,
  };
}
// Permanent rewards earned from the club ladder and the birthday encore.
export const trophies = [
  { id: "club2", slot: "neck", i: 13, tone: 2, label: "Selo de viagem|Travel seal", level: 2 },
  { id: "club4", slot: "hat", i: 25, tone: 0, label: "Aviador da noite|Night aviator", level: 4 },
  { id: "club7", slot: "coat", i: 25, tone: 6, label: "Capa de detetive|Detective cape", level: 7 },
  { id: "club10", slot: "neck", i: 14, tone: 9, label: "Constelação|Constellation", level: 10 },
  { id: "club13", slot: "hat", i: 26, tone: 1, label: "Vagão real|Royal carriage", level: 13 },
  { id: "club16", slot: "coat", i: 26, tone: 8, label: "Cometa de prata|Silver comet", level: 16 },
  {
    id: "maestro",
    slot: "hat",
    i: 27,
    tone: 2,
    label: "Cartola de aniversário|Birthday top hat",
    concert: true,
  },
  { id: "royal", slot: "hat", i: 28, tone: 3, label: "Coroa do expresso|Express crown", vip: true },
];
for (const t of trophies) gear[t.id] = { ...t, gift: true };
export const closet = Object.values(gear);
export const free = closet.filter((x) => x.cost === 0).map((x) => x.id);
export const validItem = (id) => typeof id === "string" && Object.hasOwn(gear, id);
export function wearing(profile, avatar = profile.avatar) {
  return Object.fromEntries(
    slots.map((slot) => {
      const pick = profile.looks[avatar]?.[slot];
      const item =
        validItem(pick) && gear[pick].slot === slot && profile.owned.includes(pick) ? pick : slot + 0;
      return [slot, gear[item]];
    }),
  );
}
export const nicknames = [
  "Pé de Vento|Tailwind",
  "Faísca|Spark",
  "Algodão|Cotton",
  "Chapéu|Top Hat",
  "Pistache|Pistachio",
  "Farol|Beacon",
  "Pimenta|Pepper",
  "Canela|Cinnamon",
  "Estalo|Snap",
  "Pudim|Pudding",
  "Aurora|Aurora",
  "Biscoito|Biscuit",
  "Rastro|Footprint",
  "Ás|Ace",
  "Neblina|Fog",
  "Trovão|Thunder",
  "Pipoca|Popcorn",
  "Cereja|Cherry",
  "Rabisco|Scribble",
  "Suspiro|Whisper",
  "Canção|Song",
  "Pirata|Pirate",
  "Brisa|Breeze",
  "Cometa|Comet",
];
export const nick = (n, tr) => textOf(nicknames[n] ?? nicknames[0], tr);

// Only four item numbers travel with a ticket. Voices and other profile data stay local.
const bySlot = slots.slice(0, 4).map((slot) => closet.filter((g) => g.slot === slot));
export function outfitCode(p) {
  const look = wearing(p);
  return slots
    .slice(0, 4)
    .map((s) => look[s].i.toString(36))
    .join("");
}
export function validLook(code) {
  return (
    typeof code === "string" &&
    /^[a-z0-9]{4}$/.test(code) &&
    bySlot.every((items, i) => items.some((x) => x.i === parseInt(code[i], 36)))
  );
}
export function decodeLook(code) {
  if (!validLook(code)) return;
  return Object.fromEntries(
    bySlot.map((items, i) => [slots[i], items.find((x) => x.i === parseInt(code[i], 36))]),
  );
}
