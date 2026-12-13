/**
 * パスワードの往復と、1文字の打ち間違いを確かめる。
 * node scripts/password-roundtrip.js
 */
"use strict";

const password = require("../password.js");

function assert(condition, message) {
  if (!condition) {
    console.error("FAIL", message);
    process.exit(1);
  }
}

function sameSave(a, b) {
  const ids = password.CAST_IDS;
  for (let i = 0; i < ids.length; i += 1) {
    const id = ids[i];
    if ((a.owned[id] || 0) !== (b.owned[id] || 0)) return false;
  }
  if (a.deck.length !== b.deck.length) return false;
  for (let i = 0; i < a.deck.length; i += 1) {
    if (a.deck[i] !== b.deck[i]) return false;
  }
  return a.gachaPulls === b.gachaPulls
    && a.clearCount === b.clearCount
    && Boolean(a.tutorialSeen) === Boolean(b.tutorialSeen);
}

const initial = password.defaultPasswordSave();
const initialCode = password.encodeSavePassword(initial);
const initialBack = password.decodeSavePassword(initialCode);
assert(initialBack && sameSave(initial, initialBack), "default round trip");

const variedOwned = Object.assign({}, initial.owned, {
  cast_gin: 2,
  cast_annon: 1,
  cast_shion: 4,
  cast_tokoyo: 3
});
const varied = {
  owned: variedOwned,
  deck: [
    "cast_gin",
    "cast_haruka",
    "cast_naraku",
    "cast_marin",
    "cast_gekkakou",
    "cast_tamamo",
    "cast_rucha",
    "cast_nyaru",
    "cast_shion",
    "cast_yohira"
  ],
  gachaPulls: 6,
  clearCount: 9,
  tutorialSeen: true
};
const variedCode = password.encodeSavePassword(varied);
const variedBack = password.decodeSavePassword(variedCode);
assert(variedBack && sameSave(varied, variedBack), "varied round trip");

const loose = `  ${variedCode.toLowerCase().replace(/-/g, " ")} `;
assert(sameSave(varied, password.decodeSavePassword(loose)), "spaces, hyphens, case");

const raw = password.canonicalPassword(initialCode);
let caught = false;
for (let i = 0; i < password.ALPHABET.length; i += 1) {
  const replacement = password.ALPHABET[i];
  if (replacement === raw[0]) continue;
  const broken = replacement + raw.slice(1);
  if (password.decodeSavePassword(broken) === null) {
    caught = true;
    break;
  }
}
assert(caught, "single character typo was accepted");

const dirty = password.decodeSavePassword(password.encodeSavePassword({
  owned: Object.assign({}, initial.owned, { cast_gin: 0 }),
  deck: [
    "cast_tokoyo",
    "cast_tokoyo",
    "cast_haruka",
    "cast_naraku",
    "cast_marin",
    "cast_gekkakou",
    "cast_tamamo",
    "cast_rucha",
    "cast_nyaru",
    "cast_gin"
  ],
  gachaPulls: 1,
  clearCount: 1,
  tutorialSeen: false
}));
const fixed = password.normalizePasswordSave(dirty);
assert(fixed.deck.length === 10, "sanitized deck length");
assert(new Set(fixed.deck).size === 10, "sanitized deck unique");
assert(!fixed.deck.includes("cast_gin"), "unowned card removed");
assert(fixed.gachaPulls === 1 && fixed.clearCount === 1, "progress kept");

const plainLength = password.canonicalPassword(initialCode).length;
const LEGACY_DEFAULT = "432JA-6432J-A6422-2236F-4RH4A-2228T";
const legacy = password.normalizePasswordSave(password.decodeSavePassword(LEGACY_DEFAULT));
assert(legacy && sameSave(initial, legacy), "legacy default password still decodes");
const legacyRaw = password.canonicalPassword(LEGACY_DEFAULT);
const legacyBroken = (legacyRaw[0] === "2" ? "3" : "2") + legacyRaw.slice(1);
assert(password.decodeSavePassword(legacyBroken) === null, "legacy typo rejected");

const withNew = {
  owned: Object.assign({}, initial.owned, { cast_lily: 2 }),
  deck: initial.deck.slice(0, 9).concat(["cast_lily"]),
  gachaPulls: 3,
  clearCount: 4,
  tutorialSeen: true
};
const newCode = password.encodeSavePassword(withNew);
assert(password.canonicalPassword(newCode).length === 100, "version 2 length");
assert(sameSave(withNew, password.decodeSavePassword(newCode)), "version 2 round trip");
assert((password.decodeSavePassword(LEGACY_DEFAULT).owned.cast_lily || 0) === 0, "new casts default to 0");

const fs = require("fs");
const path = require("path");
const gameSource = fs.readFileSync(path.join(__dirname, "..", "data.js"), "utf8");
const game = new Function("window", `${gameSource}\nreturn window.GAME_DATA;`)({});
const pool = game.casts
  .filter((cast) => cast.pool === "gacha" && cast.gachaEnabled !== false && cast.gachaWeight !== 0)
  .map((cast) => cast.id);
const expectedPool = [
  "cast_gin",
  "cast_annon",
  "cast_shion",
  "cast_lily",
  "cast_ikururu",
  "cast_karaage",
  "cast_misa",
  "cast_myao",
  "cast_moru",
  "cast_kineka",
  "cast_rinne"
];
assert(pool.join(",") === expectedPool.join(","), `gacha pool is ${pool.join(",")}`);
const stillHidden = [
  "cast_reiral",
  "cast_enne",
  "cast_jagariko",
  "cast_jun",
  "cast_hachimitsuum",
  "cast_main",
  "cast_makia",
  "cast_merufia",
  "cast_youmai",
  "cast_warin",
  "cast_saotomesupia",
  "cast_muzukashishugi",
  "cast_ouka"
];
stillHidden.forEach((id) => {
  const cast = game.casts.find((item) => item.id === id);
  assert(cast && cast.gachaEnabled === false && cast.gachaWeight === 0, `${id} should stay hidden`);
});
assert(password.CAST_IDS.join(",") === [
  "cast_tokoyo",
  "cast_haruka",
  "cast_naraku",
  "cast_marin",
  "cast_gekkakou",
  "cast_tamamo",
  "cast_rucha",
  "cast_nyaru",
  "cast_labo",
  "cast_yohira",
  "cast_gin",
  "cast_annon",
  "cast_shion",
  "cast_lily",
  "cast_reiral",
  "cast_ikururu",
  "cast_enne",
  "cast_karaage",
  "cast_jagariko",
  "cast_jun",
  "cast_hachimitsuum",
  "cast_main",
  "cast_makia",
  "cast_misa",
  "cast_myao",
  "cast_merufia",
  "cast_moru",
  "cast_youmai",
  "cast_warin",
  "cast_saotomesupia",
  "cast_muzukashishugi",
  "cast_kineka",
  "cast_rinne",
  "cast_ouka"
].join(","), "CAST_IDS order");

console.log("DEFAULT", initialCode);
console.log("LENGTH", plainLength);
console.log("ok");
