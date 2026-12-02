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
console.log("DEFAULT", initialCode);
console.log("LENGTH", plainLength);
console.log("ok");
