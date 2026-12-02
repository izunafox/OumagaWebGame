/**
 * 客人ごとに「誰が成功できるか」と、初期山札での試行を集計する。
 *
 *   node scripts/simulate.js
 *   node scripts/simulate.js --games 2000
 *   node scripts/simulate.js --compare
 *
 * 誘魅の数値は変えない。難易度は data.js の difficulties を読む。
 * --compare は要求オフセットと失敗緩和の組み合わせを、同じ手順で比べる。
 */
"use strict";

const fs = require("fs");
const path = require("path");

const DATA_PATH = path.join(__dirname, "..", "data.js");
const gamesFlag = process.argv.indexOf("--games");
const GAMES = Number(
  (gamesFlag >= 0 ? process.argv[gamesFlag + 1] : "") ||
    (process.argv.find((arg) => arg.startsWith("--games=")) || "").split("=")[1] ||
    2000
);
const COMPARE = process.argv.includes("--compare");

function loadGame() {
  const source = fs.readFileSync(DATA_PATH, "utf8");
  const window = {};
  return new Function("window", `${source}\nreturn window.GAME_DATA;`)(window);
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rawRequirements(visitor) {
  if (Array.isArray(visitor.requirements) && visitor.requirements.length > 0) return visitor.requirements;
  return [{ stat: visitor.requiredStat, value: visitor.requiredValue }];
}

function adjustedRequirements(visitor, diff) {
  const offset = Number(diff.requirementOffset || 0);
  const minReq = Number(diff.requirementMin == null ? 1 : diff.requirementMin);
  return rawRequirements(visitor).map((req) => ({
    stat: req.stat,
    value: Math.max(minReq, (Number(req.value) || 0) + offset)
  }));
}

function guestPenalty(visitor, diff) {
  const penalty = visitor.penalty || {};
  const relief = Number(diff.penaltyRelief || 0);
  const soften = (value) => {
    const n = Number(value) || 0;
    if (n >= 0 || !relief) return n;
    return Math.min(0, n + relief);
  };
  return { reputation: soften(penalty.reputation), spirit: soften(penalty.spirit) };
}

function isHighSingle(visitor) {
  const reqs = rawRequirements(visitor);
  return reqs.length === 1 && (reqs[0].value || 0) >= 5;
}

function effectiveStats(cast, fatigueTurns) {
  const base = cast.stats || { talk: 0, dance: 0, party: 0 };
  if (!fatigueTurns) return { ...base };
  const pen = cast.fatiguePenalty || 2;
  return {
    talk: Math.max(1, (base.talk || 0) - pen),
    dance: Math.max(1, (base.dance || 0) - pen),
    party: Math.max(1, (base.party || 0) - pen)
  };
}

/**
 * app.js の evaluateAssignment と同じ成功判定と増減。
 * partner は別座敷のらぼ（話術+1）を表す。疲労は fatigueTurns > 0 のとき。
 */
function evaluate(DATA, diff, room, visitor, cast, options) {
  const opts = options || {};
  const reqs = adjustedRequirements(visitor, diff);
  const passiveType = cast ? cast.passiveType || "" : "";
  const stats = cast ? effectiveStats(cast, opts.fatigueTurns || 0) : null;
  const partnerType = opts.partner ? opts.partner.passiveType || "" : "";
  const laboAura = partnerType === "veteran_maid";
  const triggers = [];
  const checks = reqs.map((req) => {
    if (!cast) return { stat: req.stat, total: 0, req: req.value, passed: false };
    let roomBonus = 0;
    let affinity = 0;
    if (room.bonusStat === req.stat) {
      if (passiveType === "room_bonus_override") {
        roomBonus = cast.passiveValue || 3;
        triggers.push("room_bonus_override");
      } else {
        roomBonus = room.bonusValue || 1;
        if (passiveType === "room_affinity" && room.affinityCastId === cast.id) {
          affinity += room.affinityBonusValue || 1;
          triggers.push("room_affinity");
        }
      }
    } else if (passiveType === "all_rounder_maid") {
      affinity += cast.passiveValue || 1;
      triggers.push("all_rounder_maid");
    } else if (
      passiveType === "dance_party_echo" &&
      (room.bonusStat === "dance" || room.bonusStat === "party") &&
      req.stat === (room.bonusStat === "dance" ? "party" : "dance")
    ) {
      affinity += cast.passiveValue || 1;
      triggers.push("dance_party_echo");
    }
    if (passiveType === "composite_specialist" && reqs.length > 1) {
      affinity += cast.passiveValue || 1;
      triggers.push("composite_specialist");
    }
    if (req.stat === "talk" && laboAura) {
      affinity += 1;
      triggers.push("veteran_maid_aura");
    }
    const total = (stats[req.stat] || 0) + roomBonus + affinity;
    return { stat: req.stat, total, req: req.value, passed: total >= req.value };
  });
  const isSuccess = Boolean(cast) && checks.every((check) => check.passed);
  const penalty = guestPenalty(visitor, diff);
  let deltaRep = isSuccess ? (visitor.reward.reputation || 0) : penalty.reputation;
  let deltaSpi = isSuccess ? (visitor.reward.spirit || 0) : penalty.spirit;
  const repNow = opts.reputation == null ? 3 : opts.reputation;
  const spiNow = opts.spirit == null ? 4 : opts.spirit;
  if (cast && isSuccess) {
    if (passiveType === "bonus_reputation_on_success") {
      deltaRep += cast.passiveValue || 1;
      triggers.push("bonus_reputation_on_success");
    } else if (passiveType === "bonus_spirit_on_success") {
      deltaSpi += cast.passiveValue || 1;
      triggers.push("bonus_spirit_on_success");
    } else if (passiveType === "veteran_maid") {
      const add = cast.passiveValue || 1;
      if (repNow <= 3 || spiNow <= 3) {
        if (repNow <= spiNow && repNow <= 3) deltaRep += add;
        else if (spiNow <= 3) deltaSpi += add;
        triggers.push("veteran_maid_recover");
      }
    } else if (passiveType === "exact_clear_spirit") {
      if (checks.every((check) => check.total === check.req)) {
        deltaSpi += cast.passiveValue || 1;
        triggers.push("exact_clear_spirit");
      }
    } else if (passiveType === "banquet_gamble" && room.id === "room_banquet") {
      deltaRep += 1;
      triggers.push("banquet_gamble_success");
    }
  } else if (cast) {
    if (passiveType === "banquet_gamble" && room.id === "room_banquet") {
      deltaRep -= 1;
      triggers.push("banquet_gamble_fail");
    }
    if (passiveType === "reduce_penalty_on_fail") {
      const reduce = cast.passiveValue || 1;
      if (deltaRep < 0) deltaRep = Math.min(0, deltaRep + reduce);
      if (deltaSpi < 0) deltaSpi = Math.min(0, deltaSpi + reduce);
      triggers.push("reduce_penalty_on_fail");
    } else if (passiveType === "reduce_reputation_penalty" && deltaRep < 0) {
      deltaRep = Math.min(0, deltaRep + (cast.passiveValue || 1));
      triggers.push("reduce_reputation_penalty");
    }
  }
  return { isSuccess, deltaRep, deltaSpi, checks, triggers };
}

function canPay(cast, spirit) {
  const cost = cast.deploySpiritCost || 0;
  return spirit - cost >= 1;
}

function coverage(DATA, diff) {
  const rows = [];
  DATA.visitors.forEach((visitor) => {
    const alone = [];
    const combos = [];
    const anywhere = [];
    DATA.rooms.forEach((room) => {
      DATA.casts.forEach((cast) => {
        if (!canPay(cast, DATA.config.initialSpirit)) return;
        const fresh = evaluate(DATA, diff, room, visitor, cast, {});
        if (fresh.isSuccess) {
          alone.push({ room: room.name, cast: cast.name, id: cast.id });
        }
        DATA.casts.forEach((partner) => {
          if (partner.id === cast.id) return;
          if ((cast.deploySpiritCost || 0) + (partner.deploySpiritCost || 0) >= DATA.config.initialSpirit) return;
          const paired = evaluate(DATA, diff, room, visitor, cast, { partner });
          if (paired.isSuccess && !fresh.isSuccess) {
            combos.push({ room: room.name, cast: cast.name, partner: partner.name });
          }
        });
      });
    });
    const byCast = {};
    alone.forEach((hit) => {
      byCast[hit.cast] = byCast[hit.cast] || [];
      byCast[hit.cast].push(hit.room);
    });
    Object.keys(byCast).forEach((name) => {
      if (byCast[name].length === DATA.rooms.length) anywhere.push(name);
    });
    const routedRooms = isHighSingle(visitor)
      ? DATA.rooms.filter((room) => room.bonusStat === rawRequirements(visitor)[0].stat).map((room) => room.name)
      : DATA.rooms.map((room) => room.name);
    const routedSolvers = [...new Set(alone.filter((hit) => routedRooms.includes(hit.room)).map((hit) => hit.cast))];
    const routedCombos = combos.filter((hit) => routedRooms.includes(hit.room));
    rows.push({
      id: visitor.id,
      name: visitor.name,
      raw: rawRequirements(visitor).map((req) => `${req.stat}${req.value}`).join("+"),
      shown: adjustedRequirements(visitor, diff).map((req) => `${req.stat}${req.value}`).join("+"),
      routedSolvers,
      anywhere,
      combos: routedCombos,
      unbeatable: routedSolvers.length === 0 && routedCombos.length === 0
    });
  });
  return rows;
}

function shuffle(list, random) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function drawVisitors(DATA, night, random) {
  const candidates = DATA.visitors.filter((visitor) => {
    const reqs = rawRequirements(visitor);
    const maxReq = Math.max(...reqs.map((req) => req.value || 0));
    const composite = reqs.length > 1;
    const tier = visitor.tier || "early";
    if (night <= 2) return tier === "early" && maxReq <= 3 && !composite;
    if (night === 3) return maxReq <= 4;
    return true;
  });
  const selected = [];
  const matchHigh = Boolean(DATA.config.matchHighReqToRoom);
  for (let i = 0; i < DATA.rooms.length; i += 1) {
    const reserved = {};
    if (matchHigh) {
      selected.forEach((visitor) => {
        if (!isHighSingle(visitor)) return;
        const stat = rawRequirements(visitor)[0].stat;
        reserved[stat] = (reserved[stat] || 0) + 1;
      });
    }
    const weights = candidates.map((visitor) => {
      if (matchHigh && isHighSingle(visitor)) {
        const stat = rawRequirements(visitor)[0].stat;
        const capacity = DATA.rooms.filter((room) => room.bonusStat === stat).length;
        if ((reserved[stat] || 0) >= capacity) return 0;
      }
      const tier = visitor.tier || "early";
      if (night <= 2) return 1;
      if (night === 3) return tier === "early" ? 3.5 : tier === "mid" ? 4 : 2.5;
      if (night === 4) return tier === "early" ? 2.5 : tier === "mid" ? 4 : 4.5;
      return tier === "early" ? 1.5 : tier === "mid" ? 3.5 : 6;
    });
    const total = weights.reduce((sum, weight) => sum + weight, 0);
    if (total <= 0) break;
    let roll = random() * total;
    let picked = 0;
    for (let j = 0; j < candidates.length; j += 1) {
      roll -= weights[j];
      if (roll <= 0) {
        picked = j;
        break;
      }
    }
    if (weights[picked] <= 0) {
      for (let j = weights.length - 1; j >= 0; j -= 1) {
        if (weights[j] > 0) {
          picked = j;
          break;
        }
      }
    }
    selected.push(candidates[picked]);
    candidates.splice(picked, 1);
  }
  if (!matchHigh) return selected;
  const placed = selected.slice();
  const matching = (visitor) => {
    if (!isHighSingle(visitor)) return null;
    const stat = rawRequirements(visitor)[0].stat;
    return DATA.rooms.map((room, index) => (room.bonusStat === stat ? index : -1)).filter((index) => index >= 0 && index < placed.length);
  };
  for (let guard = 0; guard < 9; guard += 1) {
    const from = placed.findIndex((visitor, index) => {
      const options = matching(visitor);
      return options && !options.includes(index);
    });
    if (from < 0) break;
    const options = matching(placed[from]) || [];
    const target = options.find((index) => {
      const occupant = matching(placed[index]);
      return !occupant || !occupant.includes(index);
    });
    if (target == null) break;
    const displaced = placed[target];
    placed[target] = placed[from];
    placed[from] = displaced;
  }
  return placed;
}

function assignmentScore(plan) {
  return plan.successes * 1000 + plan.deltaRep * 10 + plan.deltaSpi * 10 - plan.usedFatigue * 40 - (plan.collapsed ? 500 : 0);
}

function resolvePlan(DATA, diff, visitors, picks, state) {
  let reputation = state.reputation;
  let spirit = state.spirit - picks.reduce((sum, cast) => sum + ((cast && cast.deploySpiritCost) || 0), 0);
  if (spirit < 1) return null;
  let successes = 0;
  let deltaRep = 0;
  let deltaSpi = 0;
  let collapsed = false;
  const triggers = [];
  const used = [];
  for (let i = 0; i < DATA.rooms.length; i += 1) {
    const cast = picks[i];
    const partner = picks.find((other, index) => other && index !== i && (other.passiveType === "veteran_maid"));
    const result = evaluate(DATA, diff, DATA.rooms[i], visitors[i], cast, {
      partner,
      fatigueTurns: cast ? state.fatigue[cast.id] || 0 : 0,
      reputation,
      spirit
    });
    if (cast) used.push(cast.id);
    triggers.push(...result.triggers);
    if (result.isSuccess) successes += 1;
    reputation = Math.max(0, Math.min(DATA.config.maxReputation, reputation + result.deltaRep));
    spirit = Math.max(0, Math.min(DATA.config.maxSpirit, spirit + result.deltaSpi));
    deltaRep += result.deltaRep;
    deltaSpi += result.deltaSpi;
    if (reputation <= 0 || spirit <= 0) {
      collapsed = true;
      break;
    }
  }
  return {
    successes,
    deltaRep,
    deltaSpi,
    collapsed,
    usedFatigue: picks.filter((cast) => cast && (cast.fatigueTurns || 0) > 0).length,
    triggers,
    used,
    picks
  };
}

function legalPicks(hand, spirit) {
  const options = [null, ...hand];
  const plans = [];
  options.forEach((a) => {
    options.forEach((b) => {
      if (b && a && b.id === a.id) return;
      options.forEach((c) => {
        if (c && ((a && c.id === a.id) || (b && c.id === b.id))) return;
        const picks = [a, b, c];
        const cost = picks.reduce((sum, cast) => sum + ((cast && cast.deploySpiritCost) || 0), 0);
        if (spirit - cost >= 1) plans.push(picks);
      });
    });
  });
  return plans;
}

function bestPlan(DATA, diff, visitors, hand, state) {
  let best = null;
  legalPicks(hand, state.spirit).forEach((picks) => {
    const plan = resolvePlan(DATA, diff, visitors, picks, state);
    if (!plan) return;
    if (!best || assignmentScore(plan) > assignmentScore(best)) best = plan;
  });
  return best;
}

function playGame(DATA, diff, deck, random, policy) {
  const state = {
    reputation: DATA.config.initialReputation,
    spirit: DATA.config.initialSpirit,
    fatigue: {},
    usage: {},
    triggers: {}
  };
  let successes = 0;
  let cleared = false;
  for (let night = 1; night <= DATA.config.maxNights; night += 1) {
    const visitors = drawVisitors(DATA, night, random);
    while (visitors.length < DATA.rooms.length) visitors.push(DATA.visitors[0]);
    const living = deck.filter((cast) => (state.fatigue && true));
    const available = living.filter((cast) => (cast.cooldownTurns || 0) <= 0 || true);
    const hand = shuffle(available, random).slice(0, DATA.config.handSize || 5);
    let plan;
    if (policy === "random") {
      const shuffled = shuffle(hand, random);
      const picks = DATA.rooms.map((_, index) => shuffled[index] || null);
      if (picks.some((cast) => cast && !canPay(cast, state.spirit))) {
        picks.forEach((cast, index) => {
          if (cast && !canPay(cast, state.spirit)) picks[index] = null;
        });
      }
      plan = resolvePlan(DATA, diff, visitors, picks, state) || { successes: 0, collapsed: true, triggers: [], used: [], picks };
      if (plan.successes < DATA.rooms.length && state.spirit >= 2 && random() < 0.5) {
        state.spirit -= 1;
        const other = shuffle(available.filter((cast) => !hand.includes(cast)), random).slice(0, 5);
        const redraw = shuffle(other.length ? other : hand, random);
        const retryPicks = DATA.rooms.map((_, index) => redraw[index] || null);
        const retry = resolvePlan(DATA, diff, visitors, retryPicks, state);
        if (retry) plan = retry;
      }
    } else {
      plan = bestPlan(DATA, diff, visitors, hand, state);
      const other = available.filter((cast) => !hand.includes(cast));
      const handClears = plan && plan.successes >= DATA.rooms.length && !plan.collapsed;
      if (!handClears && state.spirit >= 2 && other.length) {
        state.spirit -= 1;
        const swapped = bestPlan(DATA, diff, visitors, other.slice(0, DATA.config.handSize || 5), state);
        if (swapped) plan = swapped;
      }
    }
    if (!plan) break;
    successes += plan.successes;
    plan.used.forEach((id) => {
      state.usage[id] = (state.usage[id] || 0) + 1;
    });
    plan.triggers.forEach((name) => {
      state.triggers[name] = (state.triggers[name] || 0) + 1;
    });
    const before = { reputation: state.reputation, spirit: state.spirit };
    const resolved = resolvePlan(DATA, diff, visitors, plan.picks, state);
    if (resolved) {
      let reputation = before.reputation;
      let spirit = before.spirit - plan.picks.reduce((sum, cast) => sum + ((cast && cast.deploySpiritCost) || 0), 0);
      for (let i = 0; i < DATA.rooms.length; i += 1) {
        const cast = plan.picks[i];
        const partner = plan.picks.find((other, index) => other && index !== i && other.passiveType === "veteran_maid");
        const result = evaluate(DATA, diff, DATA.rooms[i], visitors[i], cast, {
          partner,
          fatigueTurns: cast ? state.fatigue[cast.id] || 0 : 0,
          reputation,
          spirit
        });
        reputation = Math.max(0, Math.min(DATA.config.maxReputation, reputation + result.deltaRep));
        spirit = Math.max(0, Math.min(DATA.config.maxSpirit, spirit + result.deltaSpi));
        if (reputation <= 0 || spirit <= 0) break;
      }
      state.reputation = reputation;
      state.spirit = spirit;
    }
    if (state.reputation <= 0 || state.spirit <= 0) break;
    if (night === DATA.config.maxNights) {
      cleared = true;
      break;
    }
    deck.forEach((cast) => {
      if (!diff.fatigueEnabled && diff.fatigueEnabled !== undefined && diff.fatigueEnabled === false) return;
      if (diff.fatigueEnabled === false) return;
      if ((cast.fatigueTurns || 0) <= 0) return;
      if (plan.used.includes(cast.id)) state.fatigue[cast.id] = cast.fatigueTurns;
      else if ((state.fatigue[cast.id] || 0) > 0) state.fatigue[cast.id] -= 1;
    });
  }
  return {
    cleared,
    reputation: state.reputation,
    spirit: state.spirit,
    successes,
    usage: state.usage,
    triggers: state.triggers,
    trueEnd: cleared && state.reputation + state.spirit >= 8
  };
}

function summarize(DATA, diff, games, seed) {
  const deck = DATA.casts.filter((cast) => cast.pool !== "gacha");
  const policies = ["greedy", "random"];
  const out = {};
  policies.forEach((policy) => {
    const random = mulberry32(seed + (policy === "random" ? 17 : 0));
    const totals = { cleared: 0, trueEnd: 0, reputation: 0, spirit: 0, successes: 0, usage: {}, triggers: {} };
    for (let i = 0; i < games; i += 1) {
      const game = playGame(DATA, diff, deck, random, policy);
      if (game.cleared) totals.cleared += 1;
      if (game.trueEnd) totals.trueEnd += 1;
      totals.reputation += game.reputation;
      totals.spirit += game.spirit;
      totals.successes += game.successes;
      Object.keys(game.usage).forEach((id) => {
        totals.usage[id] = (totals.usage[id] || 0) + game.usage[id];
      });
      Object.keys(game.triggers).forEach((name) => {
        totals.triggers[name] = (totals.triggers[name] || 0) + game.triggers[name];
      });
    }
    out[policy] = {
      clearRate: totals.cleared / games,
      trueRate: totals.trueEnd / games,
      reputation: totals.reputation / games,
      spirit: totals.spirit / games,
      successes: totals.successes / games,
      usage: totals.usage,
      triggers: totals.triggers
    };
  });
  return out;
}

function sweepAbilities(DATA, diff) {
  const counts = {};
  DATA.visitors.forEach((visitor) => {
    DATA.rooms.forEach((room) => {
      DATA.casts.forEach((cast) => {
        const result = evaluate(DATA, diff, room, visitor, cast, { reputation: 3, spirit: 4 });
        result.triggers.forEach((name) => {
          counts[name] = (counts[name] || 0) + 1;
        });
        if ((cast.fatigueTurns || 0) > 0) {
          const tired = evaluate(DATA, diff, room, visitor, cast, {
            fatigueTurns: cast.fatigueTurns,
            reputation: 3,
            spirit: 4
          });
          tired.triggers.forEach((name) => {
            counts[`${name}:疲労`] = (counts[`${name}:疲労`] || 0) + 1;
          });
        }
      });
    });
  });
  return counts;
}

function printCoverage(rows) {
  console.log("客人 | 素の要求 | 表示 | 単独で成功 | 単独では無理で相方なら成功 | どの座敷でも単独");
  rows.forEach((row) => {
    const comboText = row.combos.length
      ? [...new Set(row.combos.map((hit) => `${hit.cast}+${hit.partner}`))].join("、")
      : "—";
    console.log(
      [
        row.name,
        row.raw,
        row.shown,
        row.unbeatable ? "成功できない" : row.routedSolvers.join("、") || "—",
        comboText,
        row.anywhere.join("、") || "—"
      ].join(" | ")
    );
  });
}

function printSummary(label, summary, DATA, games) {
  const deck = DATA.casts.filter((cast) => cast.pool !== "gacha");
  console.log(`\n## ${label}（初期10名、${games}試行）`);
  ["greedy", "random"].forEach((policy) => {
    const row = summary[policy];
    console.log(
      `${policy}: クリア ${(row.clearRate * 100).toFixed(1)}% / 極上 ${(row.trueRate * 100).toFixed(1)}% / 評判 ${row.reputation.toFixed(2)} / 雅 ${row.spirit.toFixed(2)} / 成功室 ${row.successes.toFixed(2)}`
    );
    const usage = deck
      .map((cast) => `${cast.name}:${((row.usage[cast.id] || 0) / games).toFixed(2)}`)
      .join(" ");
    console.log(`  配置/試行 ${usage}`);
    const triggers = Object.keys(row.triggers).sort().map((name) => `${name}:${row.triggers[name]}`).join(" ");
    console.log(`  特性発動 ${triggers || "なし"}`);
  });
}

function withTune(base, offset, relief) {
  return { ...base, requirementOffset: offset, penaltyRelief: relief };
}

function main() {
  const DATA = loadGame();
  const totals = DATA.casts.map((cast) => {
    const stats = cast.stats || {};
    const total = (stats.talk || 0) + (stats.dance || 0) + (stats.party || 0);
    return `${cast.name} ${stats.talk}/${stats.dance}/${stats.party}=${total}${cast.isSpecialSSR ? " SSR" : ""}${total > 6 && !cast.isSpecialSSR ? " OVER" : ""}`;
  });
  console.log(totals.join("\n"));
  const normal = DATA.config.difficulties.normal;
  const easy = DATA.config.difficulties.easy;
  console.log("\n# 特性が単独配置で発動しうる回数（標準・疲労なし。0 は今の誘魅では起きない）");
  const fired = sweepAbilities(DATA, normal);
  const names = [
    "room_affinity",
    "room_bonus_override",
    "all_rounder_maid",
    "dance_party_echo",
    "composite_specialist",
    "veteran_maid_aura",
    "veteran_maid_recover",
    "bonus_reputation_on_success",
    "bonus_spirit_on_success",
    "exact_clear_spirit",
    "banquet_gamble_success",
    "banquet_gamble_fail",
    "reduce_penalty_on_fail",
    "reduce_reputation_penalty"
  ];
  names.forEach((name) => {
    console.log(`${name}: ${fired[name] || 0}`);
  });
  console.log("\n# 標準の客人");
  printCoverage(coverage(DATA, normal));
  console.log("\n# 易しいの客人");
  printCoverage(coverage(DATA, easy));
  const seed = 20261203;
  printSummary("標準", summarize(DATA, normal, GAMES, seed), DATA, GAMES);
  printSummary(`易しい offset ${easy.requirementOffset} relief ${easy.penaltyRelief}`, summarize(DATA, easy, GAMES, seed), DATA, GAMES);
  if (COMPARE) {
    [[-1, 0], [-1, 1], [0, 1]].forEach(([offset, relief], index) => {
      const tuned = withTune(easy, offset, relief);
      printSummary(`比較 offset ${offset} relief ${relief}`, summarize(DATA, tuned, GAMES, seed + 9 + index), DATA, GAMES);
    });
  }
}

main();
