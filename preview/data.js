/**
 * 『逢曲時 帳場録（おうまがとき ちょうばろく）』データ定義ファイル
 * ― 彼岸旅館「逢曲時」おうまがとき 世界観準拠版 ―
 *
 * モチーフ世界観（https://oumagatoki.pages.dev/world）:
 * ・彼岸旅館「逢曲時（おうまがとき）」：現世と常世の狭間にある死者の店。様々な時代の死者や妖狐・鬼などのアヤカシが誘魅（女中・芸者）として集う。
 * ・目的：事故や病気、何かの拍子に魂が現世から離れて常世へ迷い込んでしまった人間達を、神楽（接客・舞・武芸・演奏）でもてなして魂を安定させ、竹林を割く坂“黄泉平坂（よもつひらさか）”から現世へ送り還すこと。
 * ・ヨモツヘグイ（黄泉戸喫）：おもてなし（鎮魂）に失敗したり悪霊の誘惑に呑まれたりすると、常世の飲食によって現世へ還れなくなり常世へ堕ちてしまう。
 * ・誘魅（いざなみ）：正式名称「誘魅巫女（いざなみのみこ）」。生前に罪を犯したり非業の死を遂げた人間や妖怪が贖罪のために変化した霊的存在。中には人間を魅了して黄泉国へ誘う悪霊もいる。
 * ・ヒガン石（ひがんせき）：誘魅が身に付ける宝石。魂の本質を映し、「善」に近い者は彼岸花のように紅く、「悪」に近い者は根の毒のように黒く染まる。
 * ・八つ槌車（やつづちぐるま）：女将・常世の生前の家の家紋。牛車の車輪と木製の槌をモチーフとし、提灯など随所にあしらわれる商売繁盛・幸運の紋。
 */

