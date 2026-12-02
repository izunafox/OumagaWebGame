/**
 * Google シートから書き出した CSV を、data.js の誘魅とセリフに反映する。
 *
 *   node scripts/sheet-to-data.js --export   # 今の data.js から sheet-data/*.csv を作る
 *   node scripts/sheet-to-data.js --check    # CSV と data.js のゲームデータが同じか確かめる
 *   node scripts/sheet-to-data.js            # CSV で data.js の誘魅・セリフを上書きする
 *
 * 客室・来訪者・エンディング定義など、シートに無い部分は残す。
 */
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const DATA_PATH = path.join(ROOT, "data.js");
const PASSWORD_PATH = path.join(ROOT, "password.js");
const CARDS_PATH = path.join(ROOT, "sheet-data", "cards.csv");
const LINES_PATH = path.join(ROOT, "sheet-data", "lines.csv");

const CARD_HEADERS = [
  "キャラID",
  "名前",
  "title",
  "fullName",
  "backgroundKanji",
  "話術",
  "神楽",
  "座興",
  "traitName",
  "traitDesc",
  "passiveType",
  "passiveValue",
  "cooldownTurns",
  "isSpecialSSR",
  "deploySpiritCost",
  "入手方法",
  "gachaWeight",
  "imagePath",
  "accentColor",
  "状態",
  "メモ",
  "易しい話術",
  "易しい神楽",
  "易しい座興",
  "易しいtraitDesc",
  "易しいpassiveType",
  "fatigueTurns",
  "fatiguePenalty"
];

const LINE_HEADERS = [
  "キャラID",
  "キャラ名",
  "sourceKey",
  "場面",
  "対象客",
  "話者",
  "番号",
  "セリフ本文",
  "仮フラグ",
  "メモ"
];

const INCLUDED_STATES = new Set(["", "実装済み", "追加予定"]);
const SKIPPED_STATES = new Set(["制作中", "保留"]);
const KNOWN_PASSIVES = new Set([
  "deploy_cost_spirit",
  "room_affinity",
  "bonus_reputation_on_success",
  "bonus_spirit_on_success",
  "veteran_maid",
  "exact_clear_spirit",
  "reduce_penalty_on_fail",
  "reduce_reputation_penalty",
  "room_bonus_override",
  "all_rounder_maid",
  "dance_party_echo",
  "banquet_gamble",
  "composite_specialist"
]);

const MANAGED_CAST_KEYS = new Set([
  "id",
  "name",
  "title",
  "fullName",
  "kanjiWatermark",
  "imagePath",
  "accentColor",
  "isSpecialSSR",
  "deploySpiritCost",
  "stats",
  "easyStats",
  "passiveType",
  "easyPassiveType",
  "passiveValue",
  "traitName",
  "traitDesc",
  "easyTraitDesc",
  "cooldownTurns",
  "pool",
  "gachaWeight",
  "quote",
  "endingQuotes",
  "fatigueTurns",
  "fatiguePenalty"
]);
const MAX_CASTS = 15;

function loadGame(filePath) {
  const source = fs.readFileSync(filePath || DATA_PATH, "utf8");
  const window = {};
  const runner = new Function("window", `${source}\nreturn window.GAME_DATA;`);
  return runner(window);
}

function parseCsv(text) {
  const input = String(text).replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (quoted) {
      if (ch === '"') {
        if (input[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          quoted = false;
        }
      } else {
        field += ch;
      }
      continue;
    }
    if (ch === '"') {
      quoted = true;
      continue;
    }
    if (ch === ",") {
      row.push(field);
      field = "";
      continue;
    }
    if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
      continue;
    }
    field += ch;
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((cells) => cells.some((cell) => String(cell).trim() !== ""));
}

