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
  ];
  const STARTER_IDS = CAST_IDS.slice(0, 10);
  const LEGACY_CAST_IDS = CAST_IDS.slice(0, 13);
  // 形式1は13名、山札番号4ビット（15が空枠）、30文字。既存のパスワード用に残す。
  const LEGACY_VERSION = 1;
  const LEGACY_INDEX_BITS = 4;
  const LEGACY_EMPTY_INDEX = 15;
  const LEGACY_PAYLOAD_BITS = 142;
  const LEGACY_TOTAL_BITS = 150;
  // 形式2は64枠まで。山札番号は7ビット（127が空枠）。未使用の枠は0。足すときは末尾だけ。
  const FORMAT_VERSION = 2;
  const COUNT_BITS = 6;
  const INDEX_BITS = 7;
  const EMPTY_INDEX = 127;
  const CAST_SLOT_COUNT = 64;
  const DECK_SIZE = 10;
  const PAYLOAD_PAD = 17;
  const PAYLOAD_BITS = 4 + CAST_SLOT_COUNT * COUNT_BITS + DECK_SIZE * INDEX_BITS + 8 + 8 + 1 + PAYLOAD_PAD;
  const TOTAL_BITS = PAYLOAD_BITS + 8;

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
    for (let slot = 0; slot < CAST_SLOT_COUNT; slot += 1) {
      const id = CAST_IDS[slot];
      pushBits(bits, id ? clampInt(owned[id], 0, 63) : 0, COUNT_BITS);
    }
    for (let i = 0; i < DECK_SIZE; i += 1) {
      const index = CAST_IDS.indexOf(deck[i]);
      pushBits(bits, index >= 0 && index < EMPTY_INDEX ? index : EMPTY_INDEX, INDEX_BITS);
    }
    pushBits(bits, clampInt(source.gachaPulls, 0, 255), 8);
    pushBits(bits, clampInt(source.clearCount, 0, 255), 8);
    pushBits(bits, source.tutorialSeen ? 1 : 0, 1);
    pushBits(bits, 0, PAYLOAD_PAD);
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

  function decodeBits(raw) {
    const bits = [];
    for (let i = 0; i < raw.length; i += 1) {
      const index = ALPHABET.indexOf(raw[i]);
      if (index < 0) return null;
      pushBits(bits, index, 5);
    }
    return bits;
  }

  function finishDecode(payload, payloadBits, castIds, indexBits, emptyIndex) {
    const checksum = readBits(payload, payloadBits, 8);
    if (crc8(bitsToBytes(payload.slice(0, payloadBits))) !== checksum) return null;
    let offset = 0;
    const version = readBits(payload, offset, 4);
    offset += 4;
    const owned = {};
    castIds.forEach((id) => {
      const count = readBits(payload, offset, COUNT_BITS);
      offset += COUNT_BITS;
      if (count > 0) owned[id] = count;
    });
    const deck = [];
    for (let i = 0; i < DECK_SIZE; i += 1) {
      const index = readBits(payload, offset, indexBits);
      offset += indexBits;
      deck.push(index === emptyIndex ? null : (castIds[index] || null));
    }
    const gachaPulls = readBits(payload, offset, 8);
    offset += 8;
    const clearCount = readBits(payload, offset, 8);
    offset += 8;
    const tutorialSeen = readBits(payload, offset, 1) === 1;
    return { version, owned, deck, gachaPulls, clearCount, tutorialSeen };
  }

  function decodeSavePassword(text) {
    const raw = canonicalPassword(text);
    const bits = decodeBits(raw);
    if (!bits) return null;
    if (raw.length === LEGACY_TOTAL_BITS / 5) {
      const decoded = finishDecode(bits, LEGACY_PAYLOAD_BITS, LEGACY_CAST_IDS, LEGACY_INDEX_BITS, LEGACY_EMPTY_INDEX);
      if (!decoded || decoded.version !== LEGACY_VERSION) return null;
      return decoded;
    }
    if (raw.length !== TOTAL_BITS / 5) return null;
    const wideIds = [];
    for (let slot = 0; slot < CAST_SLOT_COUNT; slot += 1) {
      wideIds.push(CAST_IDS[slot] || null);
    }
    const decoded = finishDecode(bits, PAYLOAD_BITS, wideIds, INDEX_BITS, EMPTY_INDEX);
    if (!decoded || decoded.version !== FORMAT_VERSION) return null;
    const owned = {};
    Object.keys(decoded.owned).forEach((id) => {
      if (id && id !== "null" && CAST_IDS.includes(id)) owned[id] = decoded.owned[id];
    });
    return {
      owned,
      deck: decoded.deck,
      gachaPulls: decoded.gachaPulls,
      clearCount: decoded.clearCount,
      tutorialSeen: decoded.tutorialSeen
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
