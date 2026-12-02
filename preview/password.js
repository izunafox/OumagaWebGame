/**
 * 帳場録のパスワード（短い控え）。
 * 改ざん防止はしない。文字の打ち間違いはチェックサムで弾く。
 * ブラウザでは window.OUMAGA_PASSWORD、Node では module.exports。
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.OUMAGA_PASSWORD = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  // 0/O、1/I/L を除いた 32 文字。5 ビットずつ。末尾の * は 32 番目。
  const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ*";
  const CAST_IDS = [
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
    "cast_shion"
  ];
  const STARTER_IDS = CAST_IDS.slice(0, 10);
  const FORMAT_VERSION = 1;
  const COUNT_BITS = 6;
  const INDEX_BITS = 4;
  const DECK_SIZE = 10;
  const PAYLOAD_BITS = 142;
  const TOTAL_BITS = 150;

  function clampInt(value, min, max) {
    const n = Math.floor(Number(value));
    if (!Number.isFinite(n)) return min;
    return Math.max(min, Math.min(max, n));
  }

  function pushBits(out, value, width) {
    for (let i = width - 1; i >= 0; i -= 1) {
      out.push((value >>> i) & 1);
    }
  }

  function readBits(bits, offset, width) {
    let value = 0;
    for (let i = 0; i < width; i += 1) {
      value = (value << 1) | (bits[offset + i] ? 1 : 0);
    }
    return value;
  }

  function bitsToBytes(bits) {
    const bytes = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byte = 0;
      for (let j = 0; j < 8; j += 1) {
        byte = (byte << 1) | (i + j < bits.length && bits[i + j] ? 1 : 0);
      }
      bytes.push(byte);
    }
    return bytes;
  }

  function crc8(bytes) {
    let crc = 0;
    for (let i = 0; i < bytes.length; i += 1) {
      crc ^= bytes[i];
      for (let bit = 0; bit < 8; bit += 1) {
        if (crc & 0x80) crc = ((crc << 1) ^ 0x07) & 0xff;
        else crc = (crc << 1) & 0xff;
      }
    }
    return crc;
  }

  function groupPassword(raw) {
    const parts = [];
    for (let i = 0; i < raw.length; i += 5) {
      parts.push(raw.slice(i, i + 5));
    }
    return parts.join("-");
  }

  function canonicalPassword(text) {
    return String(text || "")
      .toUpperCase()
      .replace(/[\s\-‐‑–—−ー]/g, "");
  }

  function encodeSavePassword(save) {
    const source = save && typeof save === "object" ? save : {};
    const owned = source.owned && typeof source.owned === "object" ? source.owned : {};
    const deck = Array.isArray(source.deck) ? source.deck : [];
    const bits = [];
    pushBits(bits, FORMAT_VERSION, 4);
    CAST_IDS.forEach((id) => {
      pushBits(bits, clampInt(owned[id], 0, 63), COUNT_BITS);
    });
    for (let i = 0; i < DECK_SIZE; i += 1) {
      const index = CAST_IDS.indexOf(deck[i]);
      pushBits(bits, index >= 0 ? index : 15, INDEX_BITS);
    }
    pushBits(bits, clampInt(source.gachaPulls, 0, 255), 8);
    pushBits(bits, clampInt(source.clearCount, 0, 255), 8);
    pushBits(bits, source.tutorialSeen ? 1 : 0, 1);
    pushBits(bits, 0, 3);
    if (bits.length !== PAYLOAD_BITS) {
      throw new Error("password payload size");
    }
    const checksum = crc8(bitsToBytes(bits));
    pushBits(bits, checksum, 8);
    if (bits.length !== TOTAL_BITS) {
      throw new Error("password size");
    }
    let raw = "";
    for (let i = 0; i < bits.length; i += 5) {
      raw += ALPHABET[readBits(bits, i, 5)];
    }
    return groupPassword(raw);
  }

  function decodeSavePassword(text) {
    const raw = canonicalPassword(text);
    if (raw.length !== TOTAL_BITS / 5) return null;
    const bits = [];
    for (let i = 0; i < raw.length; i += 1) {
      const index = ALPHABET.indexOf(raw[i]);
      if (index < 0) return null;
      pushBits(bits, index, 5);
    }
    const payload = bits.slice(0, PAYLOAD_BITS);
    const checksum = readBits(bits, PAYLOAD_BITS, 8);
    if (crc8(bitsToBytes(payload)) !== checksum) return null;
    let offset = 0;
    const version = readBits(payload, offset, 4);
    offset += 4;
    if (version !== FORMAT_VERSION) return null;
    const owned = {};
    CAST_IDS.forEach((id) => {
      const count = readBits(payload, offset, COUNT_BITS);
      offset += COUNT_BITS;
      if (count > 0) owned[id] = count;
    });
    const deck = [];
    for (let i = 0; i < DECK_SIZE; i += 1) {
      const index = readBits(payload, offset, INDEX_BITS);
      offset += INDEX_BITS;
      deck.push(CAST_IDS[index] || null);
    }
    const gachaPulls = readBits(payload, offset, 8);
    offset += 8;
    const clearCount = readBits(payload, offset, 8);
    offset += 8;
    const tutorialSeen = readBits(payload, offset, 1) === 1;
    return {
      owned,
      deck,
      gachaPulls,
      clearCount,
      tutorialSeen
    };
  }

  function defaultPasswordSave() {
    const owned = {};
    const deck = [];
    STARTER_IDS.forEach((id) => {
      owned[id] = 1;
      deck.push(id);
    });
    return {
      owned,
      deck,
      gachaPulls: 0,
      clearCount: 0,
      tutorialSeen: false
    };
  }

  /**
   * チェックサムを通ったあとの中身を、山札の規則に合わせて整える。
   * ちょうど10名、同じ誘魅は1名、所持している者だけ。
   */
  function normalizePasswordSave(raw) {
    const source = raw && typeof raw === "object" ? raw : {};
    const owned = {};
    const given = source.owned && typeof source.owned === "object" ? source.owned : {};
    CAST_IDS.forEach((id) => {
      const count = clampInt(given[id], 0, 63);
      if (count > 0) owned[id] = count;
    });
    if (Object.keys(owned).length === 0) {
      const fresh = defaultPasswordSave();
      fresh.gachaPulls = clampInt(source.gachaPulls, 0, 255);
      fresh.clearCount = clampInt(source.clearCount, 0, 255);
      fresh.tutorialSeen = Boolean(source.tutorialSeen);
      return fresh;
    }
    STARTER_IDS.forEach((id) => {
      if (!owned[id]) owned[id] = 1;
    });
    const deck = [];
    const seen = new Set();
    const givenDeck = Array.isArray(source.deck) ? source.deck : [];
    givenDeck.forEach((id) => {
      if (deck.length >= DECK_SIZE || !CAST_IDS.includes(id) || seen.has(id) || !(owned[id] > 0)) return;
      seen.add(id);
      deck.push(id);
    });
    CAST_IDS.forEach((id) => {
      if (deck.length >= DECK_SIZE || seen.has(id) || !(owned[id] > 0)) return;
      seen.add(id);
      deck.push(id);
    });
    if (deck.length !== DECK_SIZE) return defaultPasswordSave();
    return {
      owned,
      deck,
      gachaPulls: clampInt(source.gachaPulls, 0, 255),
      clearCount: clampInt(source.clearCount, 0, 255),
      tutorialSeen: Boolean(source.tutorialSeen)
    };
  }

  return {
    ALPHABET,
    CAST_IDS,
    encodeSavePassword,
    decodeSavePassword,
    normalizePasswordSave,
    defaultPasswordSave,
    groupPassword,
    canonicalPassword
  };
});
