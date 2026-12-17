/**
 * 『逢曲時 帳場録（おうまがとき ちょうばろく）』メインゲームロジック
 * ― 彼岸旅館「逢曲時」おうまがとき 世界観準拠版 ―
 */

(() => {
  "use strict";

  const DATA = window.GAME_DATA;

  // 漢数字表記用（全五夜）
  const NIGHT_LABELS = ["第一夜", "第二夜", "第三夜", "第四夜", "第五夜"];

  // ゲーム状態管理
  const state = {
    night: 1, // 1〜5
    difficulty: DATA.config.defaultDifficulty || "normal", // 'normal' | 'easy'
    phase: "assign", // 'assign' | 'resolving' | 'modal'
    reputation: DATA.config.initialReputation, // 評判
    spirit: DATA.config.initialSpirit,         // 雅（みやび）
    selectedCastId: null,     // クリック選択中の誘魅ID
    handCastIds: [],          // 今夜の手札（山札内の個体ID。重複がないときはキャストIDと同じ）
    deckInstances: [],        // 今プレイの山札 [{ instanceId, castId }]
    clearRewardGranted: false, // この対局のクリア報酬を既に足したか
    bellUsedThisNight: false, // 今夜「帳場の呼び鈴（手札入替）」を使用したか
    roomState: {},            // { [roomId]: { visitor, assignedCastId, result } }
    castCooldowns: {},        // { [castId]: remainingTurns }（1ターン休み管理）
    castFatigue: {},          // { [castId]: remainingTurns }（常世などの使用後弱体化管理）
    castStats: {},            // { [castId]: { successCount: 0, deployCount: 0 } }
    totalSuccessCount: 0      // 全五夜を通じた「おもてなし成功数」（最大15室）
  };

  // DOM要素キャッシュ
  const dom = {
    nightCount: document.getElementById("night-count"),
    nightTotal: document.getElementById("night-total"),
    difficultyBadge: document.getElementById("difficulty-badge"),
    phaseDusk: document.getElementById("phase-dusk"),
    phaseOumaga: document.getElementById("phase-oumaga"),
    phaseMidnight: document.getElementById("phase-midnight"),
    reputationNum: document.getElementById("reputation-num"),
    reputationTokens: document.getElementById("reputation-tokens"),
    spiritNum: document.getElementById("spirit-num"),
    spiritTokens: document.getElementById("spirit-tokens"),
    statusReputation: document.getElementById("status-reputation"),
    statusSpirit: document.getElementById("status-spirit"),
    gameLog: document.getElementById("game-log"),
    roomsGrid: document.getElementById("rooms-grid"),
    castHand: document.getElementById("cast-hand"),
    deckStatusBadge: document.getElementById("deck-status-badge"),
    selectionHint: document.getElementById("selection-hint"),
    btnBellRedraw: document.getElementById("btn-bell-redraw"),
    btnClearAssign: document.getElementById("btn-clear-assign"),
    btnResolveNight: document.getElementById("btn-resolve-night"),
    resultModal: document.getElementById("result-modal"),
    modalWatermark: document.getElementById("modal-watermark"),
    modalSubtitle: document.getElementById("modal-subtitle"),
    modalTitle: document.getElementById("modal-title"),
    modalBody: document.getElementById("modal-body"),
    modalStatsSummary: document.getElementById("modal-stats-summary"),
    btnModalNext: document.getElementById("btn-modal-next"),
    // 豪華リザルト画面（帳場日報：エンディング3分岐）用DOM
    endingModal: document.getElementById("ending-modal"),
    endingFxLayer: document.getElementById("ending-fx-layer"),
    endingScrollCard: document.getElementById("ending-scroll-card"),
    endingWatermark: document.getElementById("ending-watermark"),
    endingRankBadge: document.getElementById("ending-rank-badge"),
    endingSealStamp: document.getElementById("ending-seal-stamp"),
    endingTitle: document.getElementById("ending-title"),
    endingDescription: document.getElementById("ending-description"),
    endingScoreRep: document.getElementById("ending-score-rep"),
    endingScoreRepStars: document.getElementById("ending-score-rep-stars"),
    endingScoreSpirit: document.getElementById("ending-score-spirit"),
    endingScoreSpiritGems: document.getElementById("ending-score-spirit-gems"),
    endingScoreRooms: document.getElementById("ending-score-rooms"),
    endingScoreRoomsSub: document.getElementById("ending-score-rooms-sub"),
    endingMvpCard: document.getElementById("ending-mvp-card"),
    endingMvpTitle: document.getElementById("ending-mvp-title"),
    endingMvpSpeaker: document.getElementById("ending-mvp-speaker"),
    endingMvpQuote: document.getElementById("ending-mvp-quote"),
    btnEndingRetry: document.getElementById("btn-ending-retry"),
    btnEndingTitle: document.getElementById("btn-ending-title"),
    btnEndingShare: document.getElementById("btn-ending-share"),
    endingGachaNote: document.getElementById("ending-gacha-note"),
    btnEndingGacha: document.getElementById("btn-ending-gacha"),
    btnTitleDeck: document.getElementById("btn-title-deck"),
    btnTitleGacha: document.getElementById("btn-title-gacha"),
    debugEndingBar: document.getElementById("debug-ending-bar"),
    btnHelp: document.getElementById("btn-help"),
    helpModal: document.getElementById("help-modal"),
    btnCloseHelp: document.getElementById("btn-close-help"),
    bgCanvas: document.getElementById("bg-canvas"),
    // カットイン会話ウィンドウ用DOM
    cutinOverlay: document.getElementById("cutin-overlay"),
    cutinBgKanji: document.getElementById("cutin-bg-kanji"),
    cutinRoomTag: document.getElementById("cutin-room-tag"),
    cutinRewardBadge: document.getElementById("cutin-reward-badge"),
    cutinCastBox: document.getElementById("cutin-cast-box"),
    cutinVisitorBox: document.getElementById("cutin-visitor-box"),
    cutinCastSpeaker: document.getElementById("cutin-cast-speaker"),
    cutinCastLine: document.getElementById("cutin-cast-line"),
    cutinVisitorSpeaker: document.getElementById("cutin-visitor-speaker"),
    cutinVisitorLine: document.getElementById("cutin-visitor-line"),
    cutinNarration: document.getElementById("cutin-narration"),
    btnCutinNext: document.getElementById("btn-cutin-next"),
    // タイトル画面＆開帳前遊び方画面用DOM
    titleScreen: document.getElementById("title-screen"),
    introScreen: document.getElementById("intro-screen"),
    btnTitleStart: document.getElementById("btn-title-start"),
    btnIntroBack: document.getElementById("btn-intro-back"),
    btnIntroPlay: document.getElementById("btn-intro-play"),
    // BGM制御用DOM
    bgmPlayer: document.getElementById("bgm-player"),
    btnBgmToggle: document.getElementById("btn-bgm-toggle")
  };

  // スマホ専用画面（mobile.html）かどうか。ヒント文言とドラッグの有無を切り替える
  const isMobileLayout = Boolean(document.querySelector(".mobile-app-container"));
  // デバッグ用エンディングバーは ?debug=1 のときだけ出す
  const debugEnabled = new URLSearchParams(window.location.search).get("debug") === "1";

  /* ==========================================================================
     セーブ（localStorage に JSON 一つ）・山札・ガチャ
     /preview/ で開いたときは公開サイトのセーブと鍵を分ける。
     ========================================================================== */
  const isPreviewLocation = /\/preview(\/|$)/.test(window.location.pathname);
  const SAVE_KEY = isPreviewLocation ? "oumagatoki-save-preview" : "oumagatoki-save";
  const SAVE_VERSION = 2;
  const TUTORIAL_KEY = isPreviewLocation ? "oumagatoki-tutorial-seen-preview" : "oumagatoki-tutorial-seen";
  const DECK_SIZE = DATA.config.deckSize || 10;

  function starterCasts() {
    return DATA.casts.filter((cast) => cast.pool !== "gacha");
  }

  function gachaCasts() {
    return DATA.casts.filter((cast) => cast.pool === "gacha");
  }

  function isPullableGachaCast(cast) {
    if (!cast || cast.pool !== "gacha") return false;
    if (cast.gachaEnabled === false) return false;
    if (cast.gachaWeight === 0) return false;
    return true;
  }

  function castById(id) {
    return DATA.casts.find((cast) => cast.id === id) || null;
  }

  function defaultOwned() {
    const owned = {};
    starterCasts().forEach((cast) => {
      owned[cast.id] = 1;
    });
    return owned;
  }

  function defaultDeck() {
    return starterCasts().map((cast) => cast.id);
  }

  function defaultSave() {
    return {
      version: SAVE_VERSION,
      owned: defaultOwned(),
      deck: defaultDeck(),
      gachaPulls: 0,
      clearCount: 0,
      tutorialSeen: false
    };
  }

  function clampInt(value, min, max) {
    const n = Math.floor(Number(value));
    if (!Number.isFinite(n)) return min;
    return Math.max(min, Math.min(max, n));
  }

  function readLegacyTutorial() {
    try {
      return window.localStorage.getItem(TUTORIAL_KEY) === "1";
    } catch (err) {
      return false;
    }
  }

  function writeLegacyTutorial() {
    try {
      window.localStorage.setItem(TUTORIAL_KEY, "1");
    } catch (err) {
      /* 保存できない環境では、セーブオブジェクト側だけを正とする */
    }
  }

  /**
   * 古い version を一段ずつ上げる。
   * SAVE_MIGRATIONS[n] は version が n のオブジェクトを n+1 にする。
   */
  const SAVE_MIGRATIONS = [
    function migrate0to1(data) {
      const src = data && typeof data === "object" ? data : {};
      return {
        version: 1,
        owned: src.owned,
        deck: src.deck,
        gachaPulls: src.gachaPulls,
        clearCount: src.clearCount,
        tutorialSeen: Boolean(src.tutorialSeen)
      };
    },
    function migrate1to2(data) {
      const src = data && typeof data === "object" ? data : {};
      return {
        version: 2,
        owned: src.owned,
        deck: src.deck,
        gachaPulls: src.gachaPulls,
        clearCount: src.clearCount,
        tutorialSeen: Boolean(src.tutorialSeen)
      };
    }
  ];

  function limitDeckByOwned(deck, owned) {
    const seen = new Set();
    const next = [];
    deck.forEach((id) => {
      if (!castById(id) || seen.has(id) || (owned[id] || 0) < 1) return;
      seen.add(id);
      next.push(id);
    });
    return next;
  }

  function fillDeck(deck, owned) {
    const next = deck.slice();
    if (next.length >= DECK_SIZE) return next.slice(0, DECK_SIZE);
    const seen = new Set(next);
    const order = defaultDeck().concat(gachaCasts().map((cast) => cast.id));
    order.forEach((id) => {
      if (next.length >= DECK_SIZE || seen.has(id) || (owned[id] || 0) < 1) return;
      seen.add(id);
      next.push(id);
    });
    return next;
  }

  /**
   * 壊れた・欠けたセーブを、遊べる形に直す。
   * 所持が一つも読めなければ初期帳場へ戻す（ガチャ回数・クリア回数・手引フラグは残す）。
   * 初期の女中は1枚を下回らない。山札は所持者から重複なしでちょうど10名に揃える。
   * 同じ誘魅が山札に複数いたセーブは、1名にまとめて欠けた席を所持者で埋める。
   */
  function sanitizeSave(input) {
    const defaults = defaultSave();
    const src = input && typeof input === "object" && !Array.isArray(input) ? input : {};
    const owned = {};
    if (src.owned && typeof src.owned === "object" && !Array.isArray(src.owned)) {
      Object.entries(src.owned).forEach(([id, count]) => {
        if (!castById(id)) return;
        const n = clampInt(count, 0, 99);
        if (n > 0) owned[id] = n;
      });
    }
    const tutorialSeen = Boolean(src.tutorialSeen);
    const gachaPulls = clampInt(src.gachaPulls, 0, 999);
    const clearCount = clampInt(src.clearCount, 0, 9999);
    if (Object.keys(owned).length === 0) {
      return {
        ...defaults,
        gachaPulls,
        clearCount,
        tutorialSeen: tutorialSeen || defaults.tutorialSeen,
        version: SAVE_VERSION
      };
    }
    starterCasts().forEach((cast) => {
      if (!owned[cast.id]) owned[cast.id] = 1;
    });
    let deck = Array.isArray(src.deck) ? src.deck.map((id) => String(id)) : [];
    deck = limitDeckByOwned(deck, owned);
    deck = fillDeck(deck, owned);
    if (deck.length !== DECK_SIZE) {
      deck = defaults.deck.slice();
    }
    return {
      version: SAVE_VERSION,
      owned,
      deck,
      gachaPulls,
      clearCount,
      tutorialSeen
    };
  }

  function migrateSave(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return sanitizeSave(null);
    let data = raw;
    let version = clampInt(data.version, 0, 99);
    if (version > SAVE_VERSION) {
      const sanitized = sanitizeSave(data);
      sanitized.version = version;
      return sanitized;
    }
    while (version < SAVE_VERSION) {
      const step = SAVE_MIGRATIONS[version];
      if (typeof step !== "function") break;
      data = step(data) || {};
      const next = clampInt(data.version, 0, 99);
      version = next > version ? next : version + 1;
      data.version = version;
    }
    return sanitizeSave(data);
  }

  let playerSave = defaultSave();

  function persistSave() {
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(playerSave));
      if (playerSave.tutorialSeen) writeLegacyTutorial();
      return true;
    } catch (err) {
      return false;
    }
  }

  function loadSave() {
    let raw = null;
    let parsed = null;
    try {
      raw = window.localStorage.getItem(SAVE_KEY);
      if (raw) parsed = JSON.parse(raw);
    } catch (err) {
      parsed = null;
    }
    if (!raw || !parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      playerSave = defaultSave();
      playerSave.tutorialSeen = readLegacyTutorial();
      persistSave();
      return;
    }
    playerSave = migrateSave(parsed);
    if (!playerSave.tutorialSeen && readLegacyTutorial()) {
      playerSave.tutorialSeen = true;
    }
    persistSave();
  }

  function exportSaveText() {
    return JSON.stringify(playerSave, null, 2);
  }

  function gachaTable() {
    return DATA.casts.filter(isPullableGachaCast).map((cast) => ({
      id: cast.id,
      weight: cast.gachaWeight > 0 ? cast.gachaWeight : 1
    }));
  }

  /**
   * 排出率は所持に関係なく常に等分。銀・あんのん・紫苑が各1/3。
   * 重なっても同じように女中を表示し、所持枚数だけ記録する。山札には1名まで。
   */
  function currentGachaRates() {
    const table = gachaTable();
    const total = table.reduce((sum, row) => sum + row.weight, 0) || 1;
    return table.map((row) => ({
      id: row.id,
      rate: row.weight / total
    }));
  }

  function pullGachaOnce() {
    if ((playerSave.gachaPulls || 0) <= 0) return null;
    const rates = currentGachaRates().filter((row) => row.rate > 0);
    if (rates.length === 0) return null;
    const roll = Math.random();
    let cursor = 0;
    let picked = rates[rates.length - 1];
    for (let i = 0; i < rates.length; i++) {
      cursor += rates[i].rate;
      if (roll < cursor) {
        picked = rates[i];
        break;
      }
    }
    playerSave.gachaPulls -= 1;
    const before = playerSave.owned[picked.id] || 0;
    playerSave.owned[picked.id] = before + 1;
    persistSave();
    return {
      castId: picked.id,
      isDuplicate: before > 0,
      copies: playerSave.owned[picked.id]
    };
  }

  /**
   * クリア条件：第五夜を終え、評判も雅も 0 にならなかった結末（極上の夜・良き夜）。
   * 途中、および第五夜の判定中にどちらかが 0 になった悪い結末は対象外。
   * ?debug=1 の確認表示では増やさない。1クリアにつき権利はちょうど 1。
   */
  function grantClearPull() {
    playerSave.gachaPulls += 1;
    playerSave.clearCount += 1;
    persistSave();
  }

  function countsIn(list) {
    const counts = {};
    list.forEach((id) => {
      if (!id) return;
      counts[id] = (counts[id] || 0) + 1;
    });
    return counts;
  }

  function deckInstancesFrom(ids) {
    const seen = new Set();
    const unique = [];
    ids.forEach((castId) => {
      if (!castId || seen.has(castId)) return;
      seen.add(castId);
      unique.push(castId);
    });
    return unique.map((castId) => ({ castId, instanceId: castId }));
  }

  function rebuildSessionDeck() {
    state.deckInstances = deckInstancesFrom(playerSave.deck);
  }

  function castFromInstance(instanceId) {
    const inst = (state.deckInstances || []).find((item) => item.instanceId === instanceId);
    return castById(inst ? inst.castId : instanceId);
  }

  loadSave();
  rebuildSessionDeck();

  // 進行中の夜解決・カットイン・宵の口タイマーをまとめて破棄するための世代番号
  let flowEpoch = 0;
  let nightPhaseTimer = null;
  let cutinResolver = null;

  // 一度404になった画像パスは、同じセッション中の再描画では再リクエストしない
  // （ページを開き直せば、ファイルが追加されていれば普通に読み込まれる）
  const failedImageSrcs = new Set();
  const MAX_LOG_ENTRIES = 40;
  const DIFFICULTY_KEY = isPreviewLocation ? "oumagatoki-difficulty-preview" : "oumagatoki-difficulty";

  function readSavedDifficulty() {
    try {
      const saved = window.localStorage.getItem(DIFFICULTY_KEY);
      if (saved === "normal" || saved === "easy") return saved;
    } catch (err) {
      /* ignore */
    }
    return DATA.config.defaultDifficulty || "normal";
  }

  function writeSavedDifficulty(diffKey) {
    try {
      window.localStorage.setItem(DIFFICULTY_KEY, diffKey);
    } catch (err) {
      /* ignore */
    }
  }

  function isEasyDifficulty() {
    return state.difficulty === "easy";
  }

  function getDifficultyMeta() {
    const defs = DATA.config.difficulties || {};
    return defs[state.difficulty] || { id: state.difficulty, label: isEasyDifficulty() ? "易しい" : "標準", shortLabel: isEasyDifficulty() ? "易しい" : "標準" };
  }

  function activeDifficulty() {
    const defs = DATA.config.difficulties || {};
    return defs[state.difficulty] || defs.normal || {};
  }

  function getCastBaseStats(cast) {
    if (!cast) return { talk: 0, dance: 0, party: 0 };
    return cast.stats || { talk: 0, dance: 0, party: 0 };
  }

  function fatigueEnabled() {
    return activeDifficulty().fatigueEnabled !== false;
  }

  function getCastFatigueTurns(castId) {
    if (!fatigueEnabled()) return 0;
    return state.castFatigue[castId] || 0;
  }

  function getCastEffectiveStats(cast) {
    const base = getCastBaseStats(cast);
    const fatigueTurns = getCastFatigueTurns(cast.id);
    if (fatigueTurns <= 0) {
      return { ...base };
    }
    const pen = cast.fatiguePenalty || 2;
    return {
      talk: Math.max(1, (base.talk || 0) - pen),
      dance: Math.max(1, (base.dance || 0) - pen),
      party: Math.max(1, (base.party || 0) - pen)
    };
  }

  function getCastPassiveType(cast) {
    if (!cast) return "";
    return cast.passiveType || "";
  }

  function getCastTraitDesc(cast) {
    if (!cast) return "";
    return cast.traitDesc || "";
  }

  function rawVisitorRequirements(visitor) {
    if (!visitor) return [];
    if (Array.isArray(visitor.requirements) && visitor.requirements.length > 0) {
      return visitor.requirements;
    }
    return [{ stat: visitor.requiredStat, value: visitor.requiredValue }];
  }

  function softenNegative(value, relief) {
    const n = Number(value) || 0;
    if (n >= 0 || !relief) return n;
    return Math.min(0, n + relief);
  }

  function guestPenalty(visitor) {
    const penalty = (visitor && visitor.penalty) || {};
    const relief = Number(activeDifficulty().penaltyRelief || 0);
    return {
      reputation: softenNegative(penalty.reputation, relief),
      spirit: softenNegative(penalty.spirit, relief)
    };
  }

  function updateDifficultyUI() {
    const meta = getDifficultyMeta();
    document.querySelectorAll("[data-difficulty]").forEach((btn) => {
      const isActive = btn.dataset.difficulty === state.difficulty;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
    });
    if (dom.difficultyBadge) {
      dom.difficultyBadge.textContent = meta.shortLabel || meta.label;
      dom.difficultyBadge.classList.toggle("is-easy", isEasyDifficulty());
    }
  }

  function setDifficulty(diffKey) {
    if (diffKey !== "normal" && diffKey !== "easy") return;
    state.difficulty = diffKey;
    writeSavedDifficulty(diffKey);
    updateDifficultyUI();
  }

  state.difficulty = readSavedDifficulty();

  /* ==========================================================================
     BGM再生＆音量制御（タイトル画面からループ再生・ゲーム開始時に少し音量を下げる）
     ========================================================================== */
  const BGM_VOLUME_TITLE = 0.25; // タイトル・手引書画面での控えめなBGM音量
  const BGM_VOLUME_GAME = 0.14;  // ゲーム本編開始後のさらに少し下げた音量
  let bgmFadeTimer = null;
  let bgmUnlockArmed = false;

  // iOS Safari では HTMLMediaElement.volume が書けないことがある
  function safeSetVolume(audio, vol) {
    try {
      audio.volume = Math.max(0, Math.min(1, vol));
    } catch (err) {
      /* 端末側の音量に従う */
    }
  }

  function setBgmVolumeSmooth(targetVol, durationMs = 600) {
    const audio = dom.bgmPlayer;
    if (!audio) return;

    if (bgmFadeTimer) {
      clearInterval(bgmFadeTimer);
      bgmFadeTimer = null;
    }

    const startVol = audio.volume;
    const diff = targetVol - startVol;
    if (Math.abs(diff) < 0.005 || durationMs <= 0) {
      safeSetVolume(audio, targetVol);
      return;
    }

    const steps = 15;
    const stepTime = Math.max(16, Math.floor(durationMs / steps));
    let currentStep = 0;

    bgmFadeTimer = setInterval(() => {
      currentStep += 1;
      if (currentStep >= steps) {
        safeSetVolume(audio, targetVol);
        clearInterval(bgmFadeTimer);
        bgmFadeTimer = null;
      } else {
        safeSetVolume(audio, startVol + (diff * currentStep) / steps);
      }
    }, stepTime);
  }

  function updateBgmButtonUI() {
    if (!dom.btnBgmToggle || !dom.bgmPlayer) return;
    const isMuted = dom.bgmPlayer.muted || dom.bgmPlayer.paused;
    dom.btnBgmToggle.textContent = isMuted ? "🔇 BGM" : "🔊 BGM";
  }

  /**
   * iOS / Android は、ユーザー操作の中で play() しないと BGM が無音のままになる。
   * 自動再生の成否を待たず、最初のタップ（pointerdown / touchend）で再生を試みる。
   * BGM ボタン自身の操作はボタン側の処理に任せる。
   */
  function armBgmGestureUnlock() {
    if (bgmUnlockArmed || !dom.bgmPlayer) return;
    bgmUnlockArmed = true;

    const handler = (event) => {
      const audio = dom.bgmPlayer;
      if (!audio) return;
      const target = event.target;
      if (target && typeof target.closest === "function" && target.closest("#btn-bgm-toggle")) {
        return;
      }
      if (audio.muted) return;
      if (!audio.paused) {
        remove();
        updateBgmButtonUI();
        return;
      }
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => {
            remove();
            updateBgmButtonUI();
          })
          .catch(() => {
            /* この操作では再生できなかった。次のタップで再試行する */
          });
      }
    };

    const remove = () => {
      document.removeEventListener("pointerdown", handler, true);
      document.removeEventListener("touchend", handler, true);
      document.removeEventListener("keydown", handler, true);
    };

    document.addEventListener("pointerdown", handler, true);
    document.addEventListener("touchend", handler, true);
    document.addEventListener("keydown", handler, true);
  }

  function tryStartBgm(initialVol = BGM_VOLUME_TITLE) {
    const audio = dom.bgmPlayer;
    if (!audio) return;
    audio.loop = true;
    safeSetVolume(audio, initialVol);
    armBgmGestureUnlock();

    // スマホは自動再生を呼ばない。失敗した play() が iOS のメディア再生をロックすることがある
    if (isMobileLayout) {
      updateBgmButtonUI();
      return;
    }

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise.then(updateBgmButtonUI).catch(updateBgmButtonUI);
    }
  }

  /**
   * アドレスバーの出入りで 100vh が画面より高くなる端末向けに、
   * 見えている高さを CSS 変数へ渡す。
   */
  function bindVisualViewportHeight() {
    if (!isMobileLayout) return;
    const sync = () => {
      const viewport = window.visualViewport;
      const height = viewport ? viewport.height : window.innerHeight;
      document.documentElement.style.setProperty("--app-height", `${Math.round(height)}px`);
    };
    sync();
    window.addEventListener("resize", sync);
    window.addEventListener("orientationchange", () => {
      window.setTimeout(sync, 180);
    });
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", sync);
    }
  }

  /* ==========================================================================
     初期化＆ゲームサイクル制御
     ========================================================================== */
  function clearNightPhaseTimer() {
    if (nightPhaseTimer !== null) {
      clearTimeout(nightPhaseTimer);
      nightPhaseTimer = null;
    }
  }

  /**
   * クリック待ちのおもてなしカットインを閉じ、Promiseを解決する。
   * 解決しないまま隠すと、夜の解決処理が永遠に止まったままになる。
   */
  function dismissCutin() {
    if (dom.cutinOverlay) {
      dom.cutinOverlay.classList.add("hidden");
      dom.cutinOverlay.onclick = null;
    }
    if (dom.btnCutinNext) {
      dom.btnCutinNext.onclick = null;
    }
    if (cutinResolver) {
      const resolve = cutinResolver;
      cutinResolver = null;
      resolve();
    }
  }

  /**
   * 進行中の夜解決・カットイン・フェーズ切替タイマーを無効化する。
   * デバッグエンディングやリトライで、裏の解決処理が画面に重ならないようにする。
   */
  function abortPendingFlow() {
    flowEpoch += 1;
    clearNightPhaseTimer();
    dismissCutin();
  }

  function initGame() {
    abortPendingFlow();
    state.night = 1;
    state.reputation = DATA.config.initialReputation;
    state.spirit = DATA.config.initialSpirit;
    state.selectedCastId = null;
    state.handCastIds = [];
    state.bellUsedThisNight = false;
    state.castCooldowns = {};
    state.castFatigue = {};
    state.castStats = {};
    state.totalSuccessCount = 0;
    state.clearRewardGranted = false;
    rebuildSessionDeck();

    DATA.casts.forEach((c) => {
      state.castCooldowns[c.id] = 0;
      state.castFatigue[c.id] = 0;
      state.castStats[c.id] = {
        successCount: 0,
        deployCount: 0
      };
    });
    updateDifficultyUI();

    if (dom.endingModal) {
      dom.endingModal.classList.add("hidden");
    }
    if (dom.resultModal) {
      dom.resultModal.classList.add("hidden");
    }

    if (dom.nightTotal) {
      dom.nightTotal.textContent = `/ 全${NIGHT_LABELS[DATA.config.maxNights - 1]?.replace("第", "") || "五夜"}`;
    }

    dom.gameLog.innerHTML = "";
    addLog("八つ槌車の提灯に火が灯り、彼岸旅館『逢曲時』が開帳しました。迷い込んだ魂を神楽で鎮め、“黄泉平坂”より現世へ送り還しましょう。");

    document.documentElement.classList.add("is-in-play");
    document.body.classList.add("is-in-play");
    startNight(1);
    maybeShowTutorial();
  }

  /**
   * 来訪者の要求リストを正規化して取得（単一要求・複合要求の双方に対応）
   */
  function getVisitorRequirements(visitor) {
    const diff = activeDifficulty();
    const offset = Number(diff.requirementOffset || 0);
    const minReq = Number(diff.requirementMin == null ? 1 : diff.requirementMin);
    return rawVisitorRequirements(visitor).map((req) => ({
      stat: req.stat,
      value: Math.max(minReq, (Number(req.value) || 0) + offset)
    }));
  }

  /**
   * 素の要求が5以上の単一要求か。難易度で表示上の数値が下がっても、座敷への振り分けは元の要求で行う。
   * 複合要求（3＆3など）は対象外。
   */
  function isHighSingleStatVisitor(visitor) {
    const reqs = rawVisitorRequirements(visitor);
    if (reqs.length !== 1) return false;
    return (reqs[0].value || 0) >= 5;
  }

  function highReqStat(visitor) {
    return rawVisitorRequirements(visitor)[0].stat;
  }

  /** bonusStat がその属性の座敷インデックス（到達可能な部屋） */
  function roomsMatchingStat(stat) {
    const indexes = [];
    DATA.rooms.forEach((room, index) => {
      if (room.bonusStat === stat) indexes.push(index);
    });
    return indexes;
  }

  /**
   * 夜ごとの重み。抽選対象の絞り込みは drawVisitorsForNight 側。
   */
  function visitorDrawWeight(visitor, nightNumber) {
    const tier = visitor.tier || "early";
    if (nightNumber <= 2) {
      return 1; // 序盤はearlyのみ均等抽選
    }
    if (nightNumber === 3) {
      if (tier === "early") return 3.5;
      if (tier === "mid") return 4;
      return 2.5; // 複合要求（3&3）
    }
    if (nightNumber === 4) {
      if (tier === "early") return 2.5;
      if (tier === "mid") return 4;
      return 4.5; // high
    }
    if (tier === "early") return 1.5;
    if (tier === "mid") return 3.5;
    return 6; // high
  }

  /**
   * 抽選順（＝従来の座敷割り当て）を保ったまま、要求5の客だけ対応する座敷へ入れ替える。
   * 追加の乱数は使わないので、手札ドロー以降の乱数系列は従来どおり。
   */
  function arrangeHighReqVisitors(selected) {
    if (!DATA.config.matchHighReqToRoom) return selected;
    const placed = selected.slice();
    const roomCount = Math.min(placed.length, DATA.rooms.length);

    const matchingIndexes = (visitor) => {
      if (!isHighSingleStatVisitor(visitor)) return null;
      return roomsMatchingStat(highReqStat(visitor)).filter((index) => index < roomCount);
    };

    const isPlacedCorrectly = (visitor, index) => {
      const options = matchingIndexes(visitor);
      if (options === null) return true;
      return options.includes(index);
    };

    for (let guard = 0; guard < roomCount * roomCount; guard++) {
      const from = placed.findIndex((visitor, index) => index < roomCount && !isPlacedCorrectly(visitor, index));
      if (from === -1) break;
      const options = matchingIndexes(placed[from]) || [];
      // すでに正しく座っている難客は追い出さない。空いている、または別の客がいる座敷と入れ替える。
      const target = options.find((index) => {
        const occupantOptions = matchingIndexes(placed[index]);
        return occupantOptions === null || !occupantOptions.includes(index);
      });
      if (target === undefined) break;
      const displaced = placed[target];
      placed[target] = placed[from];
      placed[from] = displaced;
    }

    return placed;
  }

  /**
   * 夜の進行度に応じた重み付けで来訪者（迷い人）を3部屋分抽選する
   * ・第一夜〜第二夜（序盤）：要求値2〜3の単一要求（early）のみ出現（要求4以上・複合要求は出現しない）
   * ・第三夜（中盤）：要求値4（mid）や複合要求（3＆3）が解禁（要求値5の難客はまだ出現しない）
   * ・第四夜〜第五夜（終盤）：要求値5の難客も含めすべて出現
   *   matchHighReqToRoom が真のとき、要求値5以上の単一要求は対応する座敷にだけ置く。
   *   同じ座敷を必要とする難客が同じ夜に複数出ないよう、枠が埋まった属性は重み0にする。
   */
  function drawVisitorsForNight(nightNumber) {
    const candidates = DATA.visitors.filter((v) => {
      const reqs = rawVisitorRequirements(v);
      const maxReq = Math.max(...reqs.map((r) => r.value || 0));
      const isComposite = reqs.length > 1;
      const tier = v.tier || "early";

      // 序盤（第一夜・第二夜）は要求4以上・複合要求・mid/highティアを完全除外
      if (nightNumber <= 2) {
        return tier === "early" && maxReq <= 3 && !isComposite;
      }
      // 中盤（第三夜）は要求5の大物客を除外
      if (nightNumber === 3) {
        return maxReq <= 4;
      }
      return true;
    });

    const selected = [];
    const matchHigh = Boolean(DATA.config.matchHighReqToRoom);

    for (let i = 0; i < DATA.rooms.length; i++) {
      if (candidates.length === 0) break;

      const reservedByStat = {};
      if (matchHigh) {
        selected.forEach((visitor) => {
          if (!isHighSingleStatVisitor(visitor)) return;
          const stat = highReqStat(visitor);
          reservedByStat[stat] = (reservedByStat[stat] || 0) + 1;
        });
      }

      const weights = candidates.map((v) => {
        if (matchHigh && isHighSingleStatVisitor(v)) {
          const stat = highReqStat(v);
          const capacity = roomsMatchingStat(stat).length;
          if ((reservedByStat[stat] || 0) >= capacity) return 0;
        }
        return visitorDrawWeight(v, nightNumber);
      });

      const totalWeight = weights.reduce((acc, w) => acc + w, 0);
      if (totalWeight <= 0) break;

      let r = Math.random() * totalWeight;
      let pickedIndex = 0;

      for (let j = 0; j < candidates.length; j++) {
        r -= weights[j];
        if (r <= 0) {
          pickedIndex = j;
          break;
        }
      }

      // 重み0の客を浮動小数の端数で拾わない
      if (weights[pickedIndex] <= 0) {
        for (let j = weights.length - 1; j >= 0; j--) {
          if (weights[j] > 0) {
            pickedIndex = j;
            break;
          }
        }
      }

      selected.push(candidates[pickedIndex]);
      candidates.splice(pickedIndex, 1);
    }

    return arrangeHighReqVisitors(selected);
  }

  /**
   * プレイヤーの山札（10名。同じ誘魅は1名）から「1ターン休み」を除外し、手札をドローする
   */
  function livingInstances() {
    return (state.deckInstances || []).filter((inst) => (state.castCooldowns[inst.castId] || 0) <= 0);
  }

  function drawInitialHand() {
    const availablePool = livingInstances();
    shuffleArray(availablePool);
    const count = Math.min(DATA.config.handSize || 5, availablePool.length);
    state.handCastIds = availablePool.slice(0, count).map((inst) => inst.instanceId);
  }

  /**
   * 手札事故防止システム「帳場の呼び鈴（手札入替）」
   */
  function useBellRedraw() {
    if (state.phase !== "assign") return;
    if (state.bellUsedThisNight) {
      addLog("「帳場の呼び鈴」は一夜につき一度しか鳴らせません。");
      return;
    }

    const cost = DATA.config.bellSpiritCost || 1;
    if (state.spirit <= cost) {
      addLog("『雅』が残り少ないため、これ以上呼び鈴を鳴らすことはできません（雅2以上で使用可能）。");
      return;
    }

    const assignedIds = new Set(
      Object.values(state.roomState)
        .map((r) => r.assignedCastId)
        .filter(Boolean)
    );

    const unplacedHandIds = state.handCastIds.filter((id) => !assignedIds.has(id));
    if (unplacedHandIds.length === 0) {
      addLog("すべての手札がお座敷へ配置されているため、入れ替える待機中の誘魅（いざなみ）がいません。");
      return;
    }

    // 雅を1消費
    applyStatusDelta(0, -cost);
    state.bellUsedThisNight = true;
    state.selectedCastId = null;

    const allEligibleIds = livingInstances()
      .map((inst) => inst.instanceId)
      .filter((id) => !assignedIds.has(id));

    const outsideHandPool = allEligibleIds.filter((id) => !unplacedHandIds.includes(id));
    const returnedPool = allEligibleIds.filter((id) => unplacedHandIds.includes(id));
    shuffleArray(outsideHandPool);
    shuffleArray(returnedPool);

    const combinedPool = [...outsideHandPool, ...returnedPool];
    const neededCount = (DATA.config.handSize || 5) - assignedIds.size;
    const newlyDrawnIds = combinedPool.slice(0, neededCount);

    state.handCastIds = [...Array.from(assignedIds), ...newlyDrawnIds];

    const drawnNames = newlyDrawnIds
      .map((id) => castFromInstance(id)?.name)
      .filter(Boolean)
      .join("・");

    addLog(`🔔 帳場の呼び鈴を鳴らし（雅-${cost}）、待機中の誘魅を入れ替えました！（新着：${drawnNames}）`);
    renderAll();
  }

  /**
   * 宵の口〜逢曲時フェーズ開始
   */
  function startNight(nightNumber) {
    state.night = nightNumber;
    state.phase = "assign";
    state.selectedCastId = null;
    state.bellUsedThisNight = false;
    state.roomState = {};

    setPhaseIndicator("dusk");

    // 1. 来訪者を夜の重み付けテーブルで3つのお座敷に配置
    const drawnVisitors = drawVisitorsForNight(nightNumber);
    DATA.rooms.forEach((room, idx) => {
      state.roomState[room.id] = {
        visitor: drawnVisitors[idx],
        assignedCastId: null,
        result: null
      };
    });

    // 2. 山札（休み除外）からランダムで5名をドロー
    drawInitialHand();

    const nightLabel = NIGHT_LABELS[nightNumber - 1] || `第${nightNumber}夜`;
    const restingNames = [];
    (state.deckInstances || []).forEach((inst) => {
      if ((state.castCooldowns[inst.castId] || 0) <= 0) return;
      const name = castById(inst.castId)?.name;
      if (name && !restingNames.includes(name)) restingNames.push(name);
    });
    const restText = restingNames.length > 0 ? `（今宵休み：${restingNames.join("・")}）` : "";

    addLog(`―― 【${nightLabel}・宵の口】現世から迷い込んだ三組の客人が見えられ、待機の誘魅巫女${state.handCastIds.length}名が帳場へ揃いました。${restText}`);

    updateStatusUI();
    renderAll();

    // 少し間を置いて「逢曲時（配置フェーズ）」へハイライト移動
    // リトライやデバッグ終了で夜が差し替わったら、古いタイマーは発火させない
    clearNightPhaseTimer();
    const phaseNight = nightNumber;
    nightPhaseTimer = setTimeout(() => {
      nightPhaseTimer = null;
      if (state.phase === "assign" && state.night === phaseNight) {
        setPhaseIndicator("oumaga");
      }
    }, 450);
  }

  /* ==========================================================================
     計算・判定ロジック（複合要求＆固有パッシブ効果対応）
     ========================================================================== */

  /**
   * @param {{ reputation: number, spirit: number } | null} statusSnapshot
   *   配置プレビュー用。省略時は現在の評判・雅（夜の解決は部屋ごとに更新済みの値）を使う。
   */
  function evaluateAssignment(room, visitor, cast, statusSnapshot) {
    const reqs = getVisitorRequirements(visitor);
    const passiveNotes = [];
    const repNow = statusSnapshot ? statusSnapshot.reputation : state.reputation;
    const spiNow = statusSnapshot ? statusSnapshot.spirit : state.spirit;

    // 他のお座敷に「古参女中・らぼ」が配置されているか判定
    const isLaboInOtherRoom = Object.entries(state.roomState).some(([rId, rSt]) => {
      if (rId === room.id || !rSt?.assignedCastId) return false;
      const otherCast = castFromInstance(rSt.assignedCastId);
      return otherCast && getCastPassiveType(otherCast) === "veteran_maid";
    });
    let laboSupportUsed = false;
    let echoNote = "";

    const effectiveStats = cast ? getCastEffectiveStats(cast) : null;
    const passiveType = cast ? getCastPassiveType(cast) : "";
    const fatigueTurns = cast ? getCastFatigueTurns(cast.id) : 0;
    const isCompositeVisitor = reqs.length > 1;
    let compositeBonusUsed = false;

    if (cast && fatigueTurns > 0) {
      passiveNotes.push(`${cast.name}疲労：全能力-${cast.fatiguePenalty || 2}`);
    }

    const checks = reqs.map((req) => {
      const statKey = req.stat;
      const reqVal = req.value;
      const statMeta = DATA.statsMeta[statKey];

      if (!cast) {
        return {
          stat: statKey,
          statName: statMeta.name,
          statIcon: statMeta.icon || "",
          baseVal: 0,
          roomBonus: 0,
          affinityBonus: 0,
          totalVal: 0,
          reqVal,
          passed: false
        };
      }

      const baseVal = effectiveStats[statKey] || 0;
      let roomBonus = 0;
      let affinityBonus = 0;

      if (room.bonusStat === statKey) {
        if (passiveType === "room_bonus_override") {
          roomBonus = cast.passiveValue || 3;
        } else {
          roomBonus = room.bonusValue || 1;
          if (passiveType === "room_affinity" && room.affinityCastId === cast.id) {
            affinityBonus = room.affinityBonusValue || 1;
          }
        }
      } else if (passiveType === "all_rounder_maid") {
        // 易しい難易度：女中・四葩【そつなき給仕】：お座敷の得意属性以外の能力も+1
        affinityBonus += cast.passiveValue || 1;
      } else if (
        passiveType === "dance_party_echo" &&
        (room.bonusStat === "dance" || room.bonusStat === "party") &&
        statKey === (room.bonusStat === "dance" ? "party" : "dance")
      ) {
        // 女中・紫苑【紫苑の残香】：神楽舞台と宴席で、得意でないほうの神楽／座興にも+1
        const echo = cast.passiveValue || 1;
        affinityBonus += echo;
        echoNote = `${cast.name}効果：${statMeta.name}+${echo}`;
      }

      // 標準難易度：女中・四葩【そつなき給仕】：複合要求（2属性）の客人に対して全能力+1
      if (passiveType === "composite_specialist" && isCompositeVisitor) {
        affinityBonus += cast.passiveValue || 1;
        compositeBonusUsed = true;
      }

      // 女中・らぼ【古参の目配り】：他の座敷にらぼが配置中なら【話術】+1
      if (statKey === "talk" && isLaboInOtherRoom) {
        affinityBonus += 1;
        laboSupportUsed = true;
      }

      const totalVal = baseVal + roomBonus + affinityBonus;
      const passed = totalVal >= reqVal;

      return {
        stat: statKey,
        statName: statMeta.name,
        statIcon: statMeta.icon || "",
        baseVal,
        roomBonus,
        affinityBonus,
        totalVal,
        reqVal,
        passed
      };
    });

    if (cast && compositeBonusUsed) {
      passiveNotes.push(`${cast.name}効果：複合客に全能力+${cast.passiveValue || 1}`);
    }
    if (cast && laboSupportUsed) {
      passiveNotes.push("らぼ目配り：話術+1");
    }
    if (cast && echoNote) {
      passiveNotes.push(echoNote);
    }

    const isSuccess = Boolean(cast) && checks.every((c) => c.passed);

    const penalty = guestPenalty(visitor);
    let deltaRep = isSuccess ? (visitor.reward.reputation || 0) : penalty.reputation;
    let deltaSpi = isSuccess ? (visitor.reward.spirit || 0) : penalty.spirit;

    if (cast) {
      if (isSuccess) {
        if (passiveType === "bonus_reputation_on_success") {
          const addRep = cast.passiveValue || 1;
          deltaRep += addRep;
          passiveNotes.push(`${cast.name}効果：評判+${addRep}`);
        } else if (passiveType === "bonus_spirit_on_success") {
          const addSpi = cast.passiveValue || 1;
          deltaSpi += addSpi;
          passiveNotes.push(`${cast.name}効果：雅+${addSpi}`);
        } else if (passiveType === "veteran_maid") {
          // 女中・らぼ【古参の目配り】：成功時、3以下の『評判』か『雅』のうち低い方を+1回復
          const addVal = cast.passiveValue || 1;
          if (repNow <= 3 || spiNow <= 3) {
            if (repNow <= spiNow && repNow <= 3) {
              deltaRep += addVal;
              passiveNotes.push(`${cast.name}効果：評判+${addVal}`);
            } else if (spiNow <= 3) {
              deltaSpi += addVal;
              passiveNotes.push(`${cast.name}効果：雅+${addVal}`);
            }
          }
        } else if (passiveType === "exact_clear_spirit") {
          // 女中・銀【銀鏡の見立て】：要求をすべてちょうど満たした成功でのみ雅+1
          const exact = checks.every((chk) => chk.totalVal === chk.reqVal);
          if (exact) {
            const addSpi = cast.passiveValue || 1;
            deltaSpi += addSpi;
            passiveNotes.push(`${cast.name}効果：雅+${addSpi}`);
          }
        } else if (passiveType === "banquet_gamble" && room.id === "room_banquet") {
          deltaRep += 1;
          passiveNotes.push(`${cast.name}効果：宴席成功で評判+1`);
        }
      } else {
        if (passiveType === "banquet_gamble" && room.id === "room_banquet") {
          deltaRep -= 1;
          passiveNotes.push(`${cast.name}反動：宴席失敗で評判-1`);
        }
        if (passiveType === "reduce_penalty_on_fail") {
          const reduceVal = cast.passiveValue || 1;
          let reduced = false;
          if (deltaRep < 0) {
            deltaRep = Math.min(0, deltaRep + reduceVal);
            reduced = true;
          }
          if (deltaSpi < 0) {
            deltaSpi = Math.min(0, deltaSpi + reduceVal);
            reduced = true;
          }
          if (reduced) {
            passiveNotes.push(`${cast.name}効果：ペナルティ-${reduceVal}軽減`);
          }
        } else if (passiveType === "reduce_reputation_penalty") {
          // 女中・あんのん【安穏の茶】：評判のペナルティだけを1軽減する
          const reduceVal = cast.passiveValue || 1;
          if (deltaRep < 0) {
            deltaRep = Math.min(0, deltaRep + reduceVal);
            passiveNotes.push(`${cast.name}効果：評判-${reduceVal}軽減`);
          }
        }
      }
    }

    return {
      checks,
      isSuccess,
      deltaRep,
      deltaSpi,
      passiveNotes
    };
  }

  /**
   * 配置プレビュー用に、夜の解決と同じく部屋順で評判・雅を進めながら判定する。
   * らぼの回復先は直前の部屋の結果で変わるため、配置時点の値のままだと本判定と食い違う。
   */
  function previewNightAssignments() {
    let simRep = state.reputation;
    let simSpi = state.spirit;
    const maxRep = DATA.config.maxReputation;
    const maxSpi = DATA.config.maxSpirit;
    const previews = {};

    DATA.rooms.forEach((room) => {
      const rState = state.roomState[room.id];
      if (!rState || !rState.visitor) {
        previews[room.id] = null;
        return;
      }
      const assignedCast = rState.assignedCastId ? castFromInstance(rState.assignedCastId) : null;
      const preview = evaluateAssignment(room, rState.visitor, assignedCast, {
        reputation: simRep,
        spirit: simSpi
      });
      previews[room.id] = preview;
      simRep = Math.max(0, Math.min(maxRep, simRep + preview.deltaRep));
      simSpi = Math.max(0, Math.min(maxSpi, simSpi + preview.deltaSpi));
    });

    return previews;
  }

  function isCastCurrentlyAssigned(castId) {
    return Object.values(state.roomState).some((r) => r.assignedCastId === castId);
  }

  function assignCastToRoom(castId, roomId) {
    if (state.phase !== "assign") return;
    if (!state.handCastIds.includes(castId)) return;

    const cast = castFromInstance(castId);
    if (!cast) return;

    const targetRoomState = state.roomState[roomId];
    if (!targetRoomState) return;

    if (targetRoomState.assignedCastId === castId) {
      state.selectedCastId = null;
      renderAll();
      return;
    }

    const wasAlreadyAssignedElsewhere = isCastCurrentlyAssigned(castId);
    const prevCastInTargetRoom = targetRoomState.assignedCastId
      ? castFromInstance(targetRoomState.assignedCastId)
      : null;

    const costToPay = !wasAlreadyAssignedElsewhere ? (cast.deploySpiritCost || 0) : 0;
    const refundFromPrev = prevCastInTargetRoom ? (prevCastInTargetRoom.deploySpiritCost || 0) : 0;
    const netSpiritChange = refundFromPrev - costToPay;

    if (state.spirit + netSpiritChange <= 0) {
      addLog(
        `⚠️ 「${cast.fullName}」は格式が高いため、配置に『雅』を${costToPay}消費します（現在の雅が1以下のため配置できません）。`,
        "log-fail"
      );
      state.selectedCastId = null;
      renderAll();
      return;
    }

    if (prevCastInTargetRoom) {
      targetRoomState.assignedCastId = null;
      if (refundFromPrev > 0) {
        applyStatusDelta(0, refundFromPrev);
        addLog(`「${prevCastInTargetRoom.fullName}」の配置を解き、『雅』が +${refundFromPrev} 返却されました。`);
      }
    }

    Object.keys(state.roomState).forEach((rId) => {
      if (state.roomState[rId].assignedCastId === castId) {
        state.roomState[rId].assignedCastId = null;
      }
    });

    targetRoomState.assignedCastId = castId;
    if (costToPay > 0) {
      applyStatusDelta(0, -costToPay);
      const roomObj = DATA.rooms.find((r) => r.id === roomId);
      addLog(`✨ 【女将の威光】八つ槌車を背負う「${cast.fullName}」を${roomObj ? roomObj.name : "お座敷"}へ配置しました（雅-${costToPay}）。`);
    }

    state.selectedCastId = null;
    renderAll();
  }

  function unassignRoom(roomId) {
    if (state.phase !== "assign") return;
    const rState = state.roomState[roomId];
    if (rState && rState.assignedCastId) {
      const removedCast = castFromInstance(rState.assignedCastId);
      rState.assignedCastId = null;

      if (removedCast && (removedCast.deploySpiritCost || 0) > 0) {
        const refund = removedCast.deploySpiritCost;
        applyStatusDelta(0, refund);
        addLog(`「${removedCast.fullName}」を手札へ戻し、『雅』が +${refund} 返却されました。`);
      }
      renderAll();
    }
  }

  function clearAllAssignments() {
    if (state.phase !== "assign") return;
    let totalRefund = 0;
    const refundedNames = [];

    Object.keys(state.roomState).forEach((roomId) => {
      const cId = state.roomState[roomId].assignedCastId;
      if (cId) {
        const c = castFromInstance(cId);
        if (c && (c.deploySpiritCost || 0) > 0) {
          totalRefund += c.deploySpiritCost;
          refundedNames.push(c.fullName);
        }
        state.roomState[roomId].assignedCastId = null;
      }
    });

    if (totalRefund > 0) {
      applyStatusDelta(0, totalRefund);
      addLog(`${refundedNames.join("・")}の配置を戻し、『雅』が +${totalRefund} 返却されました。`);
    }

    state.selectedCastId = null;
    renderAll();
  }

  /* ==========================================================================
     黄泉平坂（解決フェーズ）アニメーション進行
     ========================================================================== */
  async function resolveNight() {
    if (state.phase !== "assign") return;
    const epoch = flowEpoch;
    clearNightPhaseTimer();
    state.phase = "resolving";
    state.selectedCastId = null;
    setPhaseIndicator("midnight");
    renderAll();

    const nightLabel = NIGHT_LABELS[state.night - 1] || `第${state.night}夜`;
    addLog(`―― 【${nightLabel}・神楽の刻】誘魅たちの神楽による魂鎮めと“黄泉平坂”への送り還し判定を開始します。`);

    const usedCastIdsThisNight = new Set();

    for (let i = 0; i < DATA.rooms.length; i++) {
      const room = DATA.rooms[i];
      const rState = state.roomState[room.id];
      const visitor = rState.visitor;
      const cast = rState.assignedCastId ? castFromInstance(rState.assignedCastId) : null;

      if (cast) {
        usedCastIdsThisNight.add(cast.id);
        if (!state.castStats[cast.id]) {
          state.castStats[cast.id] = { successCount: 0, deployCount: 0 };
        }
        state.castStats[cast.id].deployCount += 1;
      }

      await sleep(420);
      if (epoch !== flowEpoch) return;

      const evalResult = evaluateAssignment(room, visitor, cast);
      const { isSuccess, deltaRep, deltaSpi, passiveNotes, checks } = evalResult;

      if (isSuccess) {
        state.totalSuccessCount += 1;
        if (cast) {
          state.castStats[cast.id].successCount += 1;
        }
      }

      rState.result = {
        isSuccess,
        evalResult,
        deltaRep,
        deltaSpi,
        passiveNotes,
        flavor: isSuccess ? visitor.successFlavor : visitor.failFlavor
      };

      if (isSuccess && cast) {
        await showHospitalityCutin(room, visitor, cast, deltaRep, deltaSpi, passiveNotes);
        if (epoch !== flowEpoch) return;
      }

      if (epoch !== flowEpoch) return;
      applyStatusDelta(deltaRep, deltaSpi);

      const checkSummary = checks
        .map((c) => `${c.statName}${c.totalVal}/${c.reqVal}`)
        .join("・");
      const passiveSuffix = passiveNotes.length > 0 ? ` ［${passiveNotes.join(" / ")}］` : "";

      if (isSuccess) {
        addLog(
          `【${room.name}】${cast.fullName}の神楽成就！ 「${visitor.name}」の魂は安定し、黄泉平坂より現世へ還った（${checkSummary}） ${formatDeltaText(deltaRep, deltaSpi)}${passiveSuffix}`,
          "log-success"
        );
      } else {
        const castLabel = cast ? cast.fullName : "未配置";
        addLog(
          `【${room.name}】鎮魂ならず…「${visitor.name}」はヨモツヘグイの誘惑に当てられ常世の闇へ惹かれた（${castLabel}: ${checkSummary}） ${formatDeltaText(deltaRep, deltaSpi)}${passiveSuffix}`,
          "log-fail"
        );
      }

      renderRooms();

      await sleep(750);
      if (epoch !== flowEpoch) return;

      if (state.reputation <= 0 || state.spirit <= 0) {
        break;
      }
    }

    await sleep(600);
    if (epoch !== flowEpoch) return;

    // 途中で「評判」または「雅」が0になった場合はバッドエンド（営業終了）
    if (state.reputation <= 0 || state.spirit <= 0) {
      showEndingScreen("bad");
      return;
    }

    // 第5夜終了時は「評判＋雅」の合計値（8以上＝トゥルー／7以下＝ノーマル）で分岐
    if (state.night >= DATA.config.maxNights) {
      const totalScore = state.reputation + state.spirit;
      const endingType = totalScore >= 8 ? "true" : "normal";
      showEndingScreen(endingType);
      return;
    }

    DATA.casts.forEach((cast) => {
      if (usedCastIdsThisNight.has(cast.id) && cast.cooldownTurns > 0) {
        state.castCooldowns[cast.id] = cast.cooldownTurns;
      } else if ((state.castCooldowns[cast.id] || 0) > 0) {
        state.castCooldowns[cast.id] = Math.max(0, state.castCooldowns[cast.id] - 1);
      }

      // 常世など疲労設定のある誘魅は、使用後しばらく弱体化（易しいでも同じ。設定で fatigueEnabled: false のときだけ無効）
      if (fatigueEnabled() && (cast.fatigueTurns || 0) > 0) {
        if (usedCastIdsThisNight.has(cast.id)) {
          state.castFatigue[cast.id] = cast.fatigueTurns;
          addLog(
            `🌙 「${cast.fullName}」は今宵の出番の反動で、次の${cast.fatigueTurns}夜は疲労状態（全能力-${cast.fatiguePenalty || 2}）になります。`
          );
        } else if ((state.castFatigue[cast.id] || 0) > 0) {
          state.castFatigue[cast.id] = Math.max(0, state.castFatigue[cast.id] - 1);
        }
      }
    });

    showDawnModal();
  }

  function applyStatusDelta(deltaRep, deltaSpi) {
    const prevRep = state.reputation;
    const prevSpi = state.spirit;

    state.reputation = Math.max(0, Math.min(DATA.config.maxReputation, state.reputation + deltaRep));
    state.spirit = Math.max(0, Math.min(DATA.config.maxSpirit, state.spirit + deltaSpi));

    updateStatusUI(state.reputation - prevRep, state.spirit - prevSpi);
  }

  /**
   * おもてなし成功（鎮魂・黄泉平坂送り還し）時の画面中央カットイン会話ウィンドウ
   */
  function showHospitalityCutin(room, visitor, cast, deltaRep, deltaSpi, passiveNotes = []) {
    return new Promise((resolve) => {
      cutinResolver = resolve;
      const castDialogues = DATA.hospitalityDialogues?.[cast.id];
      const scene = castDialogues?.byVisitor?.[visitor.id] || {
        castLine: castDialogues?.defaultCastLine || cast.quote || "「神楽の芸にて、貴方の魂を現世へと送り還しましょう」",
        visitorLine: "「不思議なほど心が静まり、現世へ還る道が見えてきた……ありがとう、逢曲時の誘魅どの！」",
        narration: visitor.successFlavor
      };

      dom.cutinBgKanji.textContent = cast.kanjiWatermark || "還";
      dom.cutinRoomTag.textContent = room.name;

      const rewardText = formatStake({ reputation: deltaRep, spirit: deltaSpi }, true);
      const passiveBadge = passiveNotes.length > 0 ? `（${passiveNotes.join("・")}）` : "";
      dom.cutinRewardBadge.textContent = `獲得：${rewardText}${passiveBadge}`;

      const castImgTag = buildCardImageHTML(cast.imagePath, cast.fullName);
      dom.cutinCastBox.innerHTML = `
        <div class="cutin-portrait-frame" style="background: radial-gradient(circle at 50% 45%, ${cast.accentColor}66, #0d0c12)">
          ${castImgTag}
          <span class="cutin-portrait-kanji">${escapeHtml(cast.kanjiWatermark)}</span>
          <span class="cutin-portrait-caption">${escapeHtml(cast.fullName)}</span>
        </div>
      `;

      dom.cutinCastSpeaker.textContent = `【${cast.fullName}】`;
      dom.cutinCastLine.textContent = scene.castLine;

      dom.cutinVisitorSpeaker.textContent = `【${visitor.name}】`;
      dom.cutinVisitorLine.textContent = scene.visitorLine;

      dom.cutinNarration.textContent = scene.narration || visitor.successFlavor;

      dom.cutinOverlay.classList.remove("hidden");

      const closeCutin = (e) => {
        if (e) e.stopPropagation();
        if (cutinResolver !== resolve) return;
        dom.cutinOverlay.classList.add("hidden");
        dom.cutinOverlay.onclick = null;
        dom.btnCutinNext.onclick = null;
        cutinResolver = null;
        resolve();
      };

      dom.cutinOverlay.onclick = closeCutin;
      dom.btnCutinNext.onclick = closeCutin;
    });
  }

  /* ==========================================================================
     UI描画＆画像フォールバック付きプレースホルダー
     ========================================================================== */

  function renderAll() {
    renderRooms();
    renderCastHand();
    updateControlButtons();
  }

  function updateStatusUI(repDiff = 0, spiDiff = 0) {
    const nightLabel = NIGHT_LABELS[state.night - 1] || `第${state.night}夜`;
    dom.nightCount.textContent = nightLabel;

    dom.reputationNum.textContent = state.reputation;
    dom.spiritNum.textContent = state.spirit;

    dom.reputationTokens.innerHTML = "";
    for (let i = 0; i < DATA.config.maxReputation; i++) {
      const pip = document.createElement("span");
      pip.className = `token-pip reputation ${i < state.reputation ? "active" : ""}`;
      dom.reputationTokens.appendChild(pip);
    }

    dom.spiritTokens.innerHTML = "";
    for (let i = 0; i < DATA.config.maxSpirit; i++) {
      const pip = document.createElement("span");
      pip.className = `token-pip spirit ${i < state.spirit ? "active" : ""}`;
      dom.spiritTokens.appendChild(pip);
    }

    if (repDiff !== 0) {
      triggerAnimClass(dom.statusReputation, repDiff > 0 ? "status-pulse-up" : "status-pulse-down");
    }
    if (spiDiff !== 0) {
      triggerAnimClass(dom.statusSpirit, spiDiff > 0 ? "status-pulse-up" : "status-pulse-down");
    }
  }

  function setPhaseIndicator(phaseKey) {
    dom.phaseDusk?.classList.toggle("active", phaseKey === "dusk");
    dom.phaseOumaga?.classList.toggle("active", phaseKey === "oumaga");
    dom.phaseMidnight?.classList.toggle("active", phaseKey === "midnight");
  }

  /**
   * 3つのお座敷エリアを描画
   */
  function renderRooms() {
    dom.roomsGrid.innerHTML = "";
    const nightPreviews = previewNightAssignments();

    DATA.rooms.forEach((room) => {
      const rState = state.roomState[room.id];
      const visitor = rState.visitor;
      const assignedCast = rState.assignedCastId ? castFromInstance(rState.assignedCastId) : null;
      const roomBonusMeta = DATA.statsMeta[room.bonusStat];
      const affinityCast = DATA.casts.find((c) => c.id === room.affinityCastId);
      const reqs = getVisitorRequirements(visitor);

      const col = document.createElement("section");
      col.className = "room-column";
      if (state.phase === "assign" && state.selectedCastId) {
        col.classList.add("selectable-target");
      }
      col.dataset.roomId = room.id;

      const reqBadgesHTML = reqs
        .map((r) => {
          const m = DATA.statsMeta[r.stat];
          return `<span class="visitor-req-badge stat-bg-${r.stat}">${m.icon || ""}【${m.name}】${r.value}</span>`;
        })
        .join("");

      const rewardStr = formatStake(visitor.reward, true);
      const penaltyStr = formatStake(guestPenalty(visitor), false);

      let slotInnerHTML = "";
      if (assignedCast) {
        const evalPreview = nightPreviews[room.id];

        const breakdownItemsHTML = evalPreview.checks
          .map((chk) => {
            const bonusSum = chk.roomBonus + chk.affinityBonus;
            const bonusTag =
              bonusSum > 0
                ? `<span class="calc-bonus-highlight">+${bonusSum}</span>`
                : "";
            const mark = chk.passed ? "○" : "×";
            return `<span>${chk.statIcon}${chk.statName}<strong>${chk.baseVal}</strong>${bonusTag}＝<strong>${chk.totalVal}</strong>/${chk.reqVal}(${mark})</span>`;
          })
          .join(" ／ ");

        const passiveHint =
          evalPreview.passiveNotes.length > 0
            ? `<div class="calc-passive-hint">★${escapeHtml(evalPreview.passiveNotes.join("・"))}</div>`
            : "";

        const unassignLabel =
          (assignedCast.deploySpiritCost || 0) > 0
            ? `外す（雅+${assignedCast.deploySpiritCost}）`
            : "外す";

        const assignedImgHTML = buildCardImageHTML(assignedCast.imagePath, assignedCast.fullName);

        slotInnerHTML = `
          <div class="assigned-cast-view">
            <div class="assigned-portrait" style="background: radial-gradient(circle at 50% 45%, ${assignedCast.accentColor}66, #0d0c12)">
              ${assignedImgHTML}
              <span class="assigned-portrait-kanji">${escapeHtml(assignedCast.kanjiWatermark)}</span>
            </div>
            <div class="assigned-cast-main">
              <div class="assigned-cast-top">
                <div class="assigned-cast-name">${escapeHtml(assignedCast.fullName)}</div>
                ${
                  state.phase === "assign"
                    ? `<button type="button" class="btn-unassign" data-unassign-room="${room.id}">${unassignLabel}</button>`
                    : ""
                }
              </div>
              <div class="calc-preview">
                <div class="calc-breakdown">
                  ${breakdownItemsHTML}
                  ${passiveHint}
                </div>
                <span class="calc-verdict ${evalPreview.isSuccess ? "ok" : "ng"}">
                  ${evalPreview.isSuccess ? "鎮魂見込" : "神楽不足"}
                </span>
              </div>
            </div>
          </div>
        `;
      } else {
        const emptyPrompt = isMobileLayout
          ? state.selectedCastId
            ? "▸ ここをタップして選択中の誘魅を配置 ◂"
            : "ここに誘魅を配置（タップで選択）"
          : state.selectedCastId
            ? "▸ ここをクリックして選択中の誘魅を配置 ◂"
            : "ここに誘魅を配置（ドラッグ＆ドロップ または クリック）";
        slotInnerHTML = `
          <div class="slot-empty-prompt">
            ${emptyPrompt}
          </div>
        `;
      }

      let resolutionHTML = "";
      if (rState.result) {
        const res = rState.result;
        const passiveLine =
          res.passiveNotes && res.passiveNotes.length > 0
            ? `<div style="font-size:0.74rem; color:#f3e5ab;">★${escapeHtml(res.passiveNotes.join(" / "))}</div>`
            : "";
        resolutionHTML = `
          <div class="resolution-overlay">
            <div class="stamp-seal ${res.isSuccess ? "success" : "failure"}">
              ${
                res.isSuccess
                  ? `神楽成就<small>― 黄泉平坂より現世へ送り還した ―</small>`
                  : `鎮魂ならず<small>― ヨモツヘグイにより常世へ惹かれる ―</small>`
              }
            </div>
            <p class="resolution-flavor">${escapeHtml(res.flavor)}</p>
            ${passiveLine}
            <div class="resolution-delta">${formatDeltaText(res.deltaRep, res.deltaSpi)}</div>
          </div>
        `;
      }

      col.innerHTML = `
        <div class="room-watermark" aria-hidden="true">${escapeHtml(room.kanjiWatermark)}</div>

        <div class="room-header">
          <h3 class="room-name">${escapeHtml(room.name)}</h3>
          <div class="room-bonus-badge">
            ${roomBonusMeta.icon || ""}${roomBonusMeta.name}+${room.bonusValue}
            ${
              affinityCast && getCastPassiveType(affinityCast) === "room_affinity"
                ? `<span class="room-affinity-sub">（${escapeHtml(affinityCast.name)}:+2 / にゃる:+3）</span>`
                : `<span class="room-affinity-sub">（にゃる:+3）</span>`
            }
          </div>
        </div>

        <!-- 来訪者（迷い込んだ客人）カード -->
        <article class="visitor-card">
          <div class="visitor-watermark" aria-hidden="true">${escapeHtml(visitor.kanjiWatermark)}</div>
          <div class="visitor-info">
            <div class="visitor-top-row">
              <h4 class="visitor-name">${escapeHtml(visitor.name)}</h4>
              <div class="visitor-req-group">
                ${reqBadgesHTML}
              </div>
            </div>
            <div class="visitor-stakes">
              <span class="stake-reward">現世還し：${rewardStr}</span>
              <span class="stake-penalty">常世堕ち：${penaltyStr}</span>
            </div>
          </div>
        </article>

        <!-- 誘魅配置枠 -->
        <div class="assignment-slot ${assignedCast ? "filled" : ""}" data-slot-room="${room.id}">
          ${slotInnerHTML}
        </div>

        ${resolutionHTML}
      `;

      col.addEventListener("dragover", (e) => {
        if (state.phase !== "assign") return;
        e.preventDefault();
        col.classList.add("drag-over");
      });

      col.addEventListener("dragleave", () => {
        col.classList.remove("drag-over");
      });

      col.addEventListener("drop", (e) => {
        if (state.phase !== "assign") return;
        e.preventDefault();
        col.classList.remove("drag-over");
        const droppedCastId = e.dataTransfer.getData("text/plain");
        if (droppedCastId) {
          assignCastToRoom(droppedCastId, room.id);
        }
      });

      col.addEventListener("click", (e) => {
        if (state.phase !== "assign") return;

        const unassignBtn = e.target.closest("[data-unassign-room]");
        if (unassignBtn) {
          e.stopPropagation();
          unassignRoom(room.id);
          return;
        }

        if (state.selectedCastId) {
          assignCastToRoom(state.selectedCastId, room.id);
        }
      });

      dom.roomsGrid.appendChild(col);
    });
  }

  /**
   * 下部の手札（山札からドローされた誘魅5名）を描画
   */
  function renderCastHand() {
    const preservedScroll = dom.castHand.scrollLeft;
    dom.castHand.innerHTML = "";

    const castToRoomName = {};
    DATA.rooms.forEach((room) => {
      const cId = state.roomState[room.id]?.assignedCastId;
      if (cId) {
        castToRoomName[cId] = room.name;
      }
    });

    const restingCasts = [];
    (state.deckInstances || []).forEach((inst) => {
      if ((state.castCooldowns[inst.castId] || 0) <= 0) return;
      const cast = castById(inst.castId);
      if (cast && !restingCasts.includes(cast)) restingCasts.push(cast);
    });
    const restingCount = (state.deckInstances || []).filter(
      (inst) => (state.castCooldowns[inst.castId] || 0) > 0
    ).length;
    const deckRemaining = Math.max(
      0,
      (state.deckInstances || []).length - state.handCastIds.length - restingCount
    );
    if (dom.deckStatusBadge) {
      const restLabel =
        restingCasts.length > 0
          ? ` ／ 休息：${restingCasts.map((c) => c.name).join("・")}`
          : "";
      dom.deckStatusBadge.textContent = `控え：${deckRemaining}名${restLabel}`;
    }

    state.handCastIds.forEach((instanceId) => {
      const cast = castFromInstance(instanceId);
      if (!cast) return;

      const assignedRoomName = castToRoomName[instanceId] || null;
      const isSelected = state.selectedCastId === instanceId;
      const deployCost = cast.deploySpiritCost || 0;
      const isCostLocked = !assignedRoomName && deployCost > 0 && state.spirit <= deployCost;
      const isDisabled = state.phase !== "assign" || isCostLocked;
      const fatigueTurns = getCastFatigueTurns(cast.id);
      const effectiveStats = getCastEffectiveStats(cast);
      const traitDesc = getCastTraitDesc(cast);

      const card = document.createElement("article");
      card.className = "cast-card";
      if (cast.isSpecialSSR) card.classList.add("ssr-card");
      if (isSelected) card.classList.add("selected");
      if (assignedRoomName) card.classList.add("assigned-card");
      if (isCostLocked) card.classList.add("cost-locked-card");
      if (fatigueTurns > 0) card.classList.add("fatigued-card");
      if (isDisabled) card.classList.add("disabled-card");

      // スマホは横スワイプで手札を送る。HTML5ドラッグを有効にするとスワイプと衝突する
      card.draggable = !isMobileLayout && !isDisabled;
      card.dataset.castId = instanceId;

      const portraitImgHTML = buildCardImageHTML(cast.imagePath, cast.fullName);

      let ribbonHTML = "";
      if (assignedRoomName) {
        ribbonHTML = `<span class="cast-status-ribbon ribbon-assigned">${escapeHtml(assignedRoomName)}へ配置中</span>`;
      } else if (isCostLocked) {
        ribbonHTML = `<span class="cast-status-ribbon ribbon-cost-locked">雅不足（要${deployCost + 1}以上）</span>`;
      } else if (fatigueTurns > 0) {
        ribbonHTML = `<span class="cast-status-ribbon ribbon-fatigued">疲労中（全能力-${cast.fatiguePenalty || 2}／あと${fatigueTurns}夜）</span>`;
      }

      const costPillHTML =
        deployCost > 0
          ? `<span class="ssr-cost-pill">配置：雅-${deployCost}</span>`
          : "";

      // 女将・常世（SSR）の場合は背景に八つ槌車の家紋透かしも添える
      const ssrKamonWatermarkHTML = cast.isSpecialSSR
        ? `<div class="ssr-kamon-bg" aria-hidden="true"><svg class="kamon-svg"><use href="#kamon-yatsuduchiguruma"></use></svg></div>`
        : "";

      const statKeys = ["talk", "dance", "party"];
      const statsHTML = statKeys
        .map((k) => {
          const meta = DATA.statsMeta[k];
          const val = effectiveStats[k];
          const isSpec = val >= 3;
          return `
            <div class="cast-stat-pill ${isSpec ? "specialty" : ""}">
              <span class="stat-label">${meta.icon || ""}${meta.name}</span>
              <span class="stat-val">${val}</span>
            </div>
          `;
        })
        .join("");

      card.innerHTML = `
        <div class="cast-watermark" aria-hidden="true">${escapeHtml(cast.kanjiWatermark)}</div>
        ${ssrKamonWatermarkHTML}
        ${ribbonHTML}
        <div class="cast-portrait" style="background: radial-gradient(circle at 50% 45%, ${cast.accentColor}77, #0d0c12 85%)">
          ${portraitImgHTML}
          <span class="cast-portrait-kanji">${escapeHtml(cast.kanjiWatermark)}</span>
          ${
            (cast.imagePath || "").trim()
              ? ""
              : `<span class="cast-portrait-fallback-name">${escapeHtml(cast.name)}</span>`
          }
          <div class="cast-portrait-overlay">
            <span class="cast-role-tag">${escapeHtml(cast.title)}${costPillHTML}</span>
          </div>
        </div>
        <div class="cast-card-body">
          <div class="cast-header-row">
            <h4 class="cast-name">${escapeHtml(cast.name)}</h4>
            <div class="cast-stats-row">
              ${statsHTML}
            </div>
          </div>
          <div class="cast-trait-box">
            <span class="cast-trait-title">【${escapeHtml(cast.traitName)}】</span>
            <p class="cast-trait">${escapeHtml(traitDesc)}</p>
          </div>
        </div>
      `;

      if (!isMobileLayout) {
        card.addEventListener("dragstart", (e) => {
          if (isDisabled) {
            e.preventDefault();
            return;
          }
          // クリック選択とは別経路。ここで selectedCastId を立てて再描画しないと、
          // ドロップをキャンセルしたあと見た目は未選択のまま次の座敷クリックで配置される。
          e.dataTransfer.setData("text/plain", instanceId);
          e.dataTransfer.effectAllowed = "move";
        });
      }

      // 横スワイプで手札を送ったあと、指が少し動いただけでカードが選ばれないようにする
      let pointerMoved = false;
      if (isMobileLayout) {
        card.addEventListener("pointerdown", (event) => {
          pointerMoved = false;
          const startX = event.clientX;
          const startY = event.clientY;
          const watchMove = (moveEvent) => {
            if (Math.hypot(moveEvent.clientX - startX, moveEvent.clientY - startY) > 12) {
              pointerMoved = true;
            }
          };
          const stopWatch = () => {
            card.removeEventListener("pointermove", watchMove);
            card.removeEventListener("pointerup", stopWatch);
            card.removeEventListener("pointercancel", stopWatch);
          };
          card.addEventListener("pointermove", watchMove);
          card.addEventListener("pointerup", stopWatch);
          card.addEventListener("pointercancel", stopWatch);
        });
      }

      card.addEventListener("click", () => {
        if (pointerMoved) return;
        if (state.phase !== "assign") return;
        if (isCostLocked) {
          addLog(
            `⚠️ 「${cast.fullName}」は配置時に『雅』を${deployCost}消費するため、現在の雅が1以下のときは配置できません。`,
            "log-fail"
          );
          return;
        }
        state.selectedCastId = state.selectedCastId === instanceId ? null : instanceId;
        renderAll();
      });

      dom.castHand.appendChild(card);
    });

    dom.castHand.scrollLeft = preservedScroll;
  }

  function updateControlButtons() {
    const isAssign = state.phase === "assign";
    dom.btnClearAssign.disabled = !isAssign;
    dom.btnResolveNight.disabled = !isAssign;

    if (dom.btnBellRedraw) {
      const cost = DATA.config.bellSpiritCost || 1;
      const assignedCount = Object.values(state.roomState).filter((r) => r.assignedCastId).length;
      const hasUnplaced = state.handCastIds.length > assignedCount;
      const canUseBell = isAssign && !state.bellUsedThisNight && state.spirit > cost && hasUnplaced;

      dom.btnBellRedraw.disabled = !canUseBell;
      if (state.bellUsedThisNight) {
        dom.btnBellRedraw.textContent = "🔔 呼び鈴（使用済）";
      } else if (state.spirit <= cost) {
        dom.btnBellRedraw.textContent = `🔔 呼び鈴（雅不足）`;
      } else {
        dom.btnBellRedraw.textContent = `🔔 呼び鈴（雅-${cost}）`;
      }
    }

    if (!dom.selectionHint) return;

    if (state.selectedCastId) {
      const c = castFromInstance(state.selectedCastId);
      const label = c ? c.fullName : "誘魅";
      dom.selectionHint.textContent = isMobileLayout
        ? `【${label}】を選択中 ― お座敷をタップ`
        : `【${label}】を選択中 ― 配置先のお座敷をクリック`;
    } else if (isMobileLayout) {
      dom.selectionHint.textContent = "カードをタップして選択";
    } else {
      dom.selectionHint.textContent =
        "誘魅をお座敷へドラッグ＆ドロップ、またはクリックで配置";
    }
  }

  /* ==========================================================================
     モーダル表示（夜明け・エンディング・ゲームオーバー）
     ========================================================================== */
  function showDawnModal() {
    state.phase = "modal";
    const nightLabel = NIGHT_LABELS[state.night - 1];
    const nextNightLabel = NIGHT_LABELS[state.night];

    dom.modalWatermark.textContent = "還";
    dom.modalSubtitle.textContent = "― 黄泉平坂より現世へ ―";
    dom.modalTitle.textContent = `${nightLabel} 明け`;

    const restingCasts = DATA.casts
      .filter((c) => (state.castCooldowns[c.id] || 0) > 0)
      .map((c) => c.fullName);

    const restNote =
      restingCasts.length > 0
        ? `<br><small style="color:#d4af37;">※${restingCasts.join("・")}は神楽の霊力を尽くしたため、次の一夜は休息として山札から外れます。</small>`
      : "";

    const difficultyNote =
      state.night === 2
        ? `<br><small style="color:#ff9e9e;">※第三夜以降は、深い未練や複合要求を抱えた迷い人が訪れやすくなります。</small>`
        : "";

    dom.modalBody.innerHTML = `
      神楽の調べに魂を鎮められた迷い人たちは、店外入口から竹林を割くように現世へ続く坂<strong>“黄泉平坂（よもつひらさか）”</strong>を登り、無事に現世へと還っていきました。<br>
      次の宵には、また新たな待機の誘魅巫女（いざなみのみこ）${DATA.config.handSize || 5}名が帳場へ揃います。${restNote}${difficultyNote}
    `;

    dom.modalStatsSummary.innerHTML = `
      <span>🏮 現在の評判：<strong>${state.reputation}</strong></span>
      <span>🪭 現在の雅：<strong>${state.spirit}</strong></span>
    `;

    dom.btnModalNext.textContent = `${nextNightLabel}へ進む`;
    dom.btnModalNext.onclick = () => {
      dom.resultModal.classList.add("hidden");
      startNight(state.night + 1);
    };

    dom.resultModal.classList.remove("hidden");
  }

  /**
   * 今宵の殊勲（MVPキャスト）を選出する
   * 優先順位：1. おもてなし成功回数が多い ＞ 2. 配置回数が多い ＞ 3. DATA.casts定義順（すべて0回なら筆頭「女将・常世」）
   */
  function selectMvpCast() {
    const ordered = [];
    (state.deckInstances || []).forEach((inst) => {
      if (!ordered.includes(inst.castId)) ordered.push(inst.castId);
    });
    if (ordered.length === 0) {
      starterCasts().forEach((cast) => ordered.push(cast.id));
    }
    let bestCast = castById(ordered[0]) || DATA.casts[0];
    let bestSuccess = -1;
    let bestDeploy = -1;

    ordered.forEach((id) => {
      const cast = castById(id);
      if (!cast) return;
      const st = state.castStats[id] || { successCount: 0, deployCount: 0 };
      if (
        st.successCount > bestSuccess ||
        (st.successCount === bestSuccess && st.deployCount > bestDeploy)
      ) {
        bestCast = cast;
        bestSuccess = st.successCount;
        bestDeploy = st.deployCount;
      }
    });

    return {
      cast: bestCast,
      successCount: Math.max(0, bestSuccess),
      deployCount: Math.max(0, bestDeploy)
    };
  }

  /**
   * エンディング到達演出（金色の紙吹雪／静かな狐火／行灯消灯）を描画
   */
  function renderEndingEffects(endingType) {
    if (!dom.endingFxLayer) return;
    dom.endingFxLayer.innerHTML = "";

    const reduceMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (endingType === "true") {
      const aura = document.createElement("div");
      aura.className = "fx-true-aura";
      dom.endingFxLayer.appendChild(aura);

      const confettiCount = reduceMotion ? 0 : isMobileLayout ? 14 : 38;
      for (let i = 0; i < confettiCount; i++) {
        const piece = document.createElement("span");
        const isCrimson = i % 5 === 0;
        piece.className = `fx-gold-confetti ${isCrimson ? "crimson-leaf" : ""}`;
        piece.style.left = `${(i / confettiCount) * 100 + (Math.random() * 4 - 2)}%`;
        piece.style.animationDuration = `${3.8 + Math.random() * 3.4}s`;
        piece.style.animationDelay = `${Math.random() * 3.2}s`;
        piece.style.setProperty("--drift-x", `${(Math.random() - 0.5) * 160}px`);
        dom.endingFxLayer.appendChild(piece);
      }
    } else if (endingType === "normal") {
      const aura = document.createElement("div");
      aura.className = "fx-normal-aura";
      dom.endingFxLayer.appendChild(aura);

      const flameCount = reduceMotion ? 0 : isMobileLayout ? 8 : 18;
      for (let i = 0; i < flameCount; i++) {
        const orb = document.createElement("span");
        const isAmber = i % 3 === 0;
        orb.className = `fx-kitsunebi ${isAmber ? "amber-flame" : ""}`;
        const size = 14 + Math.random() * 20;
        orb.style.width = `${size}px`;
        orb.style.height = `${size}px`;
        orb.style.left = `${6 + Math.random() * 88}%`;
        orb.style.animationDuration = `${5.5 + Math.random() * 4.5}s`;
        orb.style.animationDelay = `${Math.random() * 4}s`;
        orb.style.setProperty("--sway-x", `${(Math.random() - 0.5) * 90}px`);
        dom.endingFxLayer.appendChild(orb);
      }
    } else {
      const dark = document.createElement("div");
      dark.className = "fx-bad-darkness";
      dom.endingFxLayer.appendChild(dark);

      const lantern = document.createElement("div");
      lantern.className = "fx-andon-lantern";
      lantern.innerHTML = `
        <div class="fx-andon-smoke"></div>
        <div class="fx-andon-flame"></div>
      `;
      dom.endingFxLayer.appendChild(lantern);
    }
  }

  /**
   * クリア報酬とエンディングのガチャ案内。
   * 極上の夜・良き夜（第五夜を評判と雅が残ったまま終えた）だけ、権利を1つ足す。
   */
  function applyClearReward(endingType, isDebug) {
    const note = dom.endingGachaNote;
    const button = dom.btnEndingGacha;
    const hideButton = () => {
      if (button) button.classList.add("is-hidden");
    };
    if (isDebug) {
      if (note) note.textContent = "確認用の表示です。誘魅を招く権利は増えません。";
      hideButton();
      return;
    }
    if (endingType !== "true" && endingType !== "normal") {
      if (note) {
        note.textContent = "帳場が閉じた夜には、新しい誘魅は訪れません。五夜を評判と雅が残ったまま終えると、招く権利を1つ得ます。";
      }
      hideButton();
      return;
    }
    if (!state.clearRewardGranted) {
      state.clearRewardGranted = true;
      grantClearPull();
    }
    const pulls = playerSave.gachaPulls;
    if (note) {
      note.textContent = `五夜を守り抜きました。誘魅を招く権利を1つ授かりました（いま ${pulls} 回）。`;
    }
    if (button) {
      button.classList.remove("is-hidden");
      button.textContent = `🔔 誘魅を招く（${pulls}）`;
    }
    refreshCollectionChrome();
  }

  /**
   * 豪華リザルト画面（帳場日報：エンディング3分岐）を表示
   * @param {"true" | "normal" | "bad"} endingType
   * @param {{ isDebug?: boolean }} options
   */
  function showEndingScreen(endingType, options = {}) {
    // 夜の解決中やカットイン待ちのまま終了画面を出すと、Promiseが解決せず
    // 裏で解決処理がエンディングに重なって進んでしまう
    abortPendingFlow();
    state.phase = "modal";
    applyClearReward(endingType, Boolean(options.isDebug));

    // 他のオーバーレイが開いていれば閉じる
    dom.cutinOverlay?.classList.add("hidden");
    dom.resultModal?.classList.add("hidden");
    dom.helpModal?.classList.add("hidden");
    dom.titleScreen?.classList.add("hidden");
    dom.introScreen?.classList.add("hidden");

    const endingMeta = DATA.endings?.[endingType] || DATA.endings.normal;
    const maxRooms = (DATA.config.maxNights || 5) * (DATA.rooms.length || 3);

    // 表示用スコア（デバッグボタンから即座に開いた場合、分岐条件に合う見栄えの良い値を補完）
    let displayRep = state.reputation;
    let displaySpi = state.spirit;
    let displayRooms = state.totalSuccessCount;

    if (options.isDebug) {
      if (endingType === "true") {
        if (displayRep + displaySpi < 8) {
          displayRep = 5;
          displaySpi = 4;
        }
        if (displayRooms === 0) displayRooms = 14;
      } else if (endingType === "normal") {
        if (displayRep + displaySpi > 7 || displayRep <= 0 || displaySpi <= 0) {
          displayRep = 3;
          displaySpi = 3;
        }
        if (displayRooms === 0) displayRooms = 10;
      } else if (endingType === "bad") {
        if (displayRep > 0 && displaySpi > 0) {
          displayRep = 0;
          displaySpi = 2;
        }
      }
    }

    const mvpInfo = selectMvpCast();
    const mvpCast = mvpInfo.cast;
    const mvpSuccessCount =
      options.isDebug && mvpInfo.successCount === 0 && endingType !== "bad"
        ? endingType === "true"
          ? 5
          : 3
        : mvpInfo.successCount;

    // 巻物カードのランククラス切替
    if (dom.endingScrollCard) {
      dom.endingScrollCard.classList.remove("ending-rank-true", "ending-rank-normal", "ending-rank-bad");
      dom.endingScrollCard.classList.add(`ending-rank-${endingType}`);
    }

    // 1. 到達演出エフェクト
    renderEndingEffects(endingType);

    // 2. 結果サマリー（帳場総括）
    if (dom.endingWatermark) dom.endingWatermark.textContent = endingMeta.watermark || "帳";
    if (dom.endingRankBadge) dom.endingRankBadge.textContent = endingMeta.rankLabel;
    if (dom.endingSealStamp) dom.endingSealStamp.textContent = endingMeta.sealText;
    if (dom.endingTitle) dom.endingTitle.textContent = endingMeta.title;
    if (dom.endingDescription) dom.endingDescription.textContent = endingMeta.description;

    // 最終スコア表示：「最終評判：★×○」「最終雅：◆×○」「おもてなし成功数：○ / 15室」
    if (dom.endingScoreRep) {
      dom.endingScoreRep.textContent = `★×${displayRep}`;
    }
    if (dom.endingScoreRepStars) {
      const maxRep = DATA.config.maxReputation || 5;
      dom.endingScoreRepStars.textContent =
        "★".repeat(Math.max(0, displayRep)) + "☆".repeat(Math.max(0, maxRep - displayRep));
    }

    if (dom.endingScoreSpirit) {
      dom.endingScoreSpirit.textContent = `◆×${displaySpi}`;
    }
    if (dom.endingScoreSpiritGems) {
      const maxSpi = DATA.config.maxSpirit || 5;
      dom.endingScoreSpiritGems.textContent =
        "◆".repeat(Math.max(0, displaySpi)) + "◇".repeat(Math.max(0, maxSpi - displaySpi));
    }

    if (dom.endingScoreRooms) {
      dom.endingScoreRooms.textContent = `${displayRooms} / ${maxRooms}室`;
    }
    if (dom.endingScoreRoomsSub) {
      dom.endingScoreRoomsSub.textContent =
        endingType === "bad"
          ? `${NIGHT_LABELS[state.night - 1] || `第${state.night}夜`}にて営業終了`
          : `全五夜 完遂（合計値：${displayRep + displaySpi} / 10）`;
    }

    // 3. 今宵の殊勲（MVPキャスト表示枠＆一言ネギライ台詞）
    if (dom.endingMvpCard) {
      dom.endingMvpCard.classList.remove("has-loaded-img");
      dom.endingMvpCard.style.background = `radial-gradient(circle at 50% 42%, ${mvpCast.accentColor}77, #0d0c12 88%)`;
      const imgHTML = buildCardImageHTML(mvpCast.imagePath, mvpCast.fullName);
      dom.endingMvpCard.innerHTML = `
        <span class="ending-mvp-card-tag">今宵の殊勲</span>
        ${imgHTML}
        <span class="ending-mvp-kanji">${escapeHtml(mvpCast.kanjiWatermark)}</span>
        <span class="ending-mvp-card-caption">${escapeHtml(mvpCast.fullName)}</span>
      `;
    }

    if (dom.endingMvpTitle) {
      dom.endingMvpTitle.textContent = `今宵の殊勲：${mvpCast.fullName}（おもてなし成功 ${mvpSuccessCount}回）`;
    }
    if (dom.endingMvpSpeaker) {
      dom.endingMvpSpeaker.textContent = `【${mvpCast.fullName}からの労い】`;
    }
    if (dom.endingMvpQuote) {
      const quoteText =
        mvpCast.endingQuotes?.[endingType] ||
        mvpCast.quote ||
        "「今宵の帳場もお疲れ様。また次の夜もよろしく頼んだよ。」";
      dom.endingMvpQuote.textContent = quoteText;
    }

    // 4. アクションボタン（リトライ ＆ ガチャ ＆ Xで呟く）
    if (dom.btnEndingRetry) {
      dom.btnEndingRetry.onclick = () => {
        dom.endingModal.classList.add("hidden");
        initGame();
      };
    }

    if (dom.btnEndingShare) {
      dom.btnEndingShare.onclick = () => {
        const diffMeta = getDifficultyMeta();
        const shareLines = [
          `【逢曲時 帳場録 ― 帳場日報 ―】`,
          `難易度：${diffMeta.label} ／ 到達結末：${endingMeta.title}（${endingMeta.rankLabel}）`,
          `最終評判：★×${displayRep} ／ 最終雅：◆×${displaySpi}`,
          `おもてなし成功数：${displayRooms} / ${maxRooms}室`,
          `👑今宵の殊勲：${mvpCast.fullName}（おもてなし成功 ${mvpSuccessCount}回）`,
          `${mvpCast.endingQuotes?.[endingType] || ""}`,
          `#逢曲時 #逢曲時帳場録`
        ];
        const shareUrl = getGameShareUrl();
        const tweetIntent = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
          shareLines.join("\n")
        )}&url=${encodeURIComponent(shareUrl)}`;
        window.open(tweetIntent, "_blank", "noopener,noreferrer");
      };
    }

    dom.endingModal?.classList.remove("hidden");
  }

  /* ==========================================================================
     ユーティリティ＆ログ出力
     ========================================================================== */
  function addLog(message, className = "") {
    if (!dom.gameLog) return;
    const div = document.createElement("div");
    div.className = `log-entry ${className}`;
    div.textContent = message;
    dom.gameLog.prepend(div);
    while (dom.gameLog.childElementCount > MAX_LOG_ENTRIES) {
      dom.gameLog.lastElementChild.remove();
    }
  }

  /**
   * 共有用のゲームURL。debug などのクエリは含めない。
   * index.html / mobile.html で開いていても、公開時のディレクトリURLに揃える。
   */
  function getGameShareUrl() {
    const url = new URL(window.location.href);
    url.search = "";
    url.hash = "";
    url.pathname = url.pathname.replace(/(?:index|mobile)\.html$/i, "");
    return url.toString();
  }

  /**
   * 既知の失敗パスは img を出さない。onload / onerror は文書のキャプチャリスナーで受ける。
   */
  function buildCardImageHTML(imagePath, alt) {
    const safeImg = (imagePath || "").trim();
    if (!safeImg || failedImageSrcs.has(safeImg)) return "";
    return `<img src="${escapeHtml(safeImg)}" alt="${escapeHtml(alt)}" class="card-real-img" decoding="async" loading="lazy" draggable="false">`;
  }

  function formatStake(stakeObj, isReward) {
    const parts = [];
    if (stakeObj.reputation) {
      const sign = stakeObj.reputation > 0 ? "+" : "";
      parts.push(`評判${sign}${stakeObj.reputation}`);
    }
    if (stakeObj.spirit) {
      const sign = stakeObj.spirit > 0 ? "+" : "";
      parts.push(`雅${sign}${stakeObj.spirit}`);
    }
    return parts.length > 0 ? parts.join(" / ") : isReward ? "変動なし" : "ペナルティなし";
  }

  function formatDeltaText(deltaRep, deltaSpi) {
    const items = [];
    if (deltaRep !== 0) {
      items.push(`評判${deltaRep > 0 ? "+" : ""}${deltaRep}`);
    }
    if (deltaSpi !== 0) {
      items.push(`雅${deltaSpi > 0 ? "+" : ""}${deltaSpi}`);
    }
    return items.length > 0 ? `（${items.join("、")}）` : "（変動なし）";
  }

  function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }

  function triggerAnimClass(element, className) {
    element.classList.remove(className);
    void element.offsetWidth;
    element.classList.add(className);
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ==========================================================================
     背景Canvas演出（彼岸花の花弁・八つ槌車の金灯・迷い人の蒼き魂火）
     ========================================================================== */
  function initBackgroundParticles() {
    const canvas = dom.bgCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    window.addEventListener("resize", () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    const particles = [];
    const reduceMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const count = reduceMotion ? 0 : isMobileLayout ? 12 : 38;
    if (count === 0) return;

    // 放射グラデーションは位置が変わるたびに作り直さず、粒子ごとに一度だけ描いて使い回す
    function makeGlowSprite(type, radius, alpha) {
      const glowR = type === "goldfire" ? radius * 4.2 : radius * 4;
      const size = Math.ceil(glowR * 2 + 2);
      const off = document.createElement("canvas");
      off.width = size;
      off.height = size;
      const g = off.getContext("2d");
      const cx = size / 2;
      const grad = g.createRadialGradient(cx, cx, 0, cx, cx, glowR);
      if (type === "goldfire") {
        grad.addColorStop(0, `rgba(212, 175, 55, ${alpha})`);
        grad.addColorStop(0.5, `rgba(201, 42, 42, ${alpha * 0.35})`);
        grad.addColorStop(1, "rgba(10, 10, 10, 0)");
      } else {
        grad.addColorStop(0, `rgba(140, 210, 255, ${alpha * 0.85})`);
        grad.addColorStop(0.5, `rgba(80, 130, 210, ${alpha * 0.3})`);
        grad.addColorStop(1, "rgba(10, 10, 10, 0)");
      }
      g.fillStyle = grad;
      g.beginPath();
      g.arc(cx, cx, glowR, 0, Math.PI * 2);
      g.fill();
      return off;
    }

    for (let i = 0; i < count; i++) {
      const mod = i % 3;
      const type = mod === 0 ? "petal" : mod === 1 ? "goldfire" : "soulfire";
      const radius = type === "petal" ? 3 + Math.random() * 3.5 : 2 + Math.random() * 4;
      const alpha = 0.25 + Math.random() * 0.48;
      particles.push({
        type,
        x: Math.random() * width,
        y: Math.random() * height,
        r: radius,
        vx: (Math.random() - 0.5) * 0.38,
        vy: type === "petal" ? 0.32 + Math.random() * 0.5 : -(0.18 + Math.random() * 0.42),
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.02,
        alpha,
        sprite: type === "petal" ? null : makeGlowSprite(type, radius, alpha)
      });
    }

    let loopOn = false;

    function animate() {
      if (document.hidden) {
        loopOn = false;
        return;
      }
      loopOn = true;
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.angle += p.spin;
        p.x += p.vx + Math.sin(p.angle) * 0.24;
        p.y += p.vy;

        if (p.y < -20) p.y = height + 20;
        if (p.y > height + 20) p.y = -20;
        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;

        if (p.sprite) {
          ctx.drawImage(p.sprite, p.x - p.sprite.width / 2, p.y - p.sprite.height / 2);
        } else {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.fillStyle = `rgba(201, 24, 42, ${p.alpha * 0.9})`;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r * 1.45, p.r * 0.52, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      requestAnimationFrame(animate);
    }

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && !loopOn) animate();
    });

    animate();
  }

  /* ==========================================================================
     開帳の要点（初回だけ自動、手引ボタンからいつでも）
     ========================================================================== */
  function tutorialSteps() {
    const place = isMobileLayout
      ? "下の手札をタップして選び、置きたいお座敷をタップします。横に滑らすと、ほかの誘魅が見えます。合わなければ「外す」か「戻す」でやり直せます。"
      : "手札をドラッグして座敷へ置くか、クリックで選んでから座敷をクリックします。合わなければ「外す」か「配置を戻す」でやり直せます。";
    return [
      {
        label: "壱",
        title: "座敷の要求に誘魅を合わせる",
        body: "毎夜、3つのお座敷へ迷い人が来ます。客人の【話術】【神楽】【座興】を、誘魅の同じ能力で満たすと神楽成就です。お座敷の得意は+1、その座敷と相性の誘魅ならさらに+1（合わせて+2）、帳場頭・にゃるを置くと得意が+3になります。"
      },
      {
        label: "弐",
        title: "手札から配置する",
        body: place
      },
      {
        label: "参",
        title: "呼び鈴は一夜に一度",
        body: "手札が合わない夜は、雅を1つ払って、まだ置いていない手札だけを山札から引き直せます。同じ夜にもう一度は鳴らせません。雅が1以下のときは使えません。女将・常世を置くときも雅を1使います（外せば戻ります。雅が1以下のときは置けません）。使ったあと2夜は、標準でも易しいでも疲労で全能力-2です。易しいは誘魅を変えず、客人の要求を1下げ（最低1）、失敗時の評判と雅の減少を1和らげます。"
      },
      {
        label: "肆",
        title: "評判と雅、五夜の結末",
        body: "評判は3、雅は4から始まり、どちらも最大は5です。どちらかが0になると帳場は閉じ、悪い結末になります。五夜を終え、評判と雅の合計が8以上なら極上の夜、8未満ならいつもの夜です。どちらの完遂でも、誘魅を招く権利を1つ得ます。悪い結末では得られません。"
      }
    ];
  }

  function readTutorialSeen() {
    return Boolean(playerSave.tutorialSeen);
  }

  function writeTutorialSeen() {
    playerSave.tutorialSeen = true;
    persistSave();
  }

  let tutorialIndex = 0;
  let tutorialNodes = null;

  function ensureTutorial() {
    if (tutorialNodes) return tutorialNodes;
    const root = document.createElement("div");
    root.id = "tutorial-modal";
    root.className = "modal-backdrop hidden";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-label", "遊び方");
    root.innerHTML = `
      <div class="modal-card tutorial-card">
        <p class="modal-subtitle">― 開帳の要点 ―</p>
        <p class="tutorial-step-label" id="tutorial-step-label"></p>
        <h2 class="modal-title" id="tutorial-title"></h2>
        <p class="tutorial-body" id="tutorial-body"></p>
        <div class="tutorial-dots" id="tutorial-dots"></div>
        <div class="modal-actions tutorial-actions">
          <button type="button" class="btn-secondary" id="btn-tutorial-prev">戻る</button>
          <button type="button" class="btn-primary" id="btn-tutorial-next">次へ</button>
        </div>
        <button type="button" class="btn-secondary btn-tutorial-detail" id="btn-tutorial-detail">くわしい手引</button>
      </div>
    `;
    document.body.appendChild(root);
    const steps = tutorialSteps();
    const dots = root.querySelector("#tutorial-dots");
    steps.forEach((_, index) => {
      const dot = document.createElement("span");
      dot.className = "tutorial-dot";
      dot.dataset.index = String(index);
      dots.appendChild(dot);
    });
    tutorialNodes = {
      root,
      label: root.querySelector("#tutorial-step-label"),
      title: root.querySelector("#tutorial-title"),
      body: root.querySelector("#tutorial-body"),
      dots,
      prev: root.querySelector("#btn-tutorial-prev"),
      next: root.querySelector("#btn-tutorial-next"),
      detail: root.querySelector("#btn-tutorial-detail")
    };

    const paint = () => {
      const step = steps[tutorialIndex];
      tutorialNodes.label.textContent = `${step.label}　${tutorialIndex + 1} / ${steps.length}`;
      tutorialNodes.title.textContent = step.title;
      tutorialNodes.body.textContent = step.body;
      tutorialNodes.prev.disabled = tutorialIndex === 0;
      tutorialNodes.next.textContent = tutorialIndex === steps.length - 1 ? "帳場へ" : "次へ";
      tutorialNodes.dots.querySelectorAll(".tutorial-dot").forEach((dot, index) => {
        dot.classList.toggle("active", index === tutorialIndex);
      });
    };

    tutorialNodes.prev.addEventListener("click", () => {
      tutorialIndex = Math.max(0, tutorialIndex - 1);
      paint();
    });
    tutorialNodes.next.addEventListener("click", () => {
      if (tutorialIndex >= steps.length - 1) {
        closeTutorial();
        return;
      }
      tutorialIndex += 1;
      paint();
    });
    tutorialNodes.detail.addEventListener("click", () => {
      closeTutorial();
      dom.helpModal.classList.remove("hidden");
    });
    root.addEventListener("click", (event) => {
      if (event.target === root) closeTutorial();
    });
    tutorialNodes.paint = paint;
    return tutorialNodes;
  }

  function openTutorial() {
    const nodes = ensureTutorial();
    tutorialIndex = 0;
    nodes.paint();
    nodes.root.classList.remove("hidden");
  }

  function closeTutorial() {
    if (tutorialNodes) tutorialNodes.root.classList.add("hidden");
    writeTutorialSeen();
  }

  function maybeShowTutorial() {
    if (readTutorialSeen()) return;
    openTutorial();
  }

  /**
   * 手札の上で指を上下に動かしたときは、座敷エリアを縦に送る。
   * 横に動かしたときはカルーセルのスワイプのままにする。
   */
  function bindHandAxisLock() {
    const hand = dom.castHand;
    const rooms = document.querySelector(".mobile-rooms-section");
    if (!isMobileLayout || !hand || !rooms || hand.dataset.axisLock === "1") return;
    hand.dataset.axisLock = "1";

    let mode = "";
    let startX = 0;
    let startY = 0;
    let lastY = 0;

    const begin = (x, y) => {
      mode = "";
      startX = x;
      startY = y;
      lastY = y;
    };

    const move = (x, y, event) => {
      const dx = x - startX;
      const dy = y - startY;
      if (!mode) {
        if (Math.hypot(dx, dy) < 8) return;
        mode = Math.abs(dy) > Math.abs(dx) ? "y" : "x";
      }
      if (mode !== "y") return;
      if (event.cancelable) event.preventDefault();
      rooms.scrollTop += lastY - y;
      lastY = y;
    };

    hand.addEventListener(
      "touchstart",
      (event) => {
        if (event.touches.length !== 1) return;
        const touch = event.touches[0];
        begin(touch.clientX, touch.clientY);
      },
      { passive: true }
    );
    hand.addEventListener(
      "touchmove",
      (event) => {
        if (event.touches.length !== 1) return;
        const touch = event.touches[0];
        move(touch.clientX, touch.clientY, event);
      },
      { passive: false }
    );

    hand.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "touch") return;
      begin(event.clientX, event.clientY);
    });
    hand.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch") return;
      move(event.clientX, event.clientY, event);
    });
  }

  /* ==========================================================================
     山札編集・ガチャ・セーブの書き出し
     ========================================================================== */
  let deckDraft = [];
  let lastPull = null;
  let gachaReturnTo = "title";
  let collectionNodes = null;

  function statLine(cast) {
    return ["talk", "dance", "party"]
      .map((key) => {
        const meta = DATA.statsMeta[key];
        return `${meta.icon}${meta.name}${cast.stats[key]}`;
      })
      .join(" ");
  }

  function miniPortraitHTML(cast) {
    const img = buildCardImageHTML(cast.imagePath, cast.fullName);
    const fallbackName = (cast.imagePath || "").trim()
      ? ""
      : `<span class="cast-portrait-fallback-name">${escapeHtml(cast.name)}</span>`;
    return `
      <div class="mini-portrait" style="background: radial-gradient(circle at 50% 40%, ${cast.accentColor}88, #0d0c12 80%)">
        ${img}
        <span class="mini-portrait-kanji">${escapeHtml(cast.kanjiWatermark)}</span>
        ${fallbackName}
      </div>
    `;
  }

  function returnToTitle() {
    abortPendingFlow();
    dom.endingModal?.classList.add("hidden");
    dom.resultModal?.classList.add("hidden");
    dom.cutinOverlay?.classList.add("hidden");
    dom.helpModal?.classList.add("hidden");
    dom.introScreen?.classList.add("hidden");
    collectionNodes?.deck.classList.add("hidden");
    collectionNodes?.gacha.classList.add("hidden");
    dom.titleScreen?.classList.remove("hidden");
    document.documentElement.classList.remove("is-in-play");
    document.body.classList.remove("is-in-play");
    setBgmVolumeSmooth(BGM_VOLUME_TITLE, 400);
    refreshCollectionChrome();
  }

  function refreshCollectionChrome() {
    if (!dom.btnTitleGacha) return;
    const pulls = playerSave.gachaPulls || 0;
    dom.btnTitleGacha.textContent = pulls > 0 ? `🔔 誘魅を招く（${pulls}）` : "🔔 誘魅を招く";
  }

  function validateDraft(draft) {
    const filled = draft.filter(Boolean);
    const counts = countsIn(filled);
    const messages = [];
    if (filled.length !== DECK_SIZE) {
      messages.push(`山札はちょうど${DECK_SIZE}名にしてから保存できます（いま ${filled.length} 名）。`);
    }
    Object.entries(counts).forEach(([id, count]) => {
      const cast = castById(id);
      const name = cast ? cast.fullName : id;
      if ((playerSave.owned[id] || 0) < 1) {
        messages.push(`${name} は所持していません。`);
      }
      if (count > 1) {
        messages.push(`${name} は山札に1名までです。`);
      }
    });
    return { ok: messages.length === 0 && filled.length === DECK_SIZE, filled, messages };
  }

  function renderDeckEditor() {
    if (!collectionNodes) return;
    const counts = countsIn(deckDraft);
    collectionNodes.slots.innerHTML = deckDraft
      .map((id, index) => {
        if (!id) {
          return `<button type="button" class="deck-slot deck-slot-empty" disabled>空</button>`;
        }
        const cast = castById(id);
        if (!cast) {
          return `<button type="button" class="deck-slot" data-remove-slot="${index}">不明</button>`;
        }
        return `
          <button type="button" class="deck-slot" data-remove-slot="${index}" title="${escapeHtml(cast.fullName)} を外す">
            <span class="deck-slot-kanji">${escapeHtml(cast.kanjiWatermark)}</span>
            <span class="deck-slot-name">${escapeHtml(cast.name)}</span>
          </button>
        `;
      })
      .join("");

    const ownedCards = DATA.casts.filter((cast) => (playerSave.owned[cast.id] || 0) > 0);
    const locked = DATA.casts.filter((cast) => isPullableGachaCast(cast) && (playerSave.owned[cast.id] || 0) <= 0);
    const cardsHTML = ownedCards
      .map((cast) => {
        const owned = playerSave.owned[cast.id] || 0;
        const inDeck = counts[cast.id] || 0;
        const canAdd = inDeck < 1 && deckDraft.some((slot) => !slot);
        const canRemove = inDeck > 0;
        const countLabel = owned > 1
          ? `所持 ${owned}（山札は1名まで、いま ${inDeck} 名）`
          : `所持 ${owned} ／ 山札 ${inDeck} 名`;
        return `
          <article class="owned-card">
            ${miniPortraitHTML(cast)}
            <div class="owned-card-body">
              <h3 class="owned-card-name">${escapeHtml(cast.fullName)}</h3>
              <p class="owned-card-stats">${escapeHtml(statLine(cast))}</p>
              <p class="owned-card-trait"><strong>【${escapeHtml(cast.traitName)}】</strong> ${escapeHtml(cast.traitDesc)}</p>
              <p class="owned-card-count">${escapeHtml(countLabel)}</p>
            </div>
            <div class="owned-card-actions">
              <button type="button" class="btn-secondary" data-add-cast="${escapeHtml(cast.id)}" ${canAdd ? "" : "disabled"}>加える</button>
              <button type="button" class="btn-secondary" data-remove-cast="${escapeHtml(cast.id)}" ${canRemove ? "" : "disabled"}>外す</button>
            </div>
          </article>
        `;
      })
      .join("");
    const lockedHTML = locked
      .map(
        (cast) => `
          <article class="owned-card owned-card-locked">
            ${miniPortraitHTML(cast)}
            <div class="owned-card-body">
              <h3 class="owned-card-name">${escapeHtml(cast.fullName)}</h3>
              <p class="owned-card-stats">${escapeHtml(statLine(cast))}</p>
              <p class="owned-card-trait">未所持。五夜を守り抜くと、誘魅を招く画面で出ることがあります。</p>
            </div>
          </article>
        `
      )
      .join("");
    collectionNodes.owned.innerHTML = cardsHTML + lockedHTML;

    const check = validateDraft(deckDraft);
    collectionNodes.validation.textContent = check.ok
      ? "10名そろっています。この山札を保存できます。"
      : check.messages.join("");
    collectionNodes.validation.classList.toggle("is-ok", check.ok);
    collectionNodes.save.disabled = !check.ok;
  }

  function renderGachaScreen() {
    if (!collectionNodes) return;
    const pulls = playerSave.gachaPulls || 0;
    collectionNodes.pullCount.textContent = `招く権利：${pulls} 回 ／ 守り抜いた夜：${playerSave.clearCount || 0}`;
    collectionNodes.pull.disabled = pulls <= 0;
    collectionNodes.pull.textContent = pulls > 0 ? "🔔 女中を招く" : "🔔 権利がありません";
    if (collectionNodes.gachaPassword) {
      if (lastPull && window.OUMAGA_PASSWORD) {
        collectionNodes.gachaPasswordDisplay.textContent = window.OUMAGA_PASSWORD.encodeSavePassword(playerSave);
        collectionNodes.gachaPassword.classList.remove("is-hidden");
      } else {
        collectionNodes.gachaPassword.classList.add("is-hidden");
      }
    }
    if (!lastPull) {
      if (collectionNodes.gachaShare) {
        collectionNodes.gachaShare.classList.add("is-hidden");
      }
      collectionNodes.result.innerHTML = pulls > 0
        ? `<p class="gacha-result-empty">権利を1つ使って、女中を1名招きます。</p>`
        : `<p class="gacha-result-empty">五夜を、評判と雅が残ったまま終えると権利を1つ得ます。悪い結末では得られません。</p>`;
      return;
    }
    const cast = castById(lastPull.castId);
    if (!cast) {
      if (collectionNodes.gachaShare) {
        collectionNodes.gachaShare.classList.add("is-hidden");
      }
      return;
    }
    if (collectionNodes.gachaShare) {
      collectionNodes.gachaShare.classList.remove("is-hidden");
    }
    collectionNodes.result.innerHTML = `
      <article class="gacha-result-card">
        ${miniPortraitHTML(cast)}
        <div>
          <h3 class="owned-card-name">${escapeHtml(cast.fullName)}</h3>
          <p class="owned-card-stats">${escapeHtml(statLine(cast))}</p>
          <p class="owned-card-trait"><strong>【${escapeHtml(cast.traitName)}】</strong> ${escapeHtml(cast.traitDesc)}</p>
        </div>
      </article>
    `;
  }

  function setTransferStatus(message) {
    if (collectionNodes) collectionNodes.transferStatus.textContent = message;
  }

  function showDeckPassword() {
    if (!collectionNodes || !window.OUMAGA_PASSWORD) return;
    collectionNodes.passwordDisplay.textContent = window.OUMAGA_PASSWORD.encodeSavePassword(playerSave);
    collectionNodes.passwordReveal.classList.remove("is-hidden");
  }

  async function copyPasswordText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      return false;
    }
  }

  function ensureCollectionScreens() {
    if (collectionNodes) return collectionNodes;
    const deck = document.createElement("section");
    deck.id = "deck-screen";
    deck.className = "screen-overlay collection-screen hidden";
    deck.setAttribute("role", "dialog");
    deck.setAttribute("aria-modal", "true");
    deck.setAttribute("aria-label", "山札を組む");
    deck.innerHTML = `
      <div class="collection-card">
        <header class="collection-header">
          <p class="modal-subtitle">― 帳場の山札 ―</p>
          <h2 class="modal-title">山札を組む</h2>
          <p class="collection-lead">所持している誘魅から、ちょうど10名の山札を組みます。同じ誘魅は1名までです。所持が重なっても、山札に入れるのは1名です。</p>
        </header>
        <div class="deck-slots" id="deck-slots"></div>
        <p id="deck-validation" class="deck-validation" role="status"></p>
        <div class="collection-actions">
          <button type="button" class="btn-primary" id="btn-deck-save">この山札で保存</button>
          <button type="button" class="btn-secondary" id="btn-deck-reset">初期の山札</button>
          <button type="button" class="btn-secondary" id="btn-deck-back">タイトルへ戻る</button>
        </div>
        <h3 class="collection-subhead">所持している誘魅</h3>
        <div id="owned-list" class="owned-list"></div>
        <section class="save-transfer" aria-label="セーブの控え">
          <h3 class="collection-subhead">セーブの控え</h3>
          <p class="collection-lead">遊んだ記録は、このブラウザの中に JSON 一つで残します。Safari などは保存領域を消すことがあるので、書き出して控えてください。</p>
          <div class="collection-actions">
            <button type="button" class="btn-secondary" id="btn-save-copy">JSONを表示してコピー</button>
            <button type="button" class="btn-secondary" id="btn-save-download">ファイルで書き出す</button>
          </div>
          <textarea id="save-import-text" class="save-import-text" rows="5" spellcheck="false" placeholder="ここにセーブの JSON を貼り付け"></textarea>
          <div class="collection-actions">
            <button type="button" class="btn-secondary" id="btn-save-import-text">貼り付けた JSON を読み込む</button>
            <label class="btn-secondary file-label" for="save-import-file">ファイルを読み込む
              <input type="file" id="save-import-file" accept="application/json,.json">
            </label>
          </div>
          <p id="save-transfer-status" class="deck-validation" role="status"></p>
          <h3 class="collection-subhead">パスワード</h3>
          <p class="collection-lead">短いパスワードでも記録を控えられます。空白やハイフンは、入れても入れなくても同じです。</p>
          <div class="collection-actions">
            <button type="button" class="btn-secondary" id="btn-password-show">パスワードを表示</button>
          </div>
          <div id="password-reveal" class="password-reveal is-hidden">
            <p id="password-display" class="password-code"></p>
            <button type="button" class="btn-secondary" id="btn-password-copy">コピー</button>
          </div>
          <input id="password-input" class="password-input" type="text" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="パスワードを入力">
          <div class="collection-actions">
            <button type="button" class="btn-secondary" id="btn-password-restore">パスワードで復元</button>
          </div>
        </section>
      </div>
    `;

    const gacha = document.createElement("section");
    gacha.id = "gacha-screen";
    gacha.className = "screen-overlay collection-screen hidden";
    gacha.setAttribute("role", "dialog");
    gacha.setAttribute("aria-modal", "true");
    gacha.setAttribute("aria-label", "誘魅を招く");
    gacha.innerHTML = `
      <div class="collection-card gacha-card">
        <header class="collection-header">
          <p class="modal-subtitle">― 狭間より招く ―</p>
          <h2 class="modal-title">誘魅を招く</h2>
          <p class="collection-lead" id="gacha-lead">狭間の向こうから、女中がひとり訪れます。誰が来るかは、招くまで分かりません。</p>
          <p class="gacha-pull-count" id="gacha-pull-count"></p>
        </header>
        <div id="gacha-result" class="gacha-result" aria-live="polite"></div>
        <div id="gacha-password" class="password-reveal is-hidden">
          <p class="collection-lead">いまの記録のパスワード</p>
          <p id="gacha-password-display" class="password-code"></p>
          <button type="button" class="btn-secondary" id="btn-gacha-password-copy">コピー</button>
          <p id="gacha-password-status" class="deck-validation" role="status"></p>
        </div>
        <div class="collection-actions">
          <button type="button" class="btn-primary" id="btn-gacha-pull">🔔 女中を招く</button>
          <button type="button" class="btn-x-share is-hidden" id="btn-gacha-share">
            <span class="x-logo" aria-hidden="true">𝕏</span> 招いた誘魅をXで呟く
          </button>
          <button type="button" class="btn-secondary" id="btn-gacha-back">戻る</button>
        </div>
      </div>
    `;
    document.body.appendChild(deck);
    document.body.appendChild(gacha);

    collectionNodes = {
      deck,
      gacha,
      slots: deck.querySelector("#deck-slots"),
      owned: deck.querySelector("#owned-list"),
      validation: deck.querySelector("#deck-validation"),
      save: deck.querySelector("#btn-deck-save"),
      transferStatus: deck.querySelector("#save-transfer-status"),
      importText: deck.querySelector("#save-import-text"),
      passwordReveal: deck.querySelector("#password-reveal"),
      passwordDisplay: deck.querySelector("#password-display"),
      passwordInput: deck.querySelector("#password-input"),
      gachaPassword: gacha.querySelector("#gacha-password"),
      gachaPasswordDisplay: gacha.querySelector("#gacha-password-display"),
      pullCount: gacha.querySelector("#gacha-pull-count"),
      result: gacha.querySelector("#gacha-result"),
      pull: gacha.querySelector("#btn-gacha-pull"),
      gachaShare: gacha.querySelector("#btn-gacha-share")
    };

    deck.addEventListener("click", (event) => {
      const addBtn = event.target.closest("[data-add-cast]");
      if (addBtn && !addBtn.disabled) {
        const id = addBtn.getAttribute("data-add-cast");
        const counts = countsIn(deckDraft);
        if ((counts[id] || 0) >= 1 || (playerSave.owned[id] || 0) < 1) return;
        const hole = deckDraft.findIndex((slot) => !slot);
        if (hole === -1) {
          collectionNodes.validation.textContent = "空いている席がありません。山札の名札を押すか「外す」で一人外してください。";
          collectionNodes.validation.classList.remove("is-ok");
          return;
        }
        deckDraft[hole] = id;
        renderDeckEditor();
        return;
      }
      const removeCast = event.target.closest("[data-remove-cast]");
      if (removeCast && !removeCast.disabled) {
        const id = removeCast.getAttribute("data-remove-cast");
        for (let i = deckDraft.length - 1; i >= 0; i--) {
          if (deckDraft[i] === id) {
            deckDraft[i] = null;
            break;
          }
        }
        renderDeckEditor();
        return;
      }
      const removeSlot = event.target.closest("[data-remove-slot]");
      if (removeSlot) {
        const index = Number(removeSlot.getAttribute("data-remove-slot"));
        if (Number.isInteger(index) && deckDraft[index]) {
          deckDraft[index] = null;
          renderDeckEditor();
        }
      }
    });

    deck.querySelector("#btn-deck-save").addEventListener("click", () => {
      const check = validateDraft(deckDraft);
      if (!check.ok) {
        renderDeckEditor();
        return;
      }
      playerSave.deck = check.filled.slice();
      const stored = persistSave();
      rebuildSessionDeck();
      showDeckPassword();
      setTransferStatus(stored ? "山札を保存しました。パスワードも下に出しています。" : "このブラウザには保存できませんでした。書き出して控えてください。");
      renderDeckEditor();
    });

    deck.querySelector("#btn-deck-reset").addEventListener("click", () => {
      deckDraft = defaultDeck().slice();
      renderDeckEditor();
      setTransferStatus("初期の10名に戻しました。保存するまでプレイには反映されません。");
    });

    deck.querySelector("#btn-deck-back").addEventListener("click", () => {
      deck.classList.add("hidden");
    });

    deck.querySelector("#btn-save-copy").addEventListener("click", async () => {
      const text = exportSaveText();
      collectionNodes.importText.value = text;
      try {
        await navigator.clipboard.writeText(text);
        setTransferStatus("JSONをコピーしました。下の欄にも出しています。");
      } catch (err) {
        collectionNodes.importText.focus();
        collectionNodes.importText.select();
        setTransferStatus("コピーは端末に拒否されました。下の欄を選択してコピーしてください。");
      }
    });

    deck.querySelector("#btn-save-download").addEventListener("click", () => {
      const text = exportSaveText();
      collectionNodes.importText.value = text;
      const blob = new Blob([text], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "oumagatoki-save.json";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setTransferStatus("oumagatoki-save.json を書き出しました。下の欄にも同じ JSON を出しています。");
    });

    deck.querySelector("#btn-save-import-text").addEventListener("click", () => {
      setTransferStatus(applyImportedSave(collectionNodes.importText.value));
    });

    deck.querySelector("#save-import-file").addEventListener("change", (event) => {
      const file = event.target.files && event.target.files[0];
      event.target.value = "";
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        setTransferStatus(applyImportedSave(String(reader.result || "")));
      };
      reader.onerror = () => {
        setTransferStatus("ファイルを読めませんでした。");
      };
      reader.readAsText(file);
    });

    deck.querySelector("#btn-password-show").addEventListener("click", () => {
      showDeckPassword();
      setTransferStatus("パスワードを表示しました。コピーして控えてください。");
    });

    deck.querySelector("#btn-password-copy").addEventListener("click", async () => {
      const text = collectionNodes.passwordDisplay.textContent || "";
      if (!text) return;
      const copied = await copyPasswordText(text);
      setTransferStatus(copied ? "パスワードをコピーしました。" : "コピーは端末に拒否されました。パスワードを選択してコピーしてください。");
    });

    deck.querySelector("#btn-password-restore").addEventListener("click", () => {
      const codec = window.OUMAGA_PASSWORD;
      const decoded = codec ? codec.decodeSavePassword(collectionNodes.passwordInput.value) : null;
      if (!decoded) {
        setTransferStatus("パスワードが正しくありません");
        return;
      }
      if (!window.confirm("このパスワードで、いまの記録を上書きしますか？")) return;
      const normalized = codec.normalizePasswordSave(decoded);
      playerSave = sanitizeSave({
        version: SAVE_VERSION,
        owned: normalized.owned,
        deck: normalized.deck,
        gachaPulls: normalized.gachaPulls,
        clearCount: normalized.clearCount,
        tutorialSeen: normalized.tutorialSeen
      });
      const stored = persistSave();
      rebuildSessionDeck();
      deckDraft = playerSave.deck.slice();
      while (deckDraft.length < DECK_SIZE) deckDraft.push(null);
      lastPull = null;
      refreshCollectionChrome();
      renderDeckEditor();
      renderGachaScreen();
      showDeckPassword();
      setTransferStatus(stored ? "パスワードから記録を復元しました。" : "復元しましたが、このブラウザには保存できませんでした。");
    });

    gacha.querySelector("#btn-gacha-pull").addEventListener("click", () => {
      const pulled = pullGachaOnce();
      if (!pulled) {
        renderGachaScreen();
        return;
      }
      lastPull = pulled;
      renderGachaScreen();
      refreshCollectionChrome();
      if (dom.btnEndingGacha && !dom.btnEndingGacha.classList.contains("is-hidden")) {
        dom.btnEndingGacha.textContent = `🔔 誘魅を招く（${playerSave.gachaPulls}）`;
      }
    });

    gacha.querySelector("#btn-gacha-share").addEventListener("click", () => {
      if (!lastPull) return;
      const cast = castById(lastPull.castId);
      if (!cast) return;
      const shareLines = [
        `【逢曲時 帳場録 ― 誘魅を招く ―】`,
        `狭間の向こうから「${cast.fullName}」を招きました！`,
        cast.quote ? `${cast.quote}` : "",
        `#逢曲時 #逢曲時帳場録`
      ].filter(Boolean);
      const shareUrl = getGameShareUrl();
      const tweetIntent = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
        shareLines.join("\n")
      )}&url=${encodeURIComponent(shareUrl)}`;
      window.open(tweetIntent, "_blank", "noopener,noreferrer");
    });

    gacha.querySelector("#btn-gacha-back").addEventListener("click", () => {
      gacha.classList.add("hidden");
      refreshCollectionChrome();
    });

    gacha.querySelector("#btn-gacha-password-copy").addEventListener("click", async () => {
      const text = collectionNodes.gachaPasswordDisplay.textContent || "";
      const status = gacha.querySelector("#gacha-password-status");
      if (!text) return;
      const copied = await copyPasswordText(text);
      if (status) {
        status.textContent = copied ? "パスワードをコピーしました。" : "コピーは端末に拒否されました。パスワードを選択してコピーしてください。";
      }
    });

    return collectionNodes;
  }

  function applyImportedSave(text) {
    let parsed = null;
    try {
      parsed = JSON.parse(text);
    } catch (err) {
      return "JSONとして読めませんでした。控えの中身を確認してください。";
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return "セーブの形が違います。オブジェクトの JSON を貼ってください。";
    }
    playerSave = migrateSave(parsed);
    if (!playerSave.tutorialSeen && readLegacyTutorial()) {
      playerSave.tutorialSeen = true;
    }
    const stored = persistSave();
    rebuildSessionDeck();
    deckDraft = playerSave.deck.slice();
    while (deckDraft.length < DECK_SIZE) deckDraft.push(null);
    lastPull = null;
    refreshCollectionChrome();
    renderDeckEditor();
    renderGachaScreen();
    if (!stored) return "読み込みましたが、このブラウザには保存できませんでした。";
    return "セーブを読み込みました。山札は10名、初期の女中は1枚を下回らないよう整えています。";
  }

  function openDeckScreen() {
    ensureCollectionScreens();
    deckDraft = playerSave.deck.slice();
    while (deckDraft.length < DECK_SIZE) deckDraft.push(null);
    deckDraft = deckDraft.slice(0, DECK_SIZE);
    renderDeckEditor();
    collectionNodes.deck.classList.remove("hidden");
    collectionNodes.deck.scrollTop = 0;
    const card = collectionNodes.deck.querySelector(".collection-card");
    if (card) card.scrollTop = 0;
  }

  function openGacha(returnTo) {
    gachaReturnTo = returnTo === "ending" ? "ending" : "title";
    lastPull = null;
    ensureCollectionScreens();
    const back = collectionNodes.gacha.querySelector("#btn-gacha-back");
    if (back) back.textContent = gachaReturnTo === "ending" ? "帳場日報へ戻る" : "タイトルへ戻る";
    renderGachaScreen();
    collectionNodes.gacha.classList.remove("hidden");
    collectionNodes.gacha.scrollTop = 0;
    const card = collectionNodes.gacha.querySelector(".collection-card");
    if (card) card.scrollTop = 0;
  }

  /* ==========================================================================
     イベントリスナー登録＆起動
     ========================================================================== */
  if (dom.btnBellRedraw) {
    dom.btnBellRedraw.addEventListener("click", useBellRedraw);
  }
  dom.btnClearAssign.addEventListener("click", clearAllAssignments);
  dom.btnResolveNight.addEventListener("click", resolveNight);

  dom.btnHelp.addEventListener("click", () => {
    openTutorial();
  });

  dom.btnCloseHelp.addEventListener("click", () => {
    dom.helpModal.classList.add("hidden");
  });

  dom.helpModal.addEventListener("click", (e) => {
    if (e.target === dom.helpModal) {
      dom.helpModal.classList.add("hidden");
    }
  });

  // BGMオン／オフ切り替えボタン
  if (dom.btnBgmToggle && dom.bgmPlayer) {
    dom.btnBgmToggle.addEventListener("click", () => {
      const audio = dom.bgmPlayer;
      if (audio.paused) {
        audio.muted = false;
        audio.play().finally(updateBgmButtonUI);
      } else {
        audio.muted = !audio.muted;
        updateBgmButtonUI();
      }
    });
  }

  // タイトル画面 → 遊び方説明画面 → ゲーム本編開始の画面遷移
  if (dom.btnTitleDeck) {
    dom.btnTitleDeck.addEventListener("click", openDeckScreen);
  }
  if (dom.btnTitleGacha) {
    dom.btnTitleGacha.addEventListener("click", () => openGacha("title"));
  }
  if (dom.btnEndingGacha) {
    dom.btnEndingGacha.addEventListener("click", () => openGacha("ending"));
  }
  if (dom.btnEndingTitle) {
    dom.btnEndingTitle.addEventListener("click", returnToTitle);
  }

  if (dom.btnTitleStart) {
    dom.btnTitleStart.addEventListener("click", () => {
      dom.titleScreen.classList.add("hidden");
      dom.introScreen.classList.remove("hidden");
      if (dom.bgmPlayer && dom.bgmPlayer.paused && !dom.bgmPlayer.muted) {
        dom.bgmPlayer.play().finally(updateBgmButtonUI);
      }
    });
  }

  if (dom.btnIntroBack) {
    dom.btnIntroBack.addEventListener("click", () => {
      dom.introScreen.classList.add("hidden");
      dom.titleScreen.classList.remove("hidden");
      setBgmVolumeSmooth(BGM_VOLUME_TITLE, 400);
    });
  }

  if (dom.btnIntroPlay) {
    dom.btnIntroPlay.addEventListener("click", () => {
      dom.introScreen.classList.add("hidden");
      if (dom.bgmPlayer && dom.bgmPlayer.paused && !dom.bgmPlayer.muted) {
        dom.bgmPlayer.play().finally(updateBgmButtonUI);
      }
      // ゲーム本編開始時にBGM音量を少し下げる
      setBgmVolumeSmooth(BGM_VOLUME_GAME, 700);
      initGame();
    });
  }

  // デバッグ確認用ショートカット（?debug=1 のときだけ表示）
  if (dom.debugEndingBar) {
    dom.debugEndingBar.classList.toggle("hidden", !debugEnabled);
    dom.debugEndingBar.setAttribute("aria-hidden", debugEnabled ? "false" : "true");
    dom.debugEndingBar.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-debug-ending]");
      if (!btn) return;
      const endingType = btn.dataset.debugEnding;
      if (endingType === "true" || endingType === "normal" || endingType === "bad") {
        showEndingScreen(endingType, { isDebug: true });
      }
    });
  }

  // PC版 / スマホ版の切替リンク。debug 指定中はそのフラグを引きつぐ
  document.querySelectorAll("[data-switch-view]").forEach((link) => {
    const target = link.getAttribute("data-switch-view");
    if (target === "mobile") {
      link.href = debugEnabled ? "mobile.html?debug=1" : "mobile.html";
    } else if (target === "pc") {
      const q = new URLSearchParams();
      q.set("view", "pc");
      if (debugEnabled) q.set("debug", "1");
      link.href = `index.html?${q.toString()}`;
    }
  });

  // 画像の成功・失敗は再描画で増える inline 属性ではなく、ここで一度だけ受ける
  document.addEventListener(
    "load",
    (event) => {
      const target = event.target;
      if (target && target.tagName === "IMG" && target.classList.contains("card-real-img")) {
        target.parentElement?.classList.add("has-loaded-img");
      }
    },
    true
  );
  document.addEventListener(
    "error",
    (event) => {
      const target = event.target;
      if (!target || target.tagName !== "IMG" || !target.classList.contains("card-real-img")) return;
      const src = target.getAttribute("src");
      if (src) failedImageSrcs.add(src);
      target.remove();
    },
    true
  );

  ensureCollectionScreens();
  refreshCollectionChrome();
  if (isPreviewLocation) {
    document.title = `（プレビュー）${document.title}`;
    const kicker = document.querySelector(".title-kicker");
    if (kicker) {
      kicker.textContent = "プレビュー ― 公開中の帳場録とはセーブが分かれています";
    }
  }
  document.querySelectorAll("[data-difficulty]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setDifficulty(btn.dataset.difficulty);
    });
  });
  updateDifficultyUI();
  bindVisualViewportHeight();
  bindHandAxisLock();
  initBackgroundParticles();
  tryStartBgm(BGM_VOLUME_TITLE);
  window.addEventListener("pageshow", () => {
    window.scrollTo(0, 0);
    document.querySelectorAll(".screen-overlay, .modal-backdrop").forEach((el) => {
      el.scrollTop = 0;
    });
  });
  // 本編の山札・画像読み込みは「帳場を開く」まで遅らせる（タイトル裏での二重初期化を避ける）
})();