function csvEscape(value) {
  const text = value == null ? "" : String(value);
  if (/[",\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

function writeCsv(filePath, headers, records) {
  const lines = [headers.join(",")];
  records.forEach((record) => {
    lines.push(headers.map((header) => csvEscape(record[header])).join(","));
  });
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, `${lines.join("\n")}\n`, "utf8");
}

function recordsFromCsv(filePath, expectedHeaders) {
  const rows = parseCsv(fs.readFileSync(filePath, "utf8"));
  if (rows.length === 0) throw new Error(`${path.basename(filePath)} が空です。`);
  const headers = rows[0].map((cell) => cell.trim());
  expectedHeaders.forEach((header) => {
    if (!headers.includes(header)) {
      throw new Error(`${path.basename(filePath)} に列「${header}」がありません。`);
    }
  });
  return rows.slice(1).map((cells, index) => {
    const record = { __row: index + 2 };
    headers.forEach((header, cellIndex) => {
      record[header] = cells[cellIndex] == null ? "" : cells[cellIndex];
    });
    return record;
  });
}

function requireText(record, header, errors) {
  const value = String(record[header] || "").trim();
  if (!value) errors.push(`${record.__row}行目: 「${header}」が空です（${record["キャラID"] || "IDなし"}）。`);
  return value;
}

function requireNumber(record, header, errors) {
  const raw = String(record[header] == null ? "" : record[header]).trim();
  if (raw === "") {
    errors.push(`${record.__row}行目: 「${header}」が空です（${record["キャラID"] || "IDなし"}）。`);
    return 0;
  }
  const value = Number(raw);
  if (!Number.isFinite(value)) {
    errors.push(`${record.__row}行目: 「${header}」は数値にしてください（${raw}）。`);
    return 0;
  }
  return value;
}

function isBlankCell(raw) {
  const text = String(raw == null ? "" : raw).trim();
  return text === "" || text === "（標準と同じ）";
}

function optionalNumber(raw) {
  if (isBlankCell(raw)) return null;
  const value = Number(String(raw).trim());
  return Number.isFinite(value) ? value : NaN;
}

function extraCastFields(cast) {
  const extra = {};
  Object.keys(cast || {}).sort().forEach((key) => {
    if (MANAGED_CAST_KEYS.has(key)) return;
    if (cast[key] === undefined) return;
    extra[key] = cast[key];
  });
  return extra;
}

function truthy(raw) {
  const text = String(raw || "").trim().toLowerCase();
  return text === "1" || text === "true" || text === "yes" || text === "はい";
}

function sceneForKey(sourceKey) {
  if (sourceKey === "quote") return "口上";
  if (sourceKey === "endingQuotes.true") return "エンディング（極上）";
  if (sourceKey === "endingQuotes.normal") return "エンディング（良き夜）";
  if (sourceKey === "endingQuotes.bad") return "エンディング（悪い結末）";
  if (sourceKey.endsWith("defaultCastLine")) return "おもてなし（決まり台詞）";
  return "おもてなし";
}

function speakerForKey(sourceKey) {
  if (sourceKey.endsWith(".visitorLine")) return "客人";
  if (sourceKey.endsWith(".narration")) return "語り";
  return "誘魅";
}

function numberForKey(sourceKey) {
  if (sourceKey.endsWith(".castLine")) return "1";
  if (sourceKey.endsWith(".visitorLine")) return "2";
  if (sourceKey.endsWith(".narration")) return "3";
  return "";
}

function provisionalFlag(text) {
  return String(text).includes("（仮）") ? "1" : "0";
}

function exportSheets(game) {
  const cards = game.casts.map((cast) => ({
    キャラID: cast.id,
    名前: cast.name,
    title: cast.title,
    fullName: cast.fullName,
    backgroundKanji: cast.kanjiWatermark || "",
    話術: cast.stats.talk,
    神楽: cast.stats.dance,
    座興: cast.stats.party,
    traitName: cast.traitName,
    traitDesc: cast.traitDesc,
    passiveType: cast.passiveType || "",
    passiveValue: cast.passiveValue == null ? "" : cast.passiveValue,
    cooldownTurns: cast.cooldownTurns == null ? 0 : cast.cooldownTurns,
    isSpecialSSR: cast.isSpecialSSR ? "1" : "",
    deploySpiritCost: cast.deploySpiritCost ? cast.deploySpiritCost : "",
    入手方法: cast.pool === "gacha" ? "招き（ガチャ）" : "初期所持",
    gachaWeight: cast.pool === "gacha" ? (cast.gachaWeight == null ? 1 : cast.gachaWeight) : "",
    imagePath: cast.imagePath || "",
    accentColor: cast.accentColor || "",
    状態: "実装済み",
    メモ: "",
    易しい話術: cast.easyStats ? cast.easyStats.talk : "",
    易しい神楽: cast.easyStats ? cast.easyStats.dance : "",
    易しい座興: cast.easyStats ? cast.easyStats.party : "",
    易しいtraitDesc: cast.easyTraitDesc || "",
    易しいpassiveType: cast.easyPassiveType || "",
    fatigueTurns: cast.fatigueTurns == null ? "" : cast.fatigueTurns,
    fatiguePenalty: cast.fatiguePenalty == null ? "" : cast.fatiguePenalty
  }));
  const lines = [];
  game.casts.forEach((cast) => {
    const pushLine = (sourceKey, body, visitorId) => {
      if (body == null || body === "") return;
      lines.push({
        キャラID: cast.id,
        キャラ名: cast.name,
        sourceKey,
        場面: sceneForKey(sourceKey),
        対象客: visitorId || "",
        話者: speakerForKey(sourceKey),
        番号: numberForKey(sourceKey),
        セリフ本文: body,
        仮フラグ: provisionalFlag(body),
        メモ: ""
      });
    };
    pushLine("quote", cast.quote, "");
    ["true", "normal", "bad"].forEach((ending) => {
      pushLine(`endingQuotes.${ending}`, cast.endingQuotes && cast.endingQuotes[ending], "");
    });
    const dialogue = game.hospitalityDialogues && game.hospitalityDialogues[cast.id];
    if (!dialogue) return;
    pushLine("hospitalityDialogues.defaultCastLine", dialogue.defaultCastLine, "");
    const visitors = dialogue.byVisitor || {};
    Object.keys(visitors).forEach((visitorId) => {
      const scene = visitors[visitorId] || {};
      ["castLine", "visitorLine", "narration"].forEach((part) => {
        pushLine(`hospitalityDialogues.byVisitor.${visitorId}.${part}`, scene[part], visitorId);
      });
    });
  });
  writeCsv(CARDS_PATH, CARD_HEADERS, cards);
  writeCsv(LINES_PATH, LINE_HEADERS, lines);
  console.log(`wrote ${path.relative(ROOT, CARDS_PATH)} (${cards.length} rows)`);
  console.log(`wrote ${path.relative(ROOT, LINES_PATH)} (${lines.length} rows)`);
}

function readPasswordCastIds() {
  const source = fs.readFileSync(PASSWORD_PATH, "utf8");
  const match = source.match(/const CAST_IDS = \[([\s\S]*?)\];/);
  if (!match) throw new Error("password.js の CAST_IDS が見つかりません。");
  return [...match[1].matchAll(/"([^"]+)"/g)].map((found) => found[1]);
}

function writePasswordCastIds(ids) {
  const source = fs.readFileSync(PASSWORD_PATH, "utf8");
  const body = ids.map((id) => `    "${id}"`).join(",\n");
  const next = source.replace(/const CAST_IDS = \[[\s\S]*?\];/, `const CAST_IDS = [\n${body}\n  ];`);
  fs.writeFileSync(PASSWORD_PATH, next, "utf8");
}

function parseSourceKey(sourceKey) {
  const key = String(sourceKey || "").trim();
  if (key === "quote") return { kind: "quote" };
  if (key === "defaultCastLine" || key === "hospitalityDialogues.defaultCastLine") {
    return { kind: "defaultCastLine" };
  }
  const ending = key.match(/^endingQuotes\.(true|normal|bad)$/);
  if (ending) return { kind: "ending", ending: ending[1] };
  const visitor = key.match(/^(?:hospitalityDialogues\.)?byVisitor\.([A-Za-z0-9_]+)\.(castLine|visitorLine|narration)$/);
  if (visitor) return { kind: "visitor", visitorId: visitor[1], part: visitor[2] };
  return null;
}

function buildFromSheets(game) {
  const errors = [];
  const warnings = [];
  const notes = [];
  const cardRows = recordsFromCsv(CARDS_PATH, CARD_HEADERS);
  const lineRows = recordsFromCsv(LINES_PATH, LINE_HEADERS);
  const seen = new Set();
  const included = [];
  const skippedIds = new Set();

  cardRows.forEach((row) => {
    const state = String(row["状態"] || "").trim();
    const id = String(row["キャラID"] || "").trim();
    if (SKIPPED_STATES.has(state)) {
      if (id) skippedIds.add(id);
      notes.push(`${row.__row}行目: ${id || "（IDなし）"} は状態「${state}」のため取り込みません。`);
      return;
    }
    if (!INCLUDED_STATES.has(state)) {
      errors.push(`${row.__row}行目: 状態「${state}」は使えません。実装済み / 追加予定 / 制作中 / 保留 のいずれかにしてください。`);
      return;
    }
    if (!id) {
      errors.push(`${row.__row}行目: 「キャラID」が空です。`);
      return;
    }
    if (seen.has(id)) {
      errors.push(`${row.__row}行目: キャラID「${id}」が重複しています。`);
      return;
    }
    seen.add(id);
    const name = requireText(row, "名前", errors);
    const title = requireText(row, "title", errors);
    const fullName = requireText(row, "fullName", errors);
    const traitName = requireText(row, "traitName", errors);
    const traitDesc = requireText(row, "traitDesc", errors);
    const passiveType = requireText(row, "passiveType", errors);
    const talk = requireNumber(row, "話術", errors);
    const dance = requireNumber(row, "神楽", errors);
    const party = requireNumber(row, "座興", errors);
    const accentColor = requireText(row, "accentColor", errors);
    const obtain = String(row["入手方法"] || "").trim() || "初期所持";
    if (obtain !== "初期所持" && obtain !== "招き（ガチャ）") {
      errors.push(`${row.__row}行目: 入手方法「${obtain}」は「初期所持」か「招き（ガチャ）」にしてください。`);
    }
    const passiveValue = optionalNumber(row.passiveValue);
    if (Number.isNaN(passiveValue)) errors.push(`${row.__row}行目: passiveValue は数値にしてください。`);
    const cooldown = optionalNumber(row.cooldownTurns);
    if (Number.isNaN(cooldown)) errors.push(`${row.__row}行目: cooldownTurns は数値にしてください。`);
    const deployCost = optionalNumber(row.deploySpiritCost);
    if (Number.isNaN(deployCost)) errors.push(`${row.__row}行目: deploySpiritCost は数値にしてください。`);
    const gachaWeight = optionalNumber(row.gachaWeight);
    if (Number.isNaN(gachaWeight)) errors.push(`${row.__row}行目: gachaWeight は数値にしてください。`);
    if (passiveType && !KNOWN_PASSIVES.has(passiveType)) {
      warnings.push(`${row.__row}行目: passiveType「${passiveType}」はゲーム側の判定にまだありません。効果を出すには app.js の対応が必要です。`);
    }
    const easyTalkBlank = isBlankCell(row["易しい話術"]);
    const easyDanceBlank = isBlankCell(row["易しい神楽"]);
    const easyPartyBlank = isBlankCell(row["易しい座興"]);
    let easyStats = null;
    if (!(easyTalkBlank && easyDanceBlank && easyPartyBlank)) {
      if (easyTalkBlank || easyDanceBlank || easyPartyBlank) {
        errors.push(`${row.__row}行目: 易しい話術・易しい神楽・易しい座興は、3つとも書くか、3つとも空欄にしてください。`);
      } else {
        const easyTalk = optionalNumber(row["易しい話術"]);
        const easyDance = optionalNumber(row["易しい神楽"]);
        const easyParty = optionalNumber(row["易しい座興"]);
        if ([easyTalk, easyDance, easyParty].some((value) => Number.isNaN(value) || value == null)) {
          errors.push(`${row.__row}行目: 易しい話術・易しい神楽・易しい座興は数値にしてください。`);
        } else {
          easyStats = { talk: easyTalk, dance: easyDance, party: easyParty };
        }
      }
    }
    const easyTraitDesc = isBlankCell(row["易しいtraitDesc"]) ? "" : String(row["易しいtraitDesc"]).trim();
    const easyPassiveType = isBlankCell(row["易しいpassiveType"]) ? "" : String(row["易しいpassiveType"]).trim();
    if (easyPassiveType && !KNOWN_PASSIVES.has(easyPassiveType)) {
      warnings.push(`${row.__row}行目: 易しいpassiveType「${easyPassiveType}」はゲーム側の判定にまだありません。効果を出すには app.js の対応が必要です。`);
    }
    const fatigueTurns = optionalNumber(row.fatigueTurns);
    const fatiguePenalty = optionalNumber(row.fatiguePenalty);
    if (Number.isNaN(fatigueTurns)) errors.push(`${row.__row}行目: fatigueTurns は数値にしてください。`);
    if (Number.isNaN(fatiguePenalty)) errors.push(`${row.__row}行目: fatiguePenalty は数値にしてください。`);
    const previous = (game && game.casts ? game.casts : []).find((cast) => cast.id === id) || {};
    const cast = extraCastFields(previous);
    Object.assign(cast, {
      id,
      name,
      title,
      fullName,
      kanjiWatermark: String(row.backgroundKanji || "").trim() || (name ? name.slice(0, 1) : ""),
      imagePath: row.imagePath == null ? "" : String(row.imagePath),
      accentColor,
      stats: { talk, dance, party },
      passiveType,
      traitName,
      traitDesc,
      cooldownTurns: cooldown == null ? 0 : cooldown,
      quote: "",
      endingQuotes: {}
    });
    if (easyStats) cast.easyStats = easyStats;
    if (easyTraitDesc) cast.easyTraitDesc = easyTraitDesc;
    if (easyPassiveType) cast.easyPassiveType = easyPassiveType;
    if (fatigueTurns != null) cast.fatigueTurns = fatigueTurns;
    if (fatiguePenalty != null) cast.fatiguePenalty = fatiguePenalty;
    if (truthy(row.isSpecialSSR)) cast.isSpecialSSR = true;
    if (deployCost) cast.deploySpiritCost = deployCost;
    if (passiveValue != null) cast.passiveValue = passiveValue;
    if (obtain === "招き（ガチャ）") {
      cast.pool = "gacha";
      cast.gachaWeight = gachaWeight == null ? 1 : gachaWeight;
    }
    included.push(cast);
  });

  const byId = new Map(included.map((cast) => [cast.id, cast]));
  const dialogues = {};
  const usedLine = new Set();
  lineRows.forEach((row) => {
    const id = String(row["キャラID"] || "").trim();
    if (!id) {
      errors.push(`セリフ ${row.__row}行目: 「キャラID」が空です。`);
      return;
    }
    if (skippedIds.has(id)) return;
    const cast = byId.get(id);
    if (!cast) {
      errors.push(`セリフ ${row.__row}行目: 未知のキャラID「${id}」です。カード一覧に実装済みか追加予定で載せてください。`);
      return;
    }
    const sourceKey = String(row.sourceKey || "").trim();
    const parsed = parseSourceKey(sourceKey);
    if (!parsed) {
      errors.push(`セリフ ${row.__row}行目: sourceKey「${sourceKey}」の形が分かりません。`);
      return;
    }
    const unique = `${id}\n${sourceKey}`;
    if (usedLine.has(unique)) {
      errors.push(`セリフ ${row.__row}行目: ${id} の sourceKey「${sourceKey}」が重複しています。`);
      return;
    }
    usedLine.add(unique);
    const body = row["セリフ本文"] == null ? "" : String(row["セリフ本文"]);
    if (parsed.kind === "quote") cast.quote = body;
    else if (parsed.kind === "ending") cast.endingQuotes[parsed.ending] = body;
    else if (parsed.kind === "defaultCastLine") {
      if (!dialogues[id]) dialogues[id] = { defaultCastLine: "", byVisitor: {} };
      dialogues[id].defaultCastLine = body;
    } else {
      if (game && game.visitors && !game.visitors.some((visitor) => visitor.id === parsed.visitorId)) {
        errors.push(`セリフ ${row.__row}行目: 未知の客人ID「${parsed.visitorId}」です。`);
        return;
      }
      if (!dialogues[id]) dialogues[id] = { defaultCastLine: "", byVisitor: {} };
      if (!dialogues[id].byVisitor[parsed.visitorId]) dialogues[id].byVisitor[parsed.visitorId] = {};
      dialogues[id].byVisitor[parsed.visitorId][parsed.part] = body;
    }
  });

  included.forEach((cast) => {
    if (!cast.quote) errors.push(`${cast.id}: 口上（quote）がありません。`);
  });

  const passwordIds = readPasswordCastIds();
  const nextIds = passwordIds.slice();
  included.forEach((cast) => {
    if (nextIds.includes(cast.id)) return;
    if (nextIds.length >= MAX_CASTS) {
      errors.push(
        `新しいキャラID「${cast.id}」をパスワードに追加できません。山札の番号は4ビットで、15は空枠に使っているため、登録できるのは${MAX_CASTS}名までです。bit 数を広げる変更が必要です。`
      );
      return;
    }
    nextIds.push(cast.id);
    notes.push(`パスワードの CAST_IDS の末尾に「${cast.id}」を追加します。`);
  });
  passwordIds.forEach((id) => {
    if (!included.some((cast) => cast.id === id)) {
      warnings.push(`password.js の「${id}」は今回のシートにありません。並びを崩さないため、パスワード側のIDは残します。`);
    }
  });

  if (errors.length) {
    const error = new Error(errors.join("\n"));
    error.errors = errors;
    error.warnings = warnings;
    throw error;
  }
  return { casts: included, dialogues, passwordIds: nextIds, warnings, notes };
}

function canonCast(cast) {
  const out = {
    id: cast.id,
    name: cast.name,
    title: cast.title,
    fullName: cast.fullName,
    kanjiWatermark: cast.kanjiWatermark || "",
    imagePath: cast.imagePath || "",
    accentColor: cast.accentColor || "",
    stats: {
      talk: cast.stats.talk,
      dance: cast.stats.dance,
      party: cast.stats.party
    },
    passiveType: cast.passiveType || "",
    traitName: cast.traitName || "",
    traitDesc: cast.traitDesc || "",
    cooldownTurns: cast.cooldownTurns || 0,
    quote: cast.quote || "",
    endingQuotes: {
      true: (cast.endingQuotes && cast.endingQuotes.true) || "",
      normal: (cast.endingQuotes && cast.endingQuotes.normal) || "",
      bad: (cast.endingQuotes && cast.endingQuotes.bad) || ""
    }
  };
  if (cast.easyStats) {
    out.easyStats = {
      talk: cast.easyStats.talk,
      dance: cast.easyStats.dance,
      party: cast.easyStats.party
    };
  }
  if (cast.easyPassiveType) out.easyPassiveType = cast.easyPassiveType;
  if (cast.easyTraitDesc) out.easyTraitDesc = cast.easyTraitDesc;
  if (cast.fatigueTurns != null && cast.fatigueTurns !== "") out.fatigueTurns = cast.fatigueTurns;
  if (cast.fatiguePenalty != null && cast.fatiguePenalty !== "") out.fatiguePenalty = cast.fatiguePenalty;
  Object.assign(out, extraCastFields(cast));
  if (cast.isSpecialSSR) out.isSpecialSSR = true;
  if (cast.deploySpiritCost) out.deploySpiritCost = cast.deploySpiritCost;
  if (cast.passiveValue != null && cast.passiveValue !== "") out.passiveValue = cast.passiveValue;
  if (cast.pool === "gacha") {
    out.pool = "gacha";
    out.gachaWeight = cast.gachaWeight == null ? 1 : cast.gachaWeight;
  }
  return out;
}

function canonDialogues(casts, dialogues) {
  const out = {};
  casts.forEach((cast) => {
    const source = dialogues[cast.id];
    if (!source) return;
    const entry = {};
    if (source.defaultCastLine) entry.defaultCastLine = source.defaultCastLine;
    const visitors = source.byVisitor || {};
    const ids = Object.keys(visitors);
    if (ids.length) {
      entry.byVisitor = {};
      ids.forEach((id) => {
        const scene = visitors[id] || {};
        const next = {};
        ["castLine", "visitorLine", "narration"].forEach((part) => {
          if (scene[part]) next[part] = scene[part];
        });
        if (Object.keys(next).length) entry.byVisitor[id] = next;
      });
    }
    if (Object.keys(entry).length) out[cast.id] = entry;
  });
  return out;
}

function sameGame(left, right) {
  return JSON.stringify(left) === JSON.stringify(right);
}

function jsString(value) {
  return JSON.stringify(value);
}

function emitCast(cast) {
  const lines = ["    {"];
  const push = (key, value) => {
    lines.push(`      ${key}: ${value},`);
  };
  push("id", jsString(cast.id));
  push("name", jsString(cast.name));
  push("title", jsString(cast.title));
  push("fullName", jsString(cast.fullName));
  push("kanjiWatermark", jsString(cast.kanjiWatermark || ""));
  push("imagePath", jsString(cast.imagePath || ""));
  push("accentColor", jsString(cast.accentColor || ""));
  if (cast.isSpecialSSR) push("isSpecialSSR", "true");
  if (cast.deploySpiritCost) push("deploySpiritCost", String(cast.deploySpiritCost));
  lines.push("      stats: {");
  lines.push(`        talk: ${cast.stats.talk},`);
  lines.push(`        dance: ${cast.stats.dance},`);
  lines.push(`        party: ${cast.stats.party}`);
  lines.push("      },");
  if (cast.easyStats) {
    lines.push("      easyStats: {");
    lines.push(`        talk: ${cast.easyStats.talk},`);
    lines.push(`        dance: ${cast.easyStats.dance},`);
    lines.push(`        party: ${cast.easyStats.party}`);
    lines.push("      },");
  }
  if (cast.fatigueTurns != null && cast.fatigueTurns !== "") push("fatigueTurns", String(cast.fatigueTurns));
  if (cast.fatiguePenalty != null && cast.fatiguePenalty !== "") push("fatiguePenalty", String(cast.fatiguePenalty));
  push("passiveType", jsString(cast.passiveType || ""));
  if (cast.easyPassiveType) push("easyPassiveType", jsString(cast.easyPassiveType));
  if (cast.passiveValue != null && cast.passiveValue !== "") push("passiveValue", String(cast.passiveValue));
  push("traitName", jsString(cast.traitName || ""));
  push("traitDesc", jsString(cast.traitDesc || ""));
  if (cast.easyTraitDesc) push("easyTraitDesc", jsString(cast.easyTraitDesc));
  push("cooldownTurns", String(cast.cooldownTurns || 0));
  if (cast.pool === "gacha") {
    push("pool", jsString("gacha"));
    push("gachaWeight", String(cast.gachaWeight == null ? 1 : cast.gachaWeight));
  }
  Object.keys(extraCastFields(cast)).forEach((key) => {
    push(key, JSON.stringify(cast[key]));
  });
  push("quote", jsString(cast.quote || ""));
  lines.push("      endingQuotes: {");
  lines.push(`        true: ${jsString((cast.endingQuotes && cast.endingQuotes.true) || "")},`);
  lines.push(`        normal: ${jsString((cast.endingQuotes && cast.endingQuotes.normal) || "")},`);
  lines.push(`        bad: ${jsString((cast.endingQuotes && cast.endingQuotes.bad) || "")}`);
  lines.push("      }");
  lines.push("    }");
  return lines.join("\n");
}

function emitDialogues(casts, dialogues) {
  const lines = ["hospitalityDialogues: {"];
  casts.forEach((cast) => {
    const source = dialogues[cast.id];
    if (!source) return;
    lines.push(`    ${cast.id}: {`);
    if (source.defaultCastLine) {
      lines.push(`      defaultCastLine: ${jsString(source.defaultCastLine)},`);
    }
    const visitors = source.byVisitor || {};
    const ids = Object.keys(visitors);
    if (ids.length) {
      lines.push("      byVisitor: {");
      ids.forEach((visitorId) => {
        const scene = visitors[visitorId] || {};
        lines.push(`        ${visitorId}: {`);
        ["castLine", "visitorLine", "narration"].forEach((part) => {
          if (!scene[part]) return;
          lines.push(`          ${part}: ${jsString(scene[part])},`);
        });
        lines.push("        },");
      });
      lines.push("      }");
    }
    lines.push("    },");
  });
  lines.push("  },");
  return lines.join("\n");
}

function replaceBlock(source, key, openChar, closeChar, replacement) {
  const token = `${key}:`;
  const start = source.indexOf(token);
  if (start < 0) throw new Error(`data.js に ${key} がありません。`);
  const open = source.indexOf(openChar, start);
  let depth = 0;
  let quote = "";
  let escaped = false;
  for (let i = open; i < source.length; i += 1) {
    const ch = source[i];
    if (quote) {
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === "\\") {
        escaped = true;
        continue;
      }
      if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      quote = ch;
      continue;
    }
    if (ch === openChar) depth += 1;
    else if (ch === closeChar) {
      depth -= 1;
      if (depth === 0) {
        const end = i + 1;
        const after = source[end] === "," ? end + 1 : end;
        return `${source.slice(0, start)}${replacement}${source.slice(after)}`;
      }
    }
  }
  throw new Error(`data.js の ${key} の終わりが見つかりません。`);
}

function renderDataJs(source, built) {
  const casts = `casts: [\n${built.casts.map((cast) => emitCast(cast)).join(",\n")}\n  ],`;
  let next = replaceBlock(source, "casts", "[", "]", casts);
  next = replaceBlock(next, "hospitalityDialogues", "{", "}", emitDialogues(built.casts, built.dialogues).trimEnd());
  return next;
}

function snapshot(game) {
  return {
    casts: game.casts.map(canonCast),
    dialogues: canonDialogues(game.casts, game.hospitalityDialogues || {})
  };
}

function snapshotBuilt(built) {
  return {
    casts: built.casts.map(canonCast),
    dialogues: canonDialogues(built.casts, built.dialogues)
  };
}

function report(built) {
  built.notes.forEach((note) => console.log(`note: ${note}`));
  built.warnings.forEach((warning) => console.warn(`warn: ${warning}`));
}

function main() {
  const check = process.argv.includes("--check");
  const exportOnly = process.argv.includes("--export");
  const game = loadGame();
  if (exportOnly) {
    exportSheets(game);
    return;
  }
  let built;
  try {
    built = buildFromSheets(game);
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
  report(built);
  const before = snapshot(game);
  const after = snapshotBuilt(built);
  if (check) {
    if (!sameGame(before, after)) {
      console.error("CSV から作った誘魅・セリフが、今の data.js と一致しません。");
      process.exit(1);
    }
    console.log("round-trip ok");
    return;
  }
  const rendered = renderDataJs(fs.readFileSync(DATA_PATH, "utf8"), built);
  const reloaded = loadGameFromSource(rendered);
  if (!sameGame(before, snapshot(reloaded)) && !sameGame(snapshot(reloaded), after)) {
    console.error("書き出した data.js を読み戻せませんでした。");
    process.exit(1);
  }
  fs.writeFileSync(DATA_PATH, rendered, "utf8");
  if (built.passwordIds.join("\n") !== readPasswordCastIds().join("\n")) {
    writePasswordCastIds(built.passwordIds);
    console.log("password.js の CAST_IDS を更新しました。");
  }
  console.log("data.js の誘魅とセリフを更新しました。");
}

function loadGameFromSource(source) {
  const window = {};
  const runner = new Function("window", `${source}\nreturn window.GAME_DATA;`);
  return runner(window);
}

if (require.main === module) main();

module.exports = {
  CARD_HEADERS,
  LINE_HEADERS,
  loadGame,
  buildFromSheets,
  snapshot,
  snapshotBuilt,
  sameGame,
  renderDataJs,
  loadGameFromSource,
  exportSheets
};