window.GAME_DATA = {
  // ゲーム基本設定（全5夜・山札から5枚ドロー）
  config: {
    maxNights: 5,
    handSize: 5,
    initialReputation: 3, // 宿の評判（八つ槌車の威信・0でゲームオーバー）
    maxReputation: 5,
    initialSpirit: 4,     // 神楽の雅（魂を鎮める霊威・0でゲームオーバー）
    maxSpirit: 5,
    bellSpiritCost: 1,    // 「帳場の呼び鈴（手札入替）」の消費する雅
    deckSize: 10,         // プレイヤーが組む山札の枚数（所持カードから）
    // 要求値5以上の単一要求（大旦那の神楽5、宿縁の客の座興5など）は、
    // その属性を底上げする座敷（bonusStat が一致する部屋）にだけ置く。
    // 得意属性の合わない座敷では誰も5に届かず、技量に関係なく評判を失う。
    // false にすると従来どおり座敷と無関係に抽選する（難易度切替用）。
    matchHighReqToRoom: true,
    defaultDifficulty: "normal",
    // 難易度は客人側だけを変える。誘魅の能力・特性は標準も易しいも同じ。
    // requirementOffset: 各要求値に足す（最低 requirementMin）。penaltyRelief: 失敗時の負の評判・雅を 0 方向へ寄せる幅。
    // fatigueEnabled: 常世などの使用後疲労。false のときだけ無効。
    difficulties: {
      normal: {
        id: "normal",
        label: "標準",
        shortLabel: "標準",
        desc: "客人の要求はそのまま。誘魅の能力は難易度で変わらない",
        requirementOffset: 0,
        penaltyRelief: 0,
        requirementMin: 1,
        fatigueEnabled: true
      },
      easy: {
        id: "easy",
        label: "易しい",
        shortLabel: "易しい",
        desc: "誘魅は標準と同じ。客人の要求を1下げる（最低1）。失敗したときの減少は標準と同じ",
        requirementOffset: -1,
        penaltyRelief: 0,
        requirementMin: 1,
        fatigueEnabled: true
      }
    }
  },

  // 属性（神楽のおもてなし3芸）の表示名とアイコン・色定義
  statsMeta: {
    talk: {
      id: "talk",
      name: "話術",
      icon: "💬",
      kanji: "話",
      color: "#3b7a9e",
      desc: "迷い込んだ人間の身の上話や未練に寄り添い、語らいの言霊で彷徨う魂を鎮める接客術"
    },
    dance: {
      id: "dance",
      name: "神楽",
      icon: "🪭",
      kanji: "神",
      color: "#c92a42",
      desc: "歌唱や舞・武芸・演奏など、本来は神を鎮めるための『神楽』によって迷い人の魂を安定させる芸事"
    },
    party: {
      id: "party",
      name: "座興",
      icon: "🍶",
      kanji: "興",
      color: "#d4af37",
      desc: "音曲や酌み交わしで座を沸かせ、ヨモツヘグイの闇に呑まれぬよう現世への活力を灯すおもてなし"
    }
  },

  // 客室データ（3部屋）
  rooms: [
    {
      id: "room_stage",
      name: "大広間・神楽舞台",
      reading: "おおひろま・かぐらぶたい",
      kanjiWatermark: "神",
      imagePath: "",
      themeColor: "#8b1e2f",
      bonusStat: "dance",
      bonusValue: 1,
      affinityCastId: "cast_haruka", // 芸者・ハルカ配置でさらに+1
      affinityBonusValue: 1,
      description: "八つ槌車の提灯と百目蝋燭が照らす檜舞台。迷い人の魂を鎮める神楽の調べや演目がひときわ冴え渡る。",
      bonusText: "座敷効果：🪭【神楽】+1（ハルカ:+2 / にゃる:+3）"
    },
    {
      id: "room_parlor",
      name: "竹林望む離れ座敷",
      reading: "ちくりんのぞむはなれざしき",
      kanjiWatermark: "語",
      imagePath: "",
      themeColor: "#2b5468",
      bonusStat: "talk",
      bonusValue: 1,
      affinityCastId: "cast_marin", // 女中・まりん配置でさらに+1
      affinityBonusValue: 1,
      description: "現世へ続く坂“黄泉平坂”の竹林を望む静謐な小座敷。迷い人の未練を解きほぐす語らいに最適。",
      bonusText: "座敷効果：💬【話術】+1（まりん:+2 / にゃる:+3）"
    },
    {
      id: "room_banquet",
      name: "彼岸月見の宴席",
      reading: "ひがんつきみのえんせき",
      kanjiWatermark: "盃",
      imagePath: "",
      themeColor: "#8c6923",
      bonusStat: "party",
      bonusValue: 1,
      affinityCastId: "cast_naraku", // 女中・ならく配置でさらに+1
      affinityBonusValue: 1,
      description: "紅き彼岸花と常世の満月を望む開放的な宴会場。奏楽と座興で迷い人の魂に熱気を灯す。",
      bonusText: "座敷効果：🍶【座興】+1（にゃる:+3）"
    }
  ],

  // 誘魅巫女。pool を書かない者は初期所持。pool: "gacha" は招き。gachaEnabled: false は台詞が入るまで対象外。
  // 画像が未完成の者は imagePath を空にする。新しい画像ファイルは置かない。
  casts: [
    {
      id: "cast_tokoyo",
      name: "常世",
      title: "女将",
      fullName: "女将・常世",
      kanjiWatermark: "常",
      imagePath: "image/tokoyo.png",
      accentColor: "#d4af37",
      isSpecialSSR: true,
      deploySpiritCost: 1,
      stats: {
        talk: 4,
        dance: 4,
        party: 4
      },
      fatigueTurns: 2,
      fatiguePenalty: 2,
      passiveType: "deploy_cost_spirit",
      traitName: "女将の威光",
      traitDesc: "配置時に『雅』を1消費（解除で返却／雅1以下は配置不可）。使用後2夜は疲労で全能力-2",
      cooldownTurns: 0,
      quote: "「彼岸旅館『逢曲時』へようこそ。迷いし貴方の魂を浄化する神楽、どうぞ見惚れて無事に現世へお還りなさいませ」",
      endingQuotes: {
        true: "「見事な采配だったね。今宵の逢曲時は、まさに極上の夢だったよ。」",
        normal: "「まずは五日間、お疲れ様。あんたのおかげで無事に暖簾を守れたよ。」",
        bad: "「おや、少しばかり座が白けてしまったようだね。次は頼んだよ。」"
      }
    },
    {
      id: "cast_haruka",
      name: "ハルカ",
      title: "芸者",
      fullName: "芸者・ハルカ",
      kanjiWatermark: "扇",
      imagePath: "image/haruka.png?v=20261201_1",
      accentColor: "#d63864",
      stats: {
        talk: 1,
        dance: 3,
        party: 1
      },
      passiveType: "room_affinity",
      traitName: "鎮魂の神楽",
      traitDesc: "「大広間・神楽舞台」に配置時、さらに【神楽】+1（計+2）",
      cooldownTurns: 0,
      quote: "「外から見てたよ～呼んでみて～！ 私の神楽で、揺らぐ魂をぴたりと鎮めてあげるね」",
      endingQuotes: {
        true: "「最高の舞台を用意してくれてありがとう！私の神楽、隅々まで届いたかしら？」",
        normal: "「ふぅ、いい汗かいたわね。また次の夜も、素敵なお座敷にしましょう！」",
        bad: "「あらら、まだ神楽を披露し足りないのに店じまい？次はもっと魅せてあげるわ！」"
      }
    },
    {
      id: "cast_naraku",
      name: "ならく",
      title: "獄門鬼女中",
      fullName: "女中・ならく",
      kanjiWatermark: "鬼",
      imagePath: "image/naraku.png?v=20261130_1",
      accentColor: "#d4942a",
      stats: {
        talk: 1,
        dance: 1,
        party: 4
      },
      passiveType: "banquet_gamble",
      traitName: "獄門の歓待",
      traitDesc: "「彼岸月見の宴席」で成功時『評判』+1（ただし失敗時は評判-1）",
      cooldownTurns: 0,
      quote: "「獄門の鬼、ならくじゃ。酒の肴はヒトの魂……くふふ、今宵は極上の宴席へご案内いたしましょう」",
      endingQuotes: {
        true: "「いやぁ、飲んだ飲んだ！客人もあんたも、今夜は最高の盛り上がりだったな！」",
        normal: "「まずまずの宴席だったな。ほら、仕事終わりだ、一杯付き合えよ！」",
        bad: "「ちっ、酒がまずくなるような空気になっちまったな。次はうまく回してくれよ？」"
      }
    },
    {
      id: "cast_marin",
      name: "まりん",
      title: "猫の誘魅",
      fullName: "女中・まりん",
      kanjiWatermark: "猫",
      imagePath: "image/marin.png?v=20261201_1",
      accentColor: "#3b7a9e",
      stats: {
        talk: 3,
        dance: 1,
        party: 1
      },
      passiveType: "room_affinity",
      traitName: "現世繋ぎの語らい",
      traitDesc: "「竹林望む離れ座敷」に配置時、さらに【話術】+1（計+2）",
      cooldownTurns: 0,
      quote: "「猫のイザナミ、まりんです！ 此岸（現世）のいろんなお話、わたしにたーっぷり聞かせてくださいね！」",
      endingQuotes: {
        true: "「やりましたー！お客さんみんなニコニコでしたね！私、もっと頑張っちゃいます！」",
        normal: "「はぁ〜緊張したけど、なんとかやり切れましたね！お疲れ様でしたっ！」",
        bad: "「うぅ、失敗しちゃいました……。ごめんなさい、次はもっと上手にお話しします！」"
      }
    },
    {
      id: "cast_gekkakou",
      name: "月下香",
      title: "強キ鬼女中",
      fullName: "女中・月下香",
      kanjiWatermark: "香",
      imagePath: "image/gekkakou.png?v=20261207_1",
      accentColor: "#c92a42",
      stats: {
        talk: 2,
        dance: 3,
        party: 1
      },
      passiveType: "bonus_reputation_on_success",
      passiveValue: 1,
      traitName: "逝きは宵々、還りは──",
      traitDesc: "おもてなし成功時、追加で『評判』+1を獲得する",
      cooldownTurns: 0,
      quote: "「逢曲時に棲む『強キ鬼』、月下香でありんす。逝きは宵々、還りは──ふふ、今宵はどちらの夢を見ますこと」",
      endingQuotes: {
        true: "「お見事でありんす♪ 旅館の評判もうなぎ登り、まさに千客万来でありんす！」",
        normal: "「今夜もたくさんのお客様とお会いできましたこと。ゆっくり休んでおくんなまし。」",
        bad: "「あらら、お客様がお帰りになってしまいましたこと……。明日は笑顔でお迎えしんす。」"
      }
    },
    {
      id: "cast_tamamo",
      name: "玉藻",
      title: "蒼き九尾",
      fullName: "女中・玉藻",
      kanjiWatermark: "狐",
      imagePath: "image/tamamo.png",
      accentColor: "#4a8ab8",
      stats: {
        talk: 2,
        dance: 1,
        party: 2
      },
      passiveType: "reduce_penalty_on_fail",
      passiveValue: 1,
      traitName: "宴会場の取り成し",
      traitDesc: "おもてなし失敗時、受けるペナルティを1軽減する",
      cooldownTurns: 0,
      quote: "「宴会場を任されている玉藻だよ。ヨモツヘグイで常世に堕ちないよう、あたしがしっかり取り成してあげるからね」",
      endingQuotes: {
        true: "「あんたの采配、実に粋だったよ。おかげで私も気持ちよく立ち回れたさ。」",
        normal: "「ま、色々あったけど無事に終わって何よりさ。あんたも肩の力を抜きな。」",
        bad: "「どんな達人にも失敗はあるさ。ほら、下を向くんじゃないよ、次があるからね。」"
      }
    },
    {
      id: "cast_rucha",
      name: "るちゃ！",
      title: "歌姫",
      fullName: "歌姫・るちゃ！",
      kanjiWatermark: "唄",
      imagePath: "image/rucha.png",
      accentColor: "#9b59b6",
      stats: {
        talk: 1,
        dance: 4,
        party: 1
      },
      passiveType: "bonus_spirit_on_success",
      passiveValue: 1,
      traitName: "宵闇に響く美声",
      traitDesc: "おもてなし成功時、追加で『雅』+1を回復する",
      cooldownTurns: 0,
      quote: "「歌姫のるちゃ！です♪ 今宵は私の美声と楽しいお酒で、お座敷の雅な情緒をたっぷり味わっていってくださいね！」",
      endingQuotes: {
        true: "「今宵のお座敷は、とても澄んだ良い音が響いていましたね……。最高の一夜でした。」",
        normal: "「穏やかな良い夜でしたね。私の調べ、少しはお役に立てたでしょうか。」",
        bad: "「少し音が乱れてしまったみたいですね……。心を整えて、またやり直しましょう。」"
      }
    },
    {
      id: "cast_nyaru",
      name: "にゃる",
      title: "帳場頭女中",
      fullName: "女中・にゃる",
      kanjiWatermark: "統",
      imagePath: "image/nyaru.png",
      accentColor: "#c92a2a",
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "room_bonus_override",
      passiveValue: 3,
      traitName: "狭間の宿の采配",
      traitDesc: "配置したお座敷の得意属性ボーナスを『+3』にする",
      cooldownTurns: 0,
      quote: "「おつかれでしょう？ 現世へ還るその刻まで、この逢曲時でゆっくり魂を休めていってくださいね」",
      endingQuotes: {
        true: "「計算通り、いやそれ以上の大繁盛だね！君に帳場を任せて大正解だったよ！」",
        normal: "「帳尻はしっかり合っているよ。まずは及第点、お疲れ様！」",
        bad: "「むむ、少し計算が狂ってしまったかな？次は部屋の相性もよく見て配置してみよう！」"
      }
    },
    {
      id: "cast_labo",
      name: "らぼ",
      title: "古参女中",
      fullName: "女中・らぼ",
      kanjiWatermark: "古",
      imagePath: "image/labo.png?v=20261109_3",
      accentColor: "#5c8a66",
      stats: {
        talk: 3,
        dance: 1,
        party: 1
      },
      passiveType: "veteran_maid",
      passiveValue: 1,
      traitName: "古参の目配り",
      traitDesc: "配置中、他のお座敷の【話術】+1。さらに成功時、3以下の『評判』か『雅』を+1回復",
      cooldownTurns: 0,
      quote: "「古くからこの逢曲時でお給仕しております、らぼと申します。お茶でも召し上がって、まずはゆっくりお話ししましょうね」",
      endingQuotes: {
        true: "「長年この宿を見てきましたが、今宵ほど温かく賑わった夜はございません。お見事でしたよ。」",
        normal: "「五日間の帳場、大変お疲れ様でした。温かいお茶を淹れましたので、一息ついてくださいね。」",
        bad: "「あらあら、少しばかりお座敷が荒れてしまいましたね……。大丈夫、次は私がしっかり支えますよ。」"
      }
    },
    {
      id: "cast_yohira",
      name: "四葩",
      title: "紫陽花女中",
      fullName: "女中・四葩",
      kanjiWatermark: "葩",
      imagePath: "image/yohira.png?v=20261207_1",
      accentColor: "#6a60a9",
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "composite_specialist",
      passiveValue: 1,
      traitName: "そつなき給仕",
      traitDesc: "複合要求（2属性）の客人に対して全能力+1",
      cooldownTurns: 0,
      quote: "「女中の四葩でございます。語らいも神楽も宴の席も、どうぞ安心してお任せくださいませ」",
      endingQuotes: {
        true: "「すべてのお座敷が滞りなく整い、実に清々しい夜明けですね。素晴らしいご采配でした。」",
        normal: "「無事に五夜を勤め上げられましたね。お役に立てたなら何よりでございます。」",
        bad: "「私の目配りが届かず申し訳ございません……。次はどのようなお座敷もそつなく整えてみせます。」"
      }
    },
    {
      id: "cast_gin",
      name: "銀",
      title: "白銀女中",
      fullName: "女中・銀",
      kanjiWatermark: "銀",
      imagePath: "image/isami.png?v=20261213_1",
      accentColor: "#b7c4d4",
      stats: {
        talk: 2,
        dance: 3,
        party: 1
      },
      passiveType: "exact_clear_spirit",
      passiveValue: 1,
      traitName: "銀鏡の見立て",
      traitDesc: "客人の要求をすべてちょうど満たして成功したとき、『雅』+1を得る（超過した成功では発動しない）",
      cooldownTurns: 0,
      pool: "gacha",
      gachaWeight: 1,
      quote: "（仮）「銀糸の帳面を預かる女中、銀と申します。過不足のない神楽で、魂を静かに現世へ還しましょう」",
      endingQuotes: {
        true: "（仮）「過不足のない五夜でした。帳面の数字まで、きれいです。」",
        normal: "（仮）「五夜、勤め上げました。次はもう少し、寸分の狂いなく。」",
        bad: "（仮）「帳面が乱れました。次の夜は、私が目を通します。」"
      }
    },
    {
      id: "cast_annon",
      name: "あんのん",
      title: "安穏女中",
      fullName: "女中・あんのん",
      kanjiWatermark: "安",
      imagePath: "image/annon.png?v=20261213_1",
      accentColor: "#7d9a78",
      stats: {
        talk: 3,
        dance: 1,
        party: 2
      },
      passiveType: "reduce_reputation_penalty",
      passiveValue: 1,
      traitName: "安穏の茶",
      traitDesc: "おもてなし失敗時、『評判』のペナルティを1軽減する（雅のペナルティはそのまま）",
      cooldownTurns: 0,
      pool: "gacha",
      gachaWeight: 1,
      quote: "（仮）「女中のあんのんです。熱いお茶をどうぞ。少し休めば、魂も現世の方を向きますよ」",
      endingQuotes: {
        true: "（仮）「みなさん、いい顔で還られました。お茶のお代わり、いかがです？」",
        normal: "（仮）「大きな崩れはなく済みましたね。肩の力を抜いてください。」",
        bad: "（仮）「今夜はお茶が追いつきませんでした。次は私が先に座を温めます。」"
      }
    },
    {
      id: "cast_shion",
      name: "紫苑",
      title: "紫苑女中",
      fullName: "女中・紫苑",
      kanjiWatermark: "苑",
      imagePath: "",
      accentColor: "#7a5ea7",
      stats: {
        talk: 1,
        dance: 3,
        party: 2
      },
      passiveType: "dance_party_echo",
      passiveValue: 1,
      traitName: "紫苑の残香",
      traitDesc: "「大広間・神楽舞台」か「彼岸月見の宴席」に置くと、得意でないほうの【神楽】か【座興】にも+1される",
      cooldownTurns: 0,
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      quote: "（仮）「紫苑でございます。神楽のあとにも、宴の香が残るように。どうぞお任せください」",
      endingQuotes: {
        true: "（仮）「舞台にも宴席にも、香が残りました。良い夜でございます。」",
        normal: "（仮）「五夜の香が、静かに消えました。また灯しましょう。」",
        bad: "（仮）「香が途切れました。次の夜は、舞台と宴席の両方を見ます。」"
      }
    },
    {
      id: "cast_lily",
      name: "Lily",
      title: "仮",
      fullName: "Lily",
      kanjiWatermark: "L",
      imagePath: "image/Lily.png?v=20261213_1",
      accentColor: "#c47a8a",
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0,
      pool: "gacha",
      gachaWeight: 1,
      quote: "",
      endingQuotes: {
        true: "（仮）「今宵は誠に見事な采配でございました。皆様の笑顔をお見送りできて、私も幸せです」",
        normal: "（仮）「五夜のお勤め、お疲れさまでございました。次の夜も、どうぞよろしくお願いいたします」",
        bad: "（仮）「思うようにはまいりませんでしたね……。ですが、次こそはきっと。私もお力になります」"
      }
    },
    {
      id: "cast_reiral",
      name: "ReiraL",
      title: "仮",
      fullName: "ReiraL",
      kanjiWatermark: "R",
      imagePath: "image/ReiraL.png?v=20261213_1",
      accentColor: "#6aa8c8",
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0,
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      quote: "",
      endingQuotes: {
        true: "",
        normal: "",
        bad: ""
      }
    },
    {
      id: "cast_ikururu",
      name: "いくるる",
      title: "仮",
      fullName: "いくるる",
      kanjiWatermark: "い",
      imagePath: "image/ikururu.png?v=20261213_1",
      accentColor: "#d38b4c",
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0,
      pool: "gacha",
      gachaWeight: 1,
      quote: "",
      endingQuotes: {
        true: "「まぁ！素晴らしい夜に出来たようですね。ご褒美によしよししてあげますね～！」",
        normal: "「やりきることは出来たようですね。お疲れさまでした。」",
        bad: "「あらあら……何者にも失敗することはございます。次こそは、共に頑張りましょうね。」"
      }
    },
    {
      id: "cast_enne",
      name: "えんね",
      title: "仮",
      fullName: "えんね",
      kanjiWatermark: "え",
      imagePath: "image/enne.png?v=20261213_1",
      accentColor: "#7e9a62",
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0,
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      quote: "",
      endingQuotes: {
        true: "",
        normal: "",
        bad: ""
      }
    },
    {
      id: "cast_karaage",
      name: "からあげ",
      title: "仮",
      fullName: "からあげ",
      kanjiWatermark: "か",
      imagePath: "image/karaage.png?v=20261213_1",
      accentColor: "#b08968",
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0,
      pool: "gacha",
      gachaWeight: 1,
      quote: "",
      endingQuotes: {
        true: "いつも以上に大盛り上がりですっごく楽しい夜でした！\nよ～し、打ち上げでもしましょう、乾杯！",
        normal: "楽しい夜でした～、お疲れ様でした！\nまた次の夜も楽しみにしてます！",
        bad: "こんな日もあるよね、気を取り直して次の夜は一緒にがんばろうね…！"
      }
    },
    {
      id: "cast_jagariko",
      name: "じゃがりこ",
      title: "仮",
      fullName: "じゃがりこ",
      kanjiWatermark: "じ",
      imagePath: "image/jagariko.png?v=20261213_1",
      accentColor: "#c46b6b",
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0,
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      quote: "",
      endingQuotes: {
        true: "",
        normal: "",
        bad: ""
      }
    },
    {
      id: "cast_jun",
      name: "じゅん",
      title: "仮",
      fullName: "じゅん",
      kanjiWatermark: "じ",
      imagePath: "image/jun.png?v=20261213_1",
      accentColor: "#8a7bb8",
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0,
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      quote: "",
      endingQuotes: {
        true: "",
        normal: "",
        bad: ""
      }
    },
    {
      id: "cast_hachimitsuum",
      name: "はちみつうめ",
      title: "仮",
      fullName: "はちみつうめ",
      kanjiWatermark: "は",
      imagePath: "image/hachimitsuume.png?v=20261213_1",
      accentColor: "#5eaaa0",
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0,
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      quote: "",
      endingQuotes: {
        true: "",
        normal: "",
        bad: ""
      }
    },
    {
      id: "cast_main",
      name: "まいん",
      title: "仮",
      fullName: "まいん",
      kanjiWatermark: "ま",
      imagePath: "image/main.png?v=20261213_1",
      accentColor: "#d4a24c",
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0,
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      quote: "",
      endingQuotes: {
        true: "",
        normal: "",
        bad: ""
      }
    },
    {
      id: "cast_makia",
      name: "まきあ＊",
      title: "仮",
      fullName: "まきあ＊",
      kanjiWatermark: "ま",
      imagePath: "image/makia.png?v=20261213_1",
      accentColor: "#9a6b8a",
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0,
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      quote: "",
      endingQuotes: {
        true: "",
        normal: "",
        bad: ""
      }
    },
    {
      id: "cast_misa",
      name: "みさ",
      title: "仮",
      fullName: "みさ",
      kanjiWatermark: "み",
      imagePath: "image/misa.png?v=20261213_1",
      accentColor: "#6b8f71",
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0,
      pool: "gacha",
      gachaWeight: 1,
      quote: "ようこそ！みさでーす！妖狐の誘魅だよ！お酒が大好きで、楽しくお話しするのも大好き！せっかく出会えたんですから、今夜はいっぱい楽しんでいってくださいね。ちなみに、みさと一緒に飲むときは覚悟してくださいね？こう見えて、結構強いんですから！あなたのことも、たくさん教えてくださいね。今夜はみさが、退屈させませんよ！",
      endingQuotes: {
        true: "もう帰っちゃうんですか？せっかくこんなに仲良くなれたのに、まだ足りないなぁ。ねえ、今夜のこと、忘れないでくださいね。目を閉じても、ふとした瞬間にも、みさの姿、声、香り全部を思い出しちゃうくらいに。……次に会うときは、もっと近くであなたを惑わせてあげます。約束ですよ？",
        normal: "あー、楽しかった！今夜は素敵な時間をありがとうございました！こうして一緒にお話しできるのって、やっぱりいいですねぇ。また逢曲時に来たときは、ぜひみさのところにも顔を出してくださいね！次に会えるのを楽しみにしてます！",
        bad: "あら、行っちゃった…。せっかく来てくれたのに、あまりお話しできなかったなぁ。まあ、こんな夜もあるか！さてさて、そろそろ片付けでもしましょうか。……次はもう少し、みさに付き合ってくれるといいなぁ。"
      }
    },
    {
      id: "cast_myao",
      name: "みゃお",
      title: "仮",
      fullName: "みゃお",
      kanjiWatermark: "み",
      imagePath: "image/myao.png?v=20261213_1",
      accentColor: "#c08060",
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0,
      pool: "gacha",
      gachaWeight: 1,
      quote: "",
      endingQuotes: {
        true: "（仮）「今宵は極上のお味でしたねぇ♡女将にも褒められちゃいますよ。ご褒美に、みゃおのとっておきの一杯、ご馳走しちゃいます！」",
        normal: "（仮）「お疲れさまでしたぁ。なかなか良いお味の夜でしたね♡次はもっと美味しい夜にしましょうね」",
        bad: "（仮）「うぅ、今夜はちょっと味付けを間違えちゃいましたねぇ……。大丈夫、次はみゃおがちゃあんと腕をふるいますから！」"
      }
    },
    {
      id: "cast_merufia",
      name: "めるふぃあ",
      title: "仮",
      fullName: "めるふぃあ",
      kanjiWatermark: "め",
      imagePath: "image/merufia.png?v=20261213_1",
      accentColor: "#7a90b8",
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0,
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      quote: "",
      endingQuotes: {
        true: "",
        normal: "",
        bad: ""
      }
    },
    {
      id: "cast_moru",
      name: "もる(兎",
      title: "仮",
      fullName: "もる(兎",
      kanjiWatermark: "も",
      imagePath: "image/moru.png?v=20261213_1",
      accentColor: "#a37a5a",
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0,
      pool: "gacha",
      gachaWeight: 1,
      quote: "「月明かりに導かれ、今宵もあなたに会えましたね。兎のもると申します！ せっかく出会えたんですから、楽しい思い出を一緒につくりましょう？」",
      endingQuotes: {
        true: "「本当ですか！？うれしい…あなたが一緒に頑張ってくれたから、わたしも最後まで頑張れたんです！本当にありがとう！ 」",
        normal: "「五日間、お疲れさまでした！あなたと一緒の時間を過ごせてよかった！今夜はゆっくり休んでくださいね」",
        bad: "「うぅ～……もっと頑張りたかったなぁ。でも、そんなに落ち込まないでくださいね！次は絶対、もっと素敵な夜にしようね？約束ですよ！」"
      }
    },
    {
      id: "cast_youmai",
      name: "ようまい",
      title: "仮",
      fullName: "ようまい",
      kanjiWatermark: "よ",
      imagePath: "image/youmai.png?v=20261213_1",
      accentColor: "#b86b8a",
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0,
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      quote: "",
      endingQuotes: {
        true: "",
        normal: "",
        bad: ""
      }
    },
    {
      id: "cast_warin",
      name: "わりん",
      title: "仮",
      fullName: "わりん",
      kanjiWatermark: "わ",
      imagePath: "image/warin.png?v=20261213_1",
      accentColor: "#6a9a8a",
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0,
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      quote: "",
      endingQuotes: {
        true: "",
        normal: "",
        bad: ""
      }
    },
    {
      id: "cast_saotomesupia",
      name: "早乙女すぴあ",
      title: "仮",
      fullName: "早乙女すぴあ",
      kanjiWatermark: "早",
      imagePath: "image/saotomesupia.png?v=20261213_1",
      accentColor: "#c4a07a",
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0,
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      quote: "",
      endingQuotes: {
        true: "",
        normal: "",
        bad: ""
      }
    },
    {
      id: "cast_muzukashishugi",
      name: "難ししゅぎ",
      title: "仮",
      fullName: "難ししゅぎ",
      kanjiWatermark: "難",
      imagePath: "image/muzukashishugi.png?v=20261213_1",
      accentColor: "#8a6aa8",
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0,
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      quote: "",
      endingQuotes: {
        true: "",
        normal: "",
        bad: ""
      }
    },
    {
      id: "cast_kineka",
      name: "来寝花",
      title: "仮",
      fullName: "来寝花",
      kanjiWatermark: "来",
      imagePath: "image/kineka.png?v=20261213_1",
      accentColor: "#5a8a6a",
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0,
      pool: "gacha",
      gachaWeight: 1,
      quote: "",
      endingQuotes: {
        true: "ぬしの采配、見事じゃ！ウチらも安心してお勤めできたのじゃ。",
        normal: "ぬしよ、ご苦労さまじゃ！頭を撫でてやろうぞ♪",
        bad: "こんな日もある、引きずらずいこうぞ？"
      }
    },
    {
      id: "cast_rinne",
      name: "輪廻",
      title: "仮",
      fullName: "輪廻",
      kanjiWatermark: "輪",
      imagePath: "image/rinne.png?v=20261213_1",
      accentColor: "#b85a5a",
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0,
      pool: "gacha",
      gachaWeight: 1,
      quote: "鬼の誘魅、輪廻と申します。人喰い鬼ではございますが、お客人を食べることなど…あまりございませんよ？",
      endingQuotes: {
        true: "目の前の御馳走を、今宵も我慢いたしましたよ？さあ、褒美の一つくらい…頂けますよね？",
        normal: "今宵もお客様にご満足いただけましたね。…私の腹は満たされておりませんが。",
        bad: "ふふ、御馳走様でした。…おや？食べてはいけなかったのですか？それならそうと仰って下さらないと…。"
      }
    },
    {
      id: "cast_ouka",
      name: "櫻花",
      title: "仮",
      fullName: "櫻花",
      kanjiWatermark: "櫻",
      imagePath: "image/ouka.png?v=20261213_1",
      accentColor: "#c47a4a",
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0,
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      quote: "",
      endingQuotes: {
        true: "",
        normal: "",
        bad: ""
      }
    }
  ],

  // 来訪者（現世から魂が迷い込んだ客人）カードデータ（全10種類）
  visitors: [
    // 1. 夕霧に迷い込んだ旅人
    {
      id: "vis_traveler",
      name: "夕霧に迷い込んだ旅人",
      category: "臨死の迷い人",
      kanjiWatermark: "迷",
      imagePath: "",
      requirements: [{ stat: "talk", value: 3 }],
      tier: "early",
      difficulty: "易",
      reward: { reputation: 1, spirit: 0 },
      penalty: { reputation: -1, spirit: 0 },
      desc: "旅路の不慮の事故により、何かの拍子に魂が現世から離れて迷い込んだ人間。穏やかな語らいで魂を落ち着かせる必要がある。",
      successFlavor: "親身な語らいに旅人は現世で待つ家族の顔を思い出し、竹林を割く“黄泉平坂”を通って無事に現世へと還っていった。",
      failFlavor: "不安を鎮められず旅人の魂は激しく揺らぎ、常世の深い霧の中へと彷徨い出てしまった……。"
    },
    // 2. 神楽を恋う華族の魂
    {
      id: "vis_dancelover",
      name: "神楽を恋う華族の魂",
      category: "昏睡の貴人",
      kanjiWatermark: "神",
      imagePath: "",
      requirements: [{ stat: "dance", value: 3 }],
      tier: "early",
      difficulty: "普",
      reward: { reputation: 0, spirit: 1 },
      penalty: { reputation: 0, spirit: -1 },
      desc: "重い病の床で魂が常世の狭間へ漂着した貴人。本来は神を鎮める『神楽』の芸によって荒ぶる魂を安定させねばならない。",
      successFlavor: "紅き彼岸花が咲くような神楽の調べに貴人の魂は浄化され、穏やかな微笑みとともに黄泉平坂より現世へ還った！",
      failFlavor: "神楽の霊威が十分に届かず、貴人の魂は現世への道を見失い座敷の空気が凍りついた……。"
    },
    // 3. ヨモツヘグイに惹かれる酔客
    {
      id: "vis_drinker",
      name: "ヨモツヘグイに惹かれる酔客",
      category: "危うき迷い人",
      kanjiWatermark: "酌",
      imagePath: "",
      requirements: [{ stat: "party", value: 3 }],
      tier: "early",
      difficulty: "普",
      reward: { reputation: 1, spirit: 0 },
      penalty: { reputation: 0, spirit: -1 },
      desc: "悪霊に勧められるまま常世の膳に手を伸ばしかけている危うい客人。健全な座興で気を逸らし、ヨモツヘグイを防がねばならない。",
      successFlavor: "粋な音曲と座興で悪霊の誘惑を払い除け、酔客は常世の毒を口にすることなく現世へと送り還された！",
      failFlavor: "目を離した隙に常世の酒食（ヨモツヘグイ）に深く魅入られ、魂が常世の側へと傾いてしまった……。"
    },
    // 4. 生死の境を彷徨う名家の当主
    {
      id: "vis_patron",
      name: "生死の境を彷徨う大旦那",
      category: "大尽の迷い魂",
      kanjiWatermark: "極",
      imagePath: "",
      requirements: [{ stat: "dance", value: 5 }],
      tier: "high",
      difficulty: "難",
      reward: { reputation: 2, spirit: 1 },
      penalty: { reputation: -2, spirit: 0 },
      desc: "強い執着と未練を抱えたまま狭間へ迷い込んだ大旦那。大広間・神楽舞台の地の利を活かした最高峰の【神楽】でなければ魂を鎮められない。",
      successFlavor: "「これほど神々しい神楽は初めて堪能したぞ……！」大旦那の未練は綺麗に晴れ、八つ槌車の提灯に一礼して黄泉平坂を登っていった！",
      failFlavor: "「この程度の神楽ではわしの未練は断てぬわ！」大旦那の魂が暴走し、逢曲時の評判に大きな傷がついてしまった……！"
    },
    // 5. 現世の記憶を失いかけた青年
    {
      id: "vis_incognito",
      name: "記憶を失いかけた迷い人",
      category: "忘却の迷い魂",
      kanjiWatermark: "憶",
      imagePath: "",
      requirements: [{ stat: "talk", value: 4 }],
      tier: "mid",
      difficulty: "高",
      reward: { reputation: 0, spirit: 2 },
      penalty: { reputation: -1, spirit: 0 },
      desc: "常世の狭間に長く留まりすぎたせいで、自分の名や現世の記憶を忘れかけている人間。高い【話術】で記憶の糸を手繰り寄せる必要がある。",
      successFlavor: "丁寧な語らいの末に「そうだ、僕には帰る場所があるんだ」と涙をこぼし、黄泉平坂の竹林を抜けて現世へ還っていった！",
      failFlavor: "言葉が心に届かず、青年は虚ろな瞳のまま常世の奥深くへと足を向けてしまった……。"
    },
    // 6. 狐面の風流人（複合要求：話術3 かつ 神楽3）
    {
      id: "vis_foxconnoisseur",
      name: "狭間を覗く狐面の風流人",
      category: "境界の粋人",
      kanjiWatermark: "雅",
      imagePath: "",
      requirements: [
        { stat: "talk", value: 3 },
        { stat: "dance", value: 3 }
      ],
      tier: "high",
      difficulty: "複合",
      reward: { reputation: 2, spirit: 0 },
      penalty: { reputation: -1, spirit: 0 },
      desc: "夢と現のあわいから逢曲時へ迷い込んだ風流人。魂を揺さぶる【話術】と魂鎮めの【神楽】の双方を同時に求めている。",
      successFlavor: "言霊と神楽の見事な調和に風流人のヒガン石が紅く輝き、清々しい足取りで現世の朝へと還っていった！",
      failFlavor: "語らいか神楽のどちらかが欠け、風流人は「まだ常世の夢から醒められぬな」と肩をすくめた。"
    },
    // 7. 遭難した一行の魂（複合要求：座興3 かつ 話術3）
    {
      id: "vis_merchants",
      name: "夜道で遭難した一行の魂",
      category: "集団の迷い人",
      kanjiWatermark: "宴",
      imagePath: "",
      requirements: [
        { stat: "party", value: 3 },
        { stat: "talk", value: 3 }
      ],
      tier: "high",
      difficulty: "複合",
      reward: { reputation: 0, spirit: 2 },
      penalty: { reputation: 0, spirit: -2 },
      desc: "峠道の事故で一度に魂が迷い込んでしまった一行。パニックを和らげる【話術】と、生気を取り戻させる賑やかな【座興】が同時に試される。",
      successFlavor: "温かな語らいと陽気な座興で全員の魂が安定し、一行は励まし合いながら黄泉平坂を現世へと帰っていった！",
      failFlavor: "一行の動揺を抑えきれず、悪霊たちの誘惑に当てられてお座敷の『雅』が大きく損なわれてしまった……！"
    },
    // 8. 竹林で眠りかけた童子（ラッキー枠）
    {
      id: "vis_child",
      name: "竹林で迷った幼き魂",
      category: "無垢なる迷い子",
      kanjiWatermark: "紅",
      imagePath: "",
      requirements: [{ stat: "talk", value: 2 }],
      tier: "early",
      difficulty: "福",
      reward: { reputation: 1, spirit: 1 },
      penalty: { reputation: 0, spirit: 0 },
      desc: "高熱の夢の中で逢曲時の竹林へ迷い込んだ無垢な童子。触れたヒガン石が彼岸花のように紅く染まる善き魂で、少し語らうだけで宿に福をもたらす。",
      successFlavor: "「お姉ちゃんたち、ありがとう！」童子の無垢な笑顔にヒガン石が美しく紅く輝き、黄泉平坂から無事に現世の母の元へと還った！",
      failFlavor: "童子は眠そうに目をこすりながらも、女将の提灯に守られて静かに現世への坂道を戻っていった（被害なし）。"
    },
    // 9. 悪霊に魅入られかけた通人
    {
      id: "vis_playboy",
      name: "常世の香に酔う遊び人",
      category: "惑いし通人",
      kanjiWatermark: "惑",
      imagePath: "",
      requirements: [{ stat: "party", value: 2 }],
      tier: "early",
      difficulty: "易",
      reward: { reputation: 0, spirit: 1 },
      penalty: { reputation: -1, spirit: 0 },
      desc: "「こんな美酒と美女がいるなら現世へ還らずともよい」と黄泉国へ堕ちかけている遊び人。粋な座興で目を覚まさせる必要がある。",
      successFlavor: "神楽の音曲にハッと正気を取り戻し、「危うく常世に骨を埋めるところだったぜ」と感謝して黄泉平坂へ旅立った。",
      failFlavor: "「もっと常世の酒をくれよ……」とヨモツヘグイの誘惑に溺れかけ、宿の評判を落としてしまった……。"
    },
    // 10. 黄泉平坂を見失った宿縁の客（高難度：座興5）
    {
      id: "vis_regular",
      name: "黄泉平坂を見失った宿縁の客",
      category: "深淵の迷い魂",
      kanjiWatermark: "還",
      imagePath: "",
      requirements: [{ stat: "party", value: 5 }],
      tier: "high",
      difficulty: "極",
      reward: { reputation: 2, spirit: 1 },
      penalty: { reputation: -2, spirit: 0 },
      desc: "幾度も生死の淵を彷徨い、常世の深淵まで堕ちかけた極めて危うい魂。最高峰の【座興5】（宴席＋常世／ならく／にゃる）による魂振りの大神楽で現世へ引き戻せ。",
      successFlavor: "「見えたぞ……竹林を割く黄泉平坂の光が！」宿を挙げた大座興により魂が力強く蘇り、逢曲時に最高の誉れを刻んで現世へ生還した！",
      failFlavor: "「もう現世へ続く坂が見えぬ……」魂を現世へ引き戻す力が足りず、宿の評判が大きく揺らいでしまった！"
    }
  ],

  // おもてなし成功（鎮魂・黄泉平坂送り還し）時のミニ会話カットイン定義
  hospitalityDialogues: {
    cast_tokoyo: {
      defaultCastLine: "「逢曲時の女将、常世でございます。神楽と語らいにて貴方の魂を鎮め、黄泉平坂より現世へ送り還しましょう」",
      byVisitor: {
        vis_traveler: {
          castLine: "「夜霧の狭間へよくぞ辿り着かれました。八つ槌車の提灯が灯るこの座敷で、まずは乱れた魂をお休めなさいませ」",
          visitorLine: "「ああ、女将さまの声を聞いていると、現世で待つ者たちの顔がはっきりと思い出されます……！」",
          narration: "女将・常世の慈愛に満ちた神楽のもてなしにより、旅人は竹林を割く黄泉平坂から現世へと還っていった。",
        },
        vis_patron: {
          castLine: "「大旦那さま、現世への未練は私の神楽で浄化いたしましょう。――逢曲時秘伝の神楽、とくとご覧あれ」",
          visitorLine: "「おおっ、女将直々の神楽とは……！ 胸のつかえがすっと溶け、現世へ還る力が湧いてきたぞ！」",
          narration: "常世の圧倒的な神楽に大旦那の魂は完全に安定し、黄泉平坂の竹林へと晴れやかに送り還された！",
        },
        vis_regular: {
          castLine: "「どれほど深く常世へ迷い込もうとも、私が女将である限り黄泉国へは堕としません。さあ、魂振りの大宴を始めましょう」",
          visitorLine: "「常世さまの威光、まさに八つ槌車のごとし！ 閉ざされていた黄泉平坂の道がはっきり見えるぞ！」",
          narration: "逢曲時の主・常世の渾身のもてなしにより、深淵に沈みかけた魂は見事に現世へと生還を果たした！",
        },
        vis_foxconnoisseur: {
          castLine: "「現と幻の狭間を愛でるのも一興なれど、生者の居場所は現世にございます。神楽と言霊を餞（はなむけ）に贈りましょう」",
          visitorLine: "「話術といい神楽といい、さすがは逢曲時の女将。おかげで心地よく現世の朝へ目覚められそうだ」",
          narration: "狐面の風流人は深く一礼し、八つ槌車の提灯に導かれて黄泉平坂を登っていった。",
        },
        vis_merchants: {
          castLine: "「皆さま、慌てずとも大丈夫ですよ。私が直々に座を鎮め、お一人残らず現世への坂道へお送りいたします」",
          visitorLine: "「女将さま自らお出ましくださるとは心強い！ 皆の衆、魂を落ち着けて現世へ還るぞーっ！」",
          narration: "女将の威光と鮮やかな座回しで一行の動揺は鎮まり、揃って無事に現世へと送り還された。",
        },
        vis_incognito: {
          castLine: "「お名前を忘れかけても案ずることはありません。八つ槌車の灯火が、貴方の現世への縁を照らしておりますよ」",
          visitorLine: "「不思議だ……常世さまと語らううちに、自分の名前も大切な人の声もすべて蘇ってきました！」",
          narration: "常世の静かな言霊が忘却の霧を払い、迷い人は涙を拭って黄泉平坂へと踏み出した。",
        },
      }
    },
    cast_haruka: {
      defaultCastLine: "「外から見てたよ～呼んでみて～！ 芸者ハルカの神楽で、迷い込んだ魂を綺麗に鎮めてあげるね！」",
      byVisitor: {
        vis_dancelover: {
          castLine: "「貴人さま、彼岸花の紅き輝きを映した神楽『恋慕の扇』をご覧にいれます。どうぞ魂を委ねてくださいませ」",
          visitorLine: "「なんと凛として神々しい神楽か……！ 荒ぶっていた魂がすっと静まり、現世の光が見えてきたぞ！」",
          narration: "ハルカの神楽が貴人の魂を安定させ、店外の竹林を割く黄泉平坂へと導いた。",
        },
        vis_patron: {
          castLine: "「大旦那さまの深い未練も、この大広間の檜舞台で鎮めてみせましょう！ いざ、神楽『月下千鶴』！」",
          visitorLine: "「天晴れじゃハルカ殿！ これほど魂に響く神楽を見せてもらっては、現世へ還らぬわけにはいかんな！」",
          narration: "舞台と一体になった至高の神楽により、大旦那の魂は力強く現世へと送り還された！",
        },
        vis_playboy: {
          castLine: "「常世の闇に目を奪われちゃダメだよ！ ほら、私の神楽と座興を見てしっかり正気を取り戻して！」",
          visitorLine: "「へえ、ハルカちゃんの鮮やかな神楽を見たら、ヨモツヘグイの酔いも一気に醒めたよ。ありがとう！」",
          narration: "華やかなハルカの神楽に、遊び人は晴れやかな顔で現世へと帰っていった。",
        },
      }
    },
    cast_naraku: {
      defaultCastLine: "「獄門の鬼、ならくじゃ。酒の肴はヒトの魂……なれど今宵は女将の言いつけ通り、賑やかな座興で送り還してやろう！」",
      byVisitor: {
        vis_drinker: {
          castLine: "「おっと客人、悪霊どものヨモツヘグイに手を出してはならんぞ！ わしが魂振りの祝酒を酌んでやろう、さあグイッと！」",
          visitorLine: "「くぅーっ、獄門の鬼が酌む酒は魂の底から熱くなる！ おかげで常世の毒に呑まれずに済んだわい！」",
          narration: "ならくの豪快な座興により、酔客は悪霊の誘惑を振り切って現世へ還った。",
        },
        vis_merchants: {
          castLine: "「迷い込んだ一行よ、怯えていては奈落の底へ堕ちるだけぞ！ さあ手拍子を打て、魂を奮い立たせる大宴会じゃ！」",
          visitorLine: "「ガハハハ！ ならく殿の豪快な座回しで恐怖が吹き飛んだぞ！ 皆で黄泉平坂を登り切るぞーっ！」",
          narration: "座興と話術を駆使したならくの采配で、遭難した一行の魂は活力を取り戻し現世へ生還した！",
        },
        vis_playboy: {
          castLine: "「くふふ、本当に奈落の底へご案内してほしいのか？ ……冗談じゃ、今宵は座敷遊びで魂を揺り起こしてやろう！」",
          visitorLine: "「おっと、本物の獄門鬼に睨まれちゃ敵わないね！ 最高の座興だったぜ、現世へ帰るとするよ！」",
          narration: "鬼女中ならではの迫力と粋な遊びに、遊び人はすっかり目を覚まして黄泉平坂へ向かった。",
        },
        vis_regular: {
          castLine: "「深淵まで堕ちかけた魂よ、我が獄門の気迫と月見の宴で現世まで一気に蹴り上げてやろうぞ！」",
          visitorLine: "「見事じゃならく！ お主の凄まじい座興のおかげで、消えかけていた黄泉平坂の道が再び開かれたわ！」",
          narration: "彼岸月見の宴席を極限まで沸かせたならくの力が、宿縁の客を現世へと救い上げた！",
        },
      }
    },
    cast_marin: {
      defaultCastLine: "「猫のイザナミ、まりんです！ 楽しいお喋りで、お客さまの魂を現世へ繋ぎ止めてみせますね！」",
      byVisitor: {
        vis_traveler: {
          castLine: "「旅のお客さま、狭間の夜道は心細かったでしょう？ 此岸（現世）での思い出話、わたしにたくさん聞かせてくださいっ！」",
          visitorLine: "「まりんちゃんが目を輝かせて聞いてくれるおかげで、自分が現世で生きていた実感がはっきり戻ってきたよ」",
          narration: "まりんの温かな話術に導かれ、旅人は黄泉平坂から現世へと還っていった。",
        },
        vis_incognito: {
          castLine: "「お名前が思い出せなくても大丈夫！ 好きな食べ物でも季節の景色でも、わたしと一緒に少しずつお話ししましょう♪」",
          visitorLine: "「あ……そうだ、僕は春の桜を見るために生きていたんだ。ありがとうまりんちゃん、現世へ帰れるよ！」",
          narration: "猫の誘魅の一生懸命な語らいが忘却の呪縛を解き、座敷に清らかな雅が満ち溢れた！",
        },
        vis_child: {
          castLine: "「わあ、小さな迷い子さん！ 怖くないよ、猫のイザナミのお姉ちゃんと楽しい昔話をしようね！」",
          visitorLine: "「わあーい！ まりんお姉ちゃんのお耳ふわふわ！ わたし、おうちのママのところへ帰るね！」",
          narration: "二人の弾むような笑い声がお座敷に響き、宿に温かな福運が舞い込んだ。",
        },
        vis_merchants: {
          castLine: "「皆さま、パニックにならずに一人ずつ順番にお話を聞かせてくださいっ！ わたしがしっかり受け止めますから！」",
          visitorLine: "「おう、まりんちゃんの明るい声を聞いたら落ち着いてきたぞ！ みんなで現世へ帰ろう！」",
          narration: "まりんの天性の愛嬌とトーク力が一座の魂を繋ぎ止め、一行は無事に黄泉平坂へと旅立った。",
        },
      }
    },
    cast_gekkakou: {
      defaultCastLine: "「逢曲時に棲む『強キ鬼』、月下香でありんす。逝きは宵々、還りは──華やかな神楽でお見送りいたしんす」",
      byVisitor: {
        vis_traveler: {
          castLine: "「夜露に凍えた魂には、香り高い花茶と語らいを。……まだ常世へ堕ちる時ではありんせんよ」",
          visitorLine: "「強キ鬼と聞いて震えていましたが、なんと気高く優しいお方か……！ ご恩は現世へ還っても忘れません！」",
          narration: "月下香の凛としたもてなしに旅人の魂は鎮まり、逢曲時の高い評判が狭間の世に響き渡った。",
        },
        vis_dancelover: {
          castLine: "「貴人さま、今宵は月下美人の香りを纏わせた扇にて、魂鎮めの神楽を披露いたしんす」",
          visitorLine: "「おお、神楽のたびに芳しい香りと霊力が満ちていく……！ まさに魂が洗われるような名演じゃ！」",
          narration: "強キ鬼・月下香の艶やかな神楽により、貴人は晴れやかに黄泉平坂より現世へ還った。",
        },
        vis_foxconnoisseur: {
          castLine: "「逝きは宵々、還りは黄泉平坂──。語らいも神楽も、この月下香が極上の夢として仕立ててみせしんす」",
          visitorLine: "「話術よし、神楽よし！ 逢曲時に月下香ありと讃えられる理由がようく分かったぞ！」",
          narration: "複合要求を優雅にこなした月下香の手腕により、宿の評判はかつてないほど高まった！",
        },
        vis_incognito: {
          castLine: "「現世の記憶を失いかけても、ぬしの魂の香りは消えておりんせん。さあ、わっちの声を手がかりにお還りおくんなまし」",
          visitorLine: "「月下香さんの凛とした言葉に、魂の輪郭が戻ってきました。本当にありがとう……」",
          narration: "月下香の洗練された言霊に導かれ、迷い人は確かな足取りで竹林の坂道を登っていった。",
        },
      }
    },
    cast_tamamo: {
      defaultCastLine: "「蒼い九尾の玉藻だよ。本当は黄泉に引き留めたいところだけど……今夜は宴会場の責任者として現世へ送り還してあげる！」",
      byVisitor: {
        vis_drinker: {
          castLine: "「ほらほらお客さん、悪霊が勧めるヨモツヘグイに手を出しちゃダメだってば！ あたしの酌で正気を保ちなよ！」",
          visitorLine: "「わっはっは！ 九尾の玉藻ちゃんに叱られちゃあ仕方ないな！ おかげで常世に堕ちずに済んだよ！」",
          narration: "蒼い九尾・玉藻の面倒見の良い取り成しで、酔客はヨモツヘグイを免れ現世へと送り還された。",
        },
        vis_merchants: {
          castLine: "「宴会場を任されてるあたしに任せな！ 胃が痛くなるような騒ぎも、三味線とトークでピシッと鎮めてみせるよ！」",
          visitorLine: "「おおーっ、玉藻さんが仕切ってくれると座敷が一気に引き締まるな！ よし、皆で現世へ帰るぞ！」",
          narration: "玉藻の巧みな座興と話術で一行の魂は安定し、竹林を割く黄泉平坂へと送り出された！",
        },
        vis_playboy: {
          castLine: "「現世に戻れないなら私のそばに置くけど……あんたはまだ還れる魂だね。ほら、狐拳で一勝負して目を覚ましな！」",
          visitorLine: "「ゾッとするほど妖艶なのに面倒見がいいんだから！ 玉藻ちゃんのおかげで現世へ帰る気になったぜ」",
          narration: "九尾の妖狐の危うい魅力と粋な計らいに、遊び人は深く感謝して現世へと帰っていった。",
        },
      }
    },
    cast_rucha: {
      defaultCastLine: "「歌姫のるちゃ！です♪ 美しい唄の調べと賑やかな音曲で、お座敷に雅な風を吹かせましょう！」",
      byVisitor: {
        vis_dancelover: {
          castLine: "「貴人さま、今宵は私の唄う『宵待草』の調べにて、揺らぐ御魂を鎮めてご覧にいれます♪」",
          visitorLine: "「なんと澄み渡り心に沁み入る『宵待草』の歌声か……！ 荒ぶっていた魂がすっと静まっていくぞ！」",
          narration: "歌姫・るちゃ！の響き渡る『宵待草』の独唱によりお座敷は華やぎ、格別な『雅』が満ち溢れた。",
        },
        vis_drinker: {
          castLine: "「美味しいお酒には良い唄がつきものですね♪ 私の歌声を肴に、今宵の宴を心ゆくまで楽しんでいってくださいな！」",
          visitorLine: "「いやあ、るちゃ！ちゃんの美声を聴きながら飲む酒はこの世の極楽じゃ！ おかげで現世へ還る活力が湧いてきたぞ！」",
          narration: "鬼の歌姫が奏でる華やかな歌声により宴席は大いに盛り上がり、宿の雅がいっそう深まった。",
        },
        vis_playboy: {
          castLine: "「通なお客さまには、とっておきの艶唄と座興でお相手いたしましょう♪ さあ、手拍子をどうぞ！」",
          visitorLine: "「いいねえ、その艶のある節回し！ るちゃ！ちゃんの歌声に酔いしれて、すっかり心が満たされたよ！」",
          narration: "るちゃ！の圧倒的な歌唱力に魅了され、遊び人は満足げな笑顔で黄泉平坂を登っていった。",
        },
      }
    },
    cast_nyaru: {
      defaultCastLine: "「おつかれでしょう？ 帳場頭のにゃるです。各座敷の霊力を最大限に活かし、黄泉平坂まで安全にお送りしますね」",
      byVisitor: {
        vis_patron: {
          castLine: "「大旦那さま、八つ槌車の提灯と神楽舞台の設えはすべて整っております。宿の総力を挙げた鎮魂の神楽をご覧あれ！」",
          visitorLine: "「ぬおおっ！？ 広間全体の提灯と襖が神楽に共鳴しておる！ にゃる殿の采配、見事なり！」",
          narration: "にゃるが大広間・神楽舞台の霊力を極限（+3）まで引き出し、大旦那の魂を完全に鎮めて現世へ送り還した！",
        },
        vis_incognito: {
          castLine: "「この離れ座敷からは現世へ続く竹林の坂『黄泉平坂』がすぐそこに見えます。ここでゆっくり記憶を取り戻してくださいね」",
          visitorLine: "「本当だ……竹林の向こうに現世の風が吹いている。にゃるさんの細やかな気遣いに救われました」",
          narration: "離れ座敷の特性を最大限に活かした接客で、迷い人は記憶を取り戻し無事に現世へ還った！",
        },
        vis_regular: {
          castLine: "「深淵の迷い人さま、今宵は月見の宴席に八つ槌車の百提灯を灯し、逢曲時最大の神楽宴をご用意いたしました！」",
          visitorLine: "「これほど温かく力強いおもてなしは初めてだ……！ にゃる殿、おかげで現世へ還れるぞ！」",
          narration: "宴席のボーナスを極限（+3）まで高めたにゃるの采配により、最も困難な魂の送り還しが成就した！",
        },
        vis_foxconnoisseur: {
          castLine: "「おつかれでしょう？ 語らいも神楽も一番心地よく響くよう、座敷の空気を整えておきましたよ」",
          visitorLine: "「うむ、座敷全体のしつらえからして一級品じゃな。見事な鎮魂のおもてなしに感服したぞ」",
          narration: "にゃるの行き届いた采配に風流人も深く頷き、逢曲時の名声がさらに高まった。",
        },
      }
    },
    cast_labo: {
      defaultCastLine: "「古参女中のらぼでございます。温かいお茶をご用意いたしましたので、胸のつかえをゆっくりお話しくださいね」",
      byVisitor: {
        vis_traveler: {
          castLine: "「旅のお方、夜霧の道はさぞ冷えましたでしょう。古参の私でよければ、現世のお話をいくらでもお聞きしますよ」",
          visitorLine: "「らぼさんの落ち着いた声を聞いていると、不思議と肩の力が抜けて帰るべき場所が思い出せました……」",
          narration: "古参女中・らぼの包容力ある語らいに魂が鎮まり、旅人は安らかな表情で黄泉平坂へと向かった。",
        },
        vis_incognito: {
          castLine: "「永くこの宿におりますから、迷い人さまの魂の揺らぎもよく分かりますよ。さあ、少しずつ記憶の糸を辿りましょうね」",
          visitorLine: "「ああ……らぼさんと話していたら、忘れていた大切な名前がすべて胸に戻ってきました！」",
          narration: "年季の入った丁寧な言霊が忘却の霧を解きほぐし、青年は深く感謝して現世へ還っていった。",
        },
        vis_child: {
          castLine: "「まあまあ、可愛らしいお客さまですね。怖くないですよ、温かい甘茶を飲んでお家のことをお話ししましょうね」",
          visitorLine: "「うん！ らぼさんのお茶、ぽかぽかして美味しい！ わたし、もうお家に帰れるよ！」",
          narration: "古参ならではの優しい気配りで童子の魂はすっかり落ち着き、笑顔で黄泉平坂を戻っていった。",
        },
      }
    },
    cast_yohira: {
      defaultCastLine: "「女中の四葩でございます。語らいでも神楽でも座興でも、貴方の魂に合わせてそつなくお相手いたしますね」",
      byVisitor: {
        vis_foxconnoisseur: {
          castLine: "「風流なお客さま、静かな語らいも華やかな神楽も、この四葩が過不足なくお仕立ていたしましょう」",
          visitorLine: "「ほう、話術も神楽も見事な折り目正しさじゃ。どのお座敷でもそつなくこなすその手並み、恐れ入った！」",
          narration: "四葩の淀みないもてなしに狐面の風流人も感嘆し、晴れやかに現世の朝へと還っていった。",
        },
        vis_merchants: {
          castLine: "「皆さま、どうぞお鎮まりください。お一人ずつお話を伺いながら、温かいお料理とお酒をすぐにお回しいたします」",
          visitorLine: "「四葩さんがテキパキと座を回してくれるおかげで、すっかり安心したぞ！ 皆で現世へ帰ろう！」",
          narration: "話術と座興をそつなく両立させた四葩の給仕により、一行は落ち着きを取り戻して黄泉平坂を登っていった。",
        },
        vis_dancelover: {
          castLine: "「貴人さま、雨露に咲く紫陽花のように凛とした神楽にて、揺らぐ御魂を鎮めてご覧にいれます」",
          visitorLine: "「なんと端正で乱れのない神楽か……！ 心が静かに整い、現世へ還る道が見えてきたぞ」",
          narration: "四葩の丁寧な神楽が貴人の魂を安定させ、黄泉平坂より現世へと送り還した。",
        },
        vis_drinker: {
          castLine: "「お客さま、常世の怪しい膳よりも、私がお酌する清らかな祝酒をどうぞ。ちょうど良い加減でお相手いたしますよ」",
          visitorLine: "「いやあ、四葩さんの絶妙な気配りのおかげで悪酔いせずに済んだわい！ ありがとうよ！」",
          narration: "四葩のそつない座興によりヨモツヘグイの誘惑は払われ、酔客は無事に現世へと帰っていった。",
        },
      }
    },
    cast_gin: {
      defaultCastLine: "（仮）「女中の銀です。要求どおり、過不足なく。これで黄泉平坂は開きます」",
      byVisitor: {
        vis_dancelover: {
          castLine: "（仮）「貴人さま。神楽は、求められる寸法ちょうどに。余分な揺らぎは消し、魂を鎮めます」",
          visitorLine: "（仮）「ちょうど、この調べが欲しかった……。銀どのの神楽で、現世がはっきり見える」",
          narration: "（仮）銀の寸分違わぬ神楽が貴人の魂を安定させ、黄泉平坂へと送り出した。",
        },
        vis_patron: {
          castLine: "（仮）「大旦那さま。舞台の神楽を、過不足なく重ねてみます」",
          visitorLine: "（仮）「見事な見立てだ。この神楽で、未練の寸法がぴたりと消えたぞ」",
          narration: "（仮）銀鏡の見立てどおり大旦那の魂は鎮まり、八つ槌車の提灯に一礼して現世へ還った。",
        },
        vis_child: {
          castLine: "（仮）「小さなお客さま。難しい話はしません。ちょうど良い語らいだけで、お家へ還しましょう」",
          visitorLine: "（仮）「うん。銀お姉ちゃん、やさしい。もう帰るね」",
          narration: "（仮）過不足のない語らいで童子は安心して、黄泉平坂を戻っていった。",
        },
      }
    },
    cast_annon: {
      defaultCastLine: "（仮）「あんのんです。失敗しても、評判の傷はお茶で半分にしましょう。さあ、現世へ」",
      byVisitor: {
        vis_traveler: {
          castLine: "（仮）「旅のお方、まずはお茶を。現世のお話は、急がなくて大丈夫ですよ」",
          visitorLine: "（仮）「ああ、このお茶で肩が下りた。あんのんさん、帰る道を思い出せたよ」",
          narration: "（仮）あんのんの茶と語らいで旅人の魂は落ち着き、黄泉平坂から現世へ還った。",
        },
        vis_incognito: {
          castLine: "（仮）「名前が出てこなくても、お茶の温かさは残ります。少しずつ、一緒に思い出しましょう」",
          visitorLine: "（仮）「あんのんさんの声を聞いたら、自分の名前が戻ってきました」",
          narration: "（仮）安穏の給仕が忘却をほどき、迷い人は静かに現世への坂を登った。",
        },
        vis_child: {
          castLine: "（仮）「こわくないですよ。甘いお茶を飲んで、お家の人の話を聞かせてくださいね」",
          visitorLine: "（仮）「あったかい。あんのんお姉ちゃん、ありがとう。ママのところへ帰る」",
          narration: "（仮）あんのんの見守りで童子は笑顔のまま、黄泉平坂を戻っていった。",
        },
      }
    },
    cast_shion: {
      defaultCastLine: "（仮）「紫苑です。神楽の席にも宴の席にも、もう一方の香を残して送り還します」",
      byVisitor: {
        vis_dancelover: {
          castLine: "（仮）「貴人さま。舞台の神楽に、宴の残香を一滴。魂が静まる調べです」",
          visitorLine: "（仮）「神楽のあとに、酒の香まで残るとは。紫苑どの、良い席だった」",
          narration: "（仮）紫苑の残香が舞台に広がり、貴人は満ち足りて現世へ還った。",
        },
        vis_drinker: {
          castLine: "（仮）「お客さま。宴の座興に、神楽の余韻を添えます。常世の膳より、こちらの盃を」",
          visitorLine: "（仮）「紫苑さんの酌は、酔っても足が地につく。現世へ帰れるよ」",
          narration: "（仮）残香の座興でヨモツヘグイは遠のき、酔客は黄泉平坂へ向かった。",
        },
        vis_playboy: {
          castLine: "（仮）「通なお客さま。神楽と座興、どちらか一方では足りません。両方の香で、目を覚ましましょう」",
          visitorLine: "（仮）「粋だね、紫苑ちゃん。常世の酒より、今の席がいいよ」",
          narration: "（仮）紫苑の残香で遊び人は正気を取り戻し、現世への坂を選んだ。",
        },
      }
    },
    cast_lily: {
      defaultCastLine: "「私、リリーと申します。",
      byVisitor: {
        vis_traveler: {
          castLine: "（仮）「夕霧の中、よくぞここまでいらっしゃいました。どうぞお掛けになって。現世での旅のお話、私にお聞かせくださいませ」",
          visitorLine: "（仮）「旅の話をしているうちに、帰りを待つ家族の顔が浮かんできました。リリーさん、ありがとう」",
          narration: "（仮）Lilyの穏やかなもてなしに心をほどかれ、旅人は夕霧を抜けて現世へと還っていった。",
        },
        vis_dancelover: {
          castLine: "（仮）「神楽をお望みですのね。拙い舞ではございますが、貴方様の魂が安らぐよう、心を込めて舞わせていただきます」",
          visitorLine: "（仮）「なんと清らかな舞であろうか……。荒れていた魂が凪いでゆく。これで迷わず現世へ還れそうじゃ」",
          narration: "（仮）Lilyの清らかな神楽が貴人の魂を鎮め、黄泉平坂より現世へと送り還した。",
        },
        vis_incognito: {
          castLine: "（仮）「お名前が思い出せないのですね。ご安心くださいませ。ゆっくりで構いません、覚えていることから一緒に辿ってまいりましょう」",
          visitorLine: "（仮）「リリーさんと話していると、霧が晴れていくようです……。そうだ、私には帰るべき場所がありました」",
          narration: "（仮）Lilyの優しい語らいが忘却の霧を払い、迷い人は大切な記憶を胸に現世へと還っていった。",
        },
      }
    },
    cast_ikururu: {
      defaultCastLine: "「私は、いくるる。雪豹の誘魅にございます。今宵は共に楽しみましょう？」",
      byVisitor: {
        vis_patron: {
          castLine: "「旦那様、私が貴方を包み込んで癒してさしあげましょう。」",
          visitorLine: "「おぉ……儂はまだ生きねばならん理由があるようじゃ。気を確かに持つことにしようぞ。」",
          narration: "無事に現世へ還ることが出来たようだ。",
        },
        vis_merchants: {
          castLine: "（仮）「雪の夜道は冷えたでしょう？さあ皆さま、私の傍へ。雪豹の毛並みで、凍えた魂をぬくぬくと温めてさしあげますね。」",
          visitorLine: "（仮）「おお、なんと温かい……！凍えていた手足に力が戻ってきたようだ。皆の衆、これなら現世まで歩けるぞ！」",
          narration: "無事に現世へ還ることが出来たようだ。",
        },
        vis_child: {
          castLine: "（仮）「あらあら、こんなに小さな手が冷たくなって……。怖かったですね。よしよし、私のしっぽにくるまって、少し休みましょうか？」",
          visitorLine: "（仮）「ふわふわで、あったかい……！いくるるお姉ちゃん、ありがとう。もうおうちに帰れるよ！」",
          narration: "無事に現世へ還ることが出来たようだ。",
        },
      }
    },
    cast_karaage: {
      defaultCastLine: "猫の妖怪、金華猫のからあげです～！\nずっと一緒にいてくれたら嬉しいけど…今夜はちゃんと現世に送り返しますからね！",
      byVisitor: {
        vis_incognito: {
          castLine: "大事な思い出、忘れかけちゃってるんですか？\n私といっぱいお話して、ゆっくり思い出していきましょう！",
          visitorLine: "そういえば…君と話していると、少しずつ思い出してきたよ。\n大切な人の顔も、帰る場所も…！",
          narration: "からあげとの楽しい語らいにより、迷い人の記憶は少しずつ蘇っていった。\n大切な人との約束を思い出し、再び現世へと帰っていった。",
        },
        vis_child: {
          castLine: "こんなところで迷子になっちゃったの？からあげは好きかな～？\n一緒に遊んで、元気になったらおうちに帰ろうね",
          visitorLine: "お姉ちゃんと遊んでたら、もう怖くなくなっちゃった！おうちにも帰れそうだよ！\nなんだかお母さんの唐揚げが食べたくなっちゃった！",
          narration: "楽しい時間を過ごした幼き魂は、すっかり笑顔を取り戻した。手を振りながら、竹林を抜けて帰るべき現世へと帰っていった。",
        },
        vis_drinker: {
          castLine: "こちらの物は食べてはダメですよ…！\nほら、私とお話してお腹いっぱいになってくださいね。特製のお酒も用意してありますから。",
          visitorLine: "おお、危ないところだった…！うまい飯に夢中になって大事なことを忘れるところだったよ。帰ったら唐揚げでもつまむかぁ！",
          narration: "からあげの機転の利いたもてなしに、酔客はヨモツヘグイの誘惑を振り切った。\n満足げに腹をさすりながら、現世への道を歩み始めた。",
        },
        vis_foxconnoisseur: {
          castLine: "あっ、そこのお狐さん！こっちの世界も楽しいけど、現世にも素敵な景色がいっぱいあるんですよ。良ければお話聞いてくれませんか？",
          visitorLine: "ふふ、猫殿にそう言われては仕方がない。今宵の逢曲時も十分に楽しませてもらった。そろそろ現世の風でも感じに行こうか。",
          narration: "からあげの言葉に、狐面の風流人は再び現世への興味を取り戻し黄泉平坂を軽やかに登っていった。",
        },
      }
    },
    cast_misa: {
      defaultCastLine: "妖狐のみさでーす！お酒が大好きで、こう見えて結構飲むんですよー。せっかくのご縁ですし、今夜は一緒に楽しく過ごしましょうね！あ、飲みすぎちゃったら介抱よろしくお願いしますね？",
      byVisitor: {
        vis_child: {
          castLine: "あらら？こんなところにちっちゃなお客さん！どうしたの、迷子になっちゃった？こんなところを一人で歩いてたら危ないよー？よかったら、お姉さんと一緒に行きません？大丈夫、怖いことはしないよー。……わっ！えへへびっくりした？",
          visitorLine: "お姉ちゃん、きつねさんなの？あのね、ママがいなくなっちゃったの。ずっと探してるんだけど、どこにもいないの……。",
          narration: "みさの明るい語りかけに安心した幼き魂は、少しずつ母との思い出を語り始めた。やがて竹林の奥から懐かしい声が響き、幼き魂は母の待つ場所へと帰っていった。",
        },
        vis_drinker: {
          castLine: "あらあら！あなたもお酒好きなんですか？いいですねぇ、みさも大好きなんですよ♡実はね、みさにはとっておきのお酒があるんです。この妖狐の秘酒、ちょっと不思議な効き目があるんです。飲むと気分がよくなって、いつもより大胆になっちゃうかも。",
          visitorLine: "ははは、これは面白い。妖狐のお酒ですか。そんな珍しいものをいただけるとは！しかし、そちらの酒も気になりますね。どちらも魅力的で困ってしまいますよ。",
          narration: "妖狐の伝説のお酒を手に、楽しげに酔客へ語りかけるみさ。その甘く妖しい誘惑に心を揺らされながらも、客はヨモツヘグイの杯を手放した。みさとの宴を楽しんだ客は、最後まで現世との縁を保ち、無事に帰路についた。",
        },
        vis_traveler: {
          castLine: "この辺に隠したお酒が…あれ？こんなところにお客さんですか？もしかして道に迷っちゃいました？ここは少し不思議な場所ですからねぇ。よかったら、みさがご案内しますよ！あなたみたいな素敵な方と出会えたんですから、すぐに帰しちゃうのも惜しいですしね？",
          visitorLine: "これはご親切に。実は先ほどから同じ場所を歩いているようでして……。あなたはこの辺りに詳しいのですか？よろしければ、少し案内していただけませんか。",
          narration: "みさの案内と気さくな語らいに、旅人の緊張も次第に解けていった。夕霧の向こうに現世へと続く道が姿を現すと、旅人は名残惜しそうに振り返りながらも、無事に帰路へとついていった。",
        },
        vis_patron: {
          castLine: "あらまぁ、ずいぶんお疲れのようですねぇ。そんなに無理して、いったい何を急いでいるんです？ここでは少し肩の力を抜いていきませんか？今夜くらい、難しいことは忘れてゆっくりしましょうよ。みさがお付き合いしますから！……それに、まだ帰るには惜しい夜だと思いません？せっかくみさと出会えたんですから、もう少し一緒にいてくださらない？",
          visitorLine: "……はは、手厳しいお嬢さんだ。どうやら私は、ずいぶんと気を張っていたらしい。少しばかり、あなたに甘えさせてもらおうか。",
          narration: "みさの気さくな語らいに、大旦那の強張った表情も次第に和らいでいった。束の間の安らぎを得た彼は、穏やかな面持ちで席を立つ。まだ果たすべきことがあるのだと、今度は迷いなく帰路へと歩み出した。",
        },
        vis_incognito: {
          castLine: "あれ？どうしました？なんだか困っているみたいですけど……。もしかして、自分がどこから来たのかも分からなくなっちゃった？大丈夫ですよ、焦らなくていいですからね。思い出せないことは、みさとお話ししながらゆっくり探していきましょう。あなたのこと、もう少し知りたいですし。",
          visitorLine: "不思議な方ですね。あなたと話していると、忘れてしまったはずの何かが、少しずつ胸の奥から浮かんでくるようです。",
          narration: "みさとの何気ない会話に、迷い人の記憶は少しずつ輪郭を取り戻していった。忘れかけていた大切な人の面影を思い出した彼は、帰るべき場所を見つけ、静かに夕霧の向こうへと消えていった。",
        },
        vis_foxconnoisseur: {
          castLine: "あら、素敵なお面ですね！もしかして、こちらの世界とあちらの世界の境目でも覗いていたんですか？そんなに不思議なものが気になるなら、みさのことも少し覗いてみます？……なんて。あなたが何を考えているのか、みさもちょっと気になります。でも、お面でお顔が隠れていると、どんな表情をしているのか分からないですねぇ。ねえ、少しだけこちらを向いてくれません？",
          visitorLine: "これは面白い。狐に化かされるつもりで覗いてみたが、まさか狐の方からこちらを覗き返してくるとは。……さて、どちらが先に化かされるかな。",
          narration: "狐面の風流人は、みさとの軽妙なやり取りをすっかり気に入ったようだった。化かすつもりが、いつの間にか化かされていたのかもしれない。最後までお面を外すことはなかったが、その足取りはどこか楽しげに、狭間の向こうへと消えていった。",
        },
      }
    },
    cast_myao: {
      defaultCastLine: "「美食家の猫又、みゃおと申します。さて、貴方はどんなお味..なんてね。女将に怒られちゃいますから、ちゃあんと還してあげますよ」",
      byVisitor: {
        vis_drinker: {
          castLine: "「お客さあん、危ないものはだめですよー！みゃおが用意したとっておきの美酒で酔いましょう♡はい、乾杯！」",
          visitorLine: "「おお！これは目が覚めるような旨さ！危ないものに手を出すところだったな。目を覚まさせてくれてありがとう！」",
          narration: "みゃおの用意した美酒のおかげで酔客は正気を取り戻し、現世へ還された。",
        },
        vis_incognito: {
          castLine: "（仮）「あらら、ご自分のこと忘れちゃいました？じゃあ、好きだった食べ物から思い出しましょ♡美味しいものの記憶って、なかなか消えないんですよぉ」",
          visitorLine: "（仮）「好きな食べ物……そうだ、妻が作ってくれた味噌汁だ。妻の顔も、名前も、全部思い出せたよ」",
          narration: "（仮）みゃおと好物の話をするうちに、迷い人は懐かしい味と家族の記憶を取り戻し、現世へと還っていった。",
        },
        vis_child: {
          castLine: "（仮）「迷子さんですかぁ？泣かない泣かない♡おうちに帰ったら、何が食べたいですか？みゃおと一緒に、おいしいもののお話しましょ！」",
          visitorLine: "（仮）「えっとね、ママのハンバーグ！……おはなししてたら、ママに会いたくなっちゃった。おうちに帰る！」",
          narration: "（仮）みゃおとおいしいものの話をするうちに、幼き魂は母の味を思い出し、笑顔で黄泉平坂を戻っていった。",
        },
      }
    },
    cast_moru: {
      defaultCastLine: "「逢曲時へようこそ！お初にお目にかかります。兎のもると申します。今宵はどうぞごゆるりと……なんてね？堅苦しいご挨拶はこれくらいにして、いっぱいお話ししましょ！」",
      byVisitor: {
        vis_traveler: {
          castLine: "「おひとりで心細かったですよね？これからはもるがおそばについてますからね。もう寂しくないですよ」",
          visitorLine: "「もるちゃんと話していると、不思議と寂しさを忘れてしまうなあ。ありがとう、もう帰れそうだよ」",
          narration: "もるの陽だまりのような笑顔に心を癒やされた旅人は、軽やかな足取りで現世へと還った。",
        },
        vis_child: {
          castLine: "「あれ、迷子になっちゃったの？よしよし、もう泣かなくていいよ！ほら、うさぎさんのおみみ、ぴょこぴょこ～！……あっ、笑った！」",
          visitorLine: "「あはは！もるお姉ちゃん、おもしろーい！もう怖くないよ！ありがとう！」",
          narration: "もると幼き魂の楽しげな笑い声が座敷に響く。すっかり笑顔を取り戻した小さな客人は、大切な家族の待つ現世へと還っていった。",
        },
        vis_incognito: {
          castLine: "「思い出せないことばかりだと、不安になっちゃいますよね。じゃあ、楽しかったことから一緒に探してみませんか？どんな小さなことでも、もるに聞かせて？」",
          visitorLine: "「そうか……こんなふうに笑い合える大切な人がいたんだ。ありがとう、思い出せたよ」",
          narration: "もるの温かな語らいが、忘れかけていた記憶を一つずつ呼び覚ました。迷い人は大切な思い出を胸に、現世へと還っていった。",
        },
        vis_playboy: {
          castLine: "「ええっ、まだ帰りたくないんですか！？もると一緒にいたい気持ちは嬉しいですけど……本当にいいの？心配してる人がいるはずだよ？」",
          visitorLine: "「わかったよ、もるちゃんの言う通りにするさ！ありがとな」",
          narration: "客人は名残惜しそうに手を振りながら、現世へと還っていった。",
        },
        vis_foxconnoisseur: {
          castLine: "「ふふっ、今宵はもるが精一杯おもてなしいたしますね。……えっ、思っていたより元気すぎるって？ もー！ どんな子だと思ってたの～！？」",
          visitorLine: "「これは愉快じゃ！ 大人しい兎かと思えば、なんとも元気な兎じゃな。実に楽しいひとときであった！」",
          narration: "上品な佇まいと無邪気な振る舞いの落差に、風流人はすっかり魅了された。心地よい余韻を残し、現世へと還っていった。",
        },
        vis_drinker: {
          castLine: "「あーっ！ お客さま、それを口にしてはいけませんよ！……もるが見ててあげるから、ちゃんといい子にしててね？」",
          visitorLine: "「はっはっは！ 小さな兎にせっせと世話を焼かれては、悪いこともできんな！」",
          narration: "もるの一生懸命な世話焼きに、酔客はヨモツヘグイの誘惑を忘れ、上機嫌で現世へと還っていった。",
        },
      }
    },
    cast_kineka: {
      defaultCastLine: "元九尾の狐の来寝花じゃよ！モフモフの姿が見たい？ならば、お客人がやることはわかっておるな？",
      byVisitor: {
        vis_foxconnoisseur: {
          castLine: "（仮）「ほう、狐面とは粋じゃのう。じゃが本物の狐を前に面など要らぬぞ？元九尾のウチが、狭間より面白い現世の話をしてやろうぞ！」",
          visitorLine: "（仮）「これは一本取られた。本物の狐殿に化かされるなら本望だ。さて、現世の朝を見に戻るとしよう」",
          narration: "（仮）来寝花の愉快な語らいに狐面の風流人は満足げに頷き、軽やかな足取りで黄泉平坂を登っていった。",
        },
        vis_child: {
          castLine: "（仮）「おお、泣くでない泣くでない。ほれ、ウチの尻尾をもふもふしてよいぞ？……落ち着いたら、ウチが竹林の出口まで送ってやろうぞ」",
          visitorLine: "（仮）「わあ、ふかふか！きつねのお姉ちゃん、ありがとう！もう怖くないよ、おうちに帰るね！」",
          narration: "（仮）来寝花の尻尾にすっかり安心した幼き魂は、笑顔を取り戻して黄泉平坂を戻っていった。",
        },
        vis_patron: {
          castLine: "（仮）「大旦那殿、まだ向こうへ行くには早いのではないか？ぬしを待つ者がおるじゃろう。ほれ、ウチがひとつ景気づけの酌をしてやろうぞ！」",
          visitorLine: "（仮）「ははは、狐のお嬢さんにそう言われては敵わんな。よし、儂にはまだやり残したことがある。現世へ戻るとしよう！」",
          narration: "（仮）来寝花の明るい励ましに大旦那の魂は力を取り戻し、晴れやかな顔で現世へと還っていった。",
        },
      }
    },
    cast_rinne: {
      defaultCastLine: "鬼の誘魅、輪廻と申します。魂はいずれ廻るものではございますが、貴方様のそれは、まだ生きたいと、瞬いているのではないですか？",
      byVisitor: {
        vis_child: {
          castLine: "あらあら、迷子でございますか？では、私と鬼ごっこをいたしましょう。私が鬼で、貴方は逃げる。黄泉平坂まで逃げ切れたら、貴方の勝ちでございますよ。さあ、お逃げなさいな。",
          visitorLine: "いいよ！絶対に捕まらないもんね！鬼さん、こっちだよー！",
          narration: "輪廻は鬼ごっこと称して道案内をし、幼き魂を現世へと送り還した。",
        },
        vis_drinker: {
          castLine: "あら、お食事をご希望ですか？…ふふ、何を食べさせようかしら。私のお腹に入るお客様ですもの、美味しくなるように豪勢なお食事をご用意いたしますね？",
          visitorLine: "ヒィッ…!?お、俺は飯を食いたいんであって、食われるのはごめんだ！！！",
          narration: "酔客はすっかり酔いが醒め、慌てて現世へと還った。輪廻は残念そうな顔をしている。",
        },
        vis_foxconnoisseur: {
          castLine: "まあ、素敵なお面。ですが、隠されると余計に気になってしまいますわ。私に本当の貴方様をお見せくださいませ。…その面の下には、どんな御馳走が隠れているのですか？",
          visitorLine: "おやおや、今宵は私が献立に載っているらしい。これはお暇した方がよさそうだ。",
          narration: "風流人は鬼の誘惑を躱し、現世へと還った。面の下の素顔は、ついぞ輪廻に明かされることはなかった。",
        },
        vis_incognito: {
          castLine: "あらあら、ご自身が何者であったか思い出せないのですか？実は私、存じ上げておりますよ？貴方様は…「私の御馳走」です。",
          visitorLine: "そ、そんな訳ない！こんなところで食べられては、残された家族が！…はっ！",
          narration: "鬼に食べられそうになった迷い人は、現世に残された家族を思い出すことができ、無事に現世に帰った。",
        },
        vis_regular: {
          castLine: "魂と肉体は、目には見えぬ縁で結ばれているものでございます。たとえ鬼に喰われようとも、魂は肉体を求めるもの。私が貴方様の魂をこの腹に収め、現世のお身体を捜して差し上げましょうか？",
          visitorLine: "…いや、まだ帰れると分かっただけで十分だ。自分で帰って見せよう。",
          narration: "宿縁の客は魂と肉体の縁を辿り、現世へと還った。",
        },
        vis_patron: {
          castLine: "あら、どうせ尽きる命であれば、私が頂いても…いえ、何でもありません。もう少し若い方が私の好みですから…。",
          visitorLine: "何じゃと！？儂が年寄りだと言いたいのか！今に見ておれ、儂とてまだまだ若いわ！",
          narration: "大旦那は己の若さを証明すべく、現世へと還った。どうやら輪廻の好みからは外れているようだ。",
        },
      }
    },
  },

  // エンディング3分岐定義（帳場日報リザルト画面用）
  endings: {
    true: {
      id: "true",
      rankLabel: "極上の夜（トゥルーエンド）",
      sealText: "千客万来",
      watermark: "極",
      title: "『千客万来・極上の逢曲時』",
      description: "現世と常世の狭間にて、今宵は歴史に残るほど華やかで風流な宴となった。客人たちは皆、満ち足りた表情で帰路につき、旅館の名声は常世の隅々まで響き渡った。"
    },
    normal: {
      id: "normal",
      rankLabel: "良き夜（ノーマルエンド）",
      sealText: "平穏無事",
      watermark: "暁",
      title: "『平穏無事・良き宵の口』",
      description: "いくつかの不手際はあったものの、無事に五日間の帳場を切り盛りし終えた。行灯の火を落とす頃には、心地よい疲れとともに静かな夜明けが訪れた。"
    },
    bad: {
      id: "bad",
      rankLabel: "営業終了（バッドエンド）",
      sealText: "営業終了",
      watermark: "宵",
      title: "『お座敷崩壊・宵の終わり』",
      description: "客人の不興を買いすぎたか、あるいはお座敷の風流さが失われてしまったか……。今宵の宴はこれにてお開き。また次の機会に、より良きおもてなしを目指そう。"
    }
  }
};
