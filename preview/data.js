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
    // 1. 女将・常世（SSR特別枠・配置時に雅コスト1）
    {
      id: "cast_tokoyo",
      name: "常世",
      title: "女将",
      fullName: "女将・常世",
      kanjiWatermark: "常",
      imagePath: "image/tokoyo.png",
      accentColor: "#d4af37",
      isSpecialSSR: true,
      deploySpiritCost: 1, // 配置時に「雅」を1消費（解除時に+1返却）
      fatigueTurns: 2, // 使用後2夜の間、疲労で全能力-2（標準・易しいとも）
      fatiguePenalty: 2,
      stats: {
        talk: 4,
        dance: 4,
        party: 4
      },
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
    // 2. 芸者・ハルカ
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
    // 3. 女中・ならく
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
    // 4. 女中・まりん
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
    // 5. 女中・月下香（ちゅーべろーず）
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
    // 6. 女中・玉藻（たまも）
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
    // 7. 歌姫・るちゃ！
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
    // 8. 女中・にゃる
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
      passiveValue: 3, // 部屋のボーナス効果を+1ではなく+3として計算（2+3=5）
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
    // 9. 女中・らぼ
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
    // 10. 女中・四葩（よひら）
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
    // 11. 女中・銀（ガチャ。立ち絵は未着手のため imagePath は空）
    {
      id: "cast_gin",
      name: "銀",
      title: "白銀女中",
      fullName: "女中・銀",
      kanjiWatermark: "銀",
      imagePath: "image/isami.png?v=20261207_1",
      accentColor: "#b7c4d4",
      pool: "gacha",
      gachaWeight: 1,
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
      quote: "（仮）「銀糸の帳面を預かる女中、銀と申します。過不足のない神楽で、魂を静かに現世へ還しましょう」",
      endingQuotes: {
        true: "（仮）「過不足のない五夜でした。帳面の数字まで、きれいです。」",
        normal: "（仮）「五夜、勤め上げました。次はもう少し、寸分の狂いなく。」",
        bad: "（仮）「帳面が乱れました。次の夜は、私が目を通します。」"
      }
    },
    // 12. 女中・あんのん（ガチャ。立ち絵は未着手のため imagePath は空）
    {
      id: "cast_annon",
      name: "あんのん",
      title: "安穏女中",
      fullName: "女中・あんのん",
      kanjiWatermark: "安",
      imagePath: "image/annon.png?v=20261207_1",
      accentColor: "#7d9a78",
      pool: "gacha",
      gachaWeight: 1,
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
      quote: "（仮）「女中のあんのんです。熱いお茶をどうぞ。少し休めば、魂も現世の方を向きますよ」",
      endingQuotes: {
        true: "（仮）「みなさん、いい顔で還られました。お茶のお代わり、いかがです？」",
        normal: "（仮）「大きな崩れはなく済みましたね。肩の力を抜いてください。」",
        bad: "（仮）「今夜はお茶が追いつきませんでした。次は私が先に座を温めます。」"
      }
    },
    // 13. 女中・紫苑（ガチャ。立ち絵は未着手のため imagePath は空）
    {
      id: "cast_shion",
      name: "紫苑",
      title: "紫苑女中",
      fullName: "女中・紫苑",
      kanjiWatermark: "苑",
      imagePath: "",
      accentColor: "#7a5ea7",
      pool: "gacha",
      gachaWeight: 1,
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
      imagePath: "image/Lily.png?v=20261207_1",
      accentColor: "#c47a8a",
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0
    },
    {
      id: "cast_reiral",
      name: "ReiraL",
      title: "仮",
      fullName: "ReiraL",
      kanjiWatermark: "R",
      imagePath: "image/ReiraL.png?v=20261207_1",
      accentColor: "#6aa8c8",
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0
    },
    {
      id: "cast_ikururu",
      name: "いくるる",
      title: "仮",
      fullName: "いくるる",
      kanjiWatermark: "い",
      imagePath: "image/ikururu.png?v=20261207_1",
      accentColor: "#d38b4c",
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0
    },
    {
      id: "cast_enne",
      name: "えんね",
      title: "仮",
      fullName: "えんね",
      kanjiWatermark: "え",
      imagePath: "image/enne.png?v=20261207_1",
      accentColor: "#7e9a62",
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0
    },
    {
      id: "cast_karaage",
      name: "からあげ",
      title: "仮",
      fullName: "からあげ",
      kanjiWatermark: "か",
      imagePath: "image/karaage.png?v=20261207_1",
      accentColor: "#b08968",
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0
    },
    {
      id: "cast_jagariko",
      name: "じゃがりこ",
      title: "仮",
      fullName: "じゃがりこ",
      kanjiWatermark: "じ",
      imagePath: "image/jagariko.png?v=20261207_1",
      accentColor: "#c46b6b",
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0
    },
    {
      id: "cast_jun",
      name: "じゅん",
      title: "仮",
      fullName: "じゅん",
      kanjiWatermark: "じ",
      imagePath: "image/jun.png?v=20261207_1",
      accentColor: "#8a7bb8",
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0
    },
    {
      id: "cast_hachimitsuum",
      name: "はちみつうめ",
      title: "仮",
      fullName: "はちみつうめ",
      kanjiWatermark: "は",
      imagePath: "image/hachimitsuume.png?v=20261207_1",
      accentColor: "#5eaaa0",
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0
    },
    {
      id: "cast_main",
      name: "まいん",
      title: "仮",
      fullName: "まいん",
      kanjiWatermark: "ま",
      imagePath: "image/main.png?v=20261207_1",
      accentColor: "#d4a24c",
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0
    },
    {
      id: "cast_makia",
      name: "まきあ＊",
      title: "仮",
      fullName: "まきあ＊",
      kanjiWatermark: "ま",
      imagePath: "image/makia.png?v=20261207_1",
      accentColor: "#9a6b8a",
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0
    },
    {
      id: "cast_misa",
      name: "みさ",
      title: "仮",
      fullName: "みさ",
      kanjiWatermark: "み",
      imagePath: "image/misa.png?v=20261207_1",
      accentColor: "#6b8f71",
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0
    },
    {
      id: "cast_myao",
      name: "みゃお",
      title: "仮",
      fullName: "みゃお",
      kanjiWatermark: "み",
      imagePath: "image/myao.png?v=20261207_1",
      accentColor: "#c08060",
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0
    },
    {
      id: "cast_merufia",
      name: "めるふぃあ",
      title: "仮",
      fullName: "めるふぃあ",
      kanjiWatermark: "め",
      imagePath: "image/merufia.png?v=20261207_1",
      accentColor: "#7a90b8",
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0
    },
    {
      id: "cast_moru",
      name: "もる(兎",
      title: "仮",
      fullName: "もる(兎",
      kanjiWatermark: "も",
      imagePath: "image/moru.png?v=20261207_1",
      accentColor: "#a37a5a",
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0
    },
    {
      id: "cast_youmai",
      name: "ようまい",
      title: "仮",
      fullName: "ようまい",
      kanjiWatermark: "よ",
      imagePath: "image/youmai.png?v=20261207_1",
      accentColor: "#b86b8a",
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0
    },
    {
      id: "cast_warin",
      name: "わりん",
      title: "仮",
      fullName: "わりん",
      kanjiWatermark: "わ",
      imagePath: "image/warin.png?v=20261207_1",
      accentColor: "#6a9a8a",
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0
    },
    {
      id: "cast_saotomesupia",
      name: "早乙女すぴあ",
      title: "仮",
      fullName: "早乙女すぴあ",
      kanjiWatermark: "早",
      imagePath: "image/saotomesupia.png?v=20261207_1",
      accentColor: "#c4a07a",
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0
    },
    {
      id: "cast_muzukashishugi",
      name: "難ししゅぎ",
      title: "仮",
      fullName: "難ししゅぎ",
      kanjiWatermark: "難",
      imagePath: "image/muzukashishugi.png?v=20261207_1",
      accentColor: "#8a6aa8",
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0
    },
    {
      id: "cast_kineka",
      name: "来寝花",
      title: "仮",
      fullName: "来寝花",
      kanjiWatermark: "来",
      imagePath: "image/kineka.png?v=20261207_1",
      accentColor: "#5a8a6a",
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0
    },
    {
      id: "cast_rinne",
      name: "輪廻",
      title: "仮",
      fullName: "輪廻",
      kanjiWatermark: "輪",
      imagePath: "image/rinne.png?v=20261207_1",
      accentColor: "#b85a5a",
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0
    },
    {
      id: "cast_ouka",
      name: "櫻花",
      title: "仮",
      fullName: "櫻花",
      kanjiWatermark: "櫻",
      imagePath: "image/ouka.png?v=20261207_1",
      accentColor: "#c47a4a",
      pool: "gacha",
      gachaWeight: 0,
      gachaEnabled: false,
      stats: {
        talk: 2,
        dance: 2,
        party: 2
      },
      passiveType: "",
      traitName: "仮",
      traitDesc: "仮",
      cooldownTurns: 0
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
    // 1. 女将・常世
    cast_tokoyo: {
      defaultCastLine: "「逢曲時の女将、常世でございます。神楽と語らいにて貴方の魂を鎮め、黄泉平坂より現世へ送り還しましょう」",
      byVisitor: {
        vis_traveler: {
          castLine: "「夜霧の狭間へよくぞ辿り着かれました。八つ槌車の提灯が灯るこの座敷で、まずは乱れた魂をお休めなさいませ」",
          visitorLine: "「ああ、女将さまの声を聞いていると、現世で待つ者たちの顔がはっきりと思い出されます……！」",
          narration: "女将・常世の慈愛に満ちた神楽のもてなしにより、旅人は竹林を割く黄泉平坂から現世へと還っていった。"
        },
        vis_patron: {
          castLine: "「大旦那さま、現世への未練は私の神楽で浄化いたしましょう。――逢曲時秘伝の神楽、とくとご覧あれ」",
          visitorLine: "「おおっ、女将直々の神楽とは……！ 胸のつかえがすっと溶け、現世へ還る力が湧いてきたぞ！」",
          narration: "常世の圧倒的な神楽に大旦那の魂は完全に安定し、黄泉平坂の竹林へと晴れやかに送り還された！"
        },
        vis_regular: {
          castLine: "「どれほど深く常世へ迷い込もうとも、私が女将である限り黄泉国へは堕としません。さあ、魂振りの大宴を始めましょう」",
          visitorLine: "「常世さまの威光、まさに八つ槌車のごとし！ 閉ざされていた黄泉平坂の道がはっきり見えるぞ！」",
          narration: "逢曲時の主・常世の渾身のもてなしにより、深淵に沈みかけた魂は見事に現世へと生還を果たした！"
        },
        vis_foxconnoisseur: {
          castLine: "「現と幻の狭間を愛でるのも一興なれど、生者の居場所は現世にございます。神楽と言霊を餞（はなむけ）に贈りましょう」",
          visitorLine: "「話術といい神楽といい、さすがは逢曲時の女将。おかげで心地よく現世の朝へ目覚められそうだ」",
          narration: "狐面の風流人は深く一礼し、八つ槌車の提灯に導かれて黄泉平坂を登っていった。"
        },
        vis_merchants: {
          castLine: "「皆さま、慌てずとも大丈夫ですよ。私が直々に座を鎮め、お一人残らず現世への坂道へお送りいたします」",
          visitorLine: "「女将さま自らお出ましくださるとは心強い！ 皆の衆、魂を落ち着けて現世へ還るぞーっ！」",
          narration: "女将の威光と鮮やかな座回しで一行の動揺は鎮まり、揃って無事に現世へと送り還された。"
        },
        vis_incognito: {
          castLine: "「お名前を忘れかけても案ずることはありません。八つ槌車の灯火が、貴方の現世への縁を照らしておりますよ」",
          visitorLine: "「不思議だ……常世さまと語らううちに、自分の名前も大切な人の声もすべて蘇ってきました！」",
          narration: "常世の静かな言霊が忘却の霧を払い、迷い人は涙を拭って黄泉平坂へと踏み出した。"
        }
      }
    },

    // 2. 芸者・ハルカ
    cast_haruka: {
      defaultCastLine: "「外から見てたよ～呼んでみて～！ 芸者ハルカの神楽で、迷い込んだ魂を綺麗に鎮めてあげるね！」",
      byVisitor: {
        vis_dancelover: {
          castLine: "「貴人さま、彼岸花の紅き輝きを映した神楽『恋慕の扇』をご覧にいれます。どうぞ魂を委ねてくださいませ」",
          visitorLine: "「なんと凛として神々しい神楽か……！ 荒ぶっていた魂がすっと静まり、現世の光が見えてきたぞ！」",
          narration: "ハルカの神楽が貴人の魂を安定させ、店外の竹林を割く黄泉平坂へと導いた。"
        },
        vis_patron: {
          castLine: "「大旦那さまの深い未練も、この大広間の檜舞台で鎮めてみせましょう！ いざ、神楽『月下千鶴』！」",
          visitorLine: "「天晴れじゃハルカ殿！ これほど魂に響く神楽を見せてもらっては、現世へ還らぬわけにはいかんな！」",
          narration: "舞台と一体になった至高の神楽により、大旦那の魂は力強く現世へと送り還された！"
        },
        vis_playboy: {
          castLine: "「常世の闇に目を奪われちゃダメだよ！ ほら、私の神楽と座興を見てしっかり正気を取り戻して！」",
          visitorLine: "「へえ、ハルカちゃんの鮮やかな神楽を見たら、ヨモツヘグイの酔いも一気に醒めたよ。ありがとう！」",
          narration: "華やかなハルカの神楽に、遊び人は晴れやかな顔で現世へと帰っていった。"
        }
      }
    },

    // 3. 女中・ならく
    cast_naraku: {
      defaultCastLine: "「獄門の鬼、ならくじゃ。酒の肴はヒトの魂……なれど今宵は女将の言いつけ通り、賑やかな座興で送り還してやろう！」",
      byVisitor: {
        vis_drinker: {
          castLine: "「おっと客人、悪霊どものヨモツヘグイに手を出してはならんぞ！ わしが魂振りの祝酒を酌んでやろう、さあグイッと！」",
          visitorLine: "「くぅーっ、獄門の鬼が酌む酒は魂の底から熱くなる！ おかげで常世の毒に呑まれずに済んだわい！」",
          narration: "ならくの豪快な座興により、酔客は悪霊の誘惑を振り切って現世へ還った。"
        },
        vis_merchants: {
          castLine: "「迷い込んだ一行よ、怯えていては奈落の底へ堕ちるだけぞ！ さあ手拍子を打て、魂を奮い立たせる大宴会じゃ！」",
          visitorLine: "「ガハハハ！ ならく殿の豪快な座回しで恐怖が吹き飛んだぞ！ 皆で黄泉平坂を登り切るぞーっ！」",
          narration: "座興と話術を駆使したならくの采配で、遭難した一行の魂は活力を取り戻し現世へ生還した！"
        },
        vis_playboy: {
          castLine: "「くふふ、本当に奈落の底へご案内してほしいのか？ ……冗談じゃ、今宵は座敷遊びで魂を揺り起こしてやろう！」",
          visitorLine: "「おっと、本物の獄門鬼に睨まれちゃ敵わないね！ 最高の座興だったぜ、現世へ帰るとするよ！」",
          narration: "鬼女中ならではの迫力と粋な遊びに、遊び人はすっかり目を覚まして黄泉平坂へ向かった。"
        },
        vis_regular: {
          castLine: "「深淵まで堕ちかけた魂よ、我が獄門の気迫と月見の宴で現世まで一気に蹴り上げてやろうぞ！」",
          visitorLine: "「見事じゃならく！ お主の凄まじい座興のおかげで、消えかけていた黄泉平坂の道が再び開かれたわ！」",
          narration: "彼岸月見の宴席を極限まで沸かせたならくの力が、宿縁の客を現世へと救い上げた！"
        }
      }
    },

    // 4. 女中・まりん
    cast_marin: {
      defaultCastLine: "「猫のイザナミ、まりんです！ 楽しいお喋りで、お客さまの魂を現世へ繋ぎ止めてみせますね！」",
      byVisitor: {
        vis_traveler: {
          castLine: "「旅のお客さま、狭間の夜道は心細かったでしょう？ 此岸（現世）での思い出話、わたしにたくさん聞かせてくださいっ！」",
          visitorLine: "「まりんちゃんが目を輝かせて聞いてくれるおかげで、自分が現世で生きていた実感がはっきり戻ってきたよ」",
          narration: "まりんの温かな話術に導かれ、旅人は黄泉平坂から現世へと還っていった。"
        },
        vis_incognito: {
          castLine: "「お名前が思い出せなくても大丈夫！ 好きな食べ物でも季節の景色でも、わたしと一緒に少しずつお話ししましょう♪」",
          visitorLine: "「あ……そうだ、僕は春の桜を見るために生きていたんだ。ありがとうまりんちゃん、現世へ帰れるよ！」",
          narration: "猫の誘魅の一生懸命な語らいが忘却の呪縛を解き、座敷に清らかな雅が満ち溢れた！"
        },
        vis_child: {
          castLine: "「わあ、小さな迷い子さん！ 怖くないよ、猫のイザナミのお姉ちゃんと楽しい昔話をしようね！」",
          visitorLine: "「わあーい！ まりんお姉ちゃんのお耳ふわふわ！ わたし、おうちのママのところへ帰るね！」",
          narration: "二人の弾むような笑い声がお座敷に響き、宿に温かな福運が舞い込んだ。"
        },
        vis_merchants: {
          castLine: "「皆さま、パニックにならずに一人ずつ順番にお話を聞かせてくださいっ！ わたしがしっかり受け止めますから！」",
          visitorLine: "「おう、まりんちゃんの明るい声を聞いたら落ち着いてきたぞ！ みんなで現世へ帰ろう！」",
          narration: "まりんの天性の愛嬌とトーク力が一座の魂を繋ぎ止め、一行は無事に黄泉平坂へと旅立った。"
        }
      }
    },

    // 5. 女中・月下香
    cast_gekkakou: {
      defaultCastLine: "「逢曲時に棲む『強キ鬼』、月下香でありんす。逝きは宵々、還りは──華やかな神楽でお見送りいたしんす」",
      byVisitor: {
        vis_traveler: {
          castLine: "「夜露に凍えた魂には、香り高い花茶と語らいを。……まだ常世へ堕ちる時ではありんせんよ」",
          visitorLine: "「強キ鬼と聞いて震えていましたが、なんと気高く優しいお方か……！ ご恩は現世へ還っても忘れません！」",
          narration: "月下香の凛としたもてなしに旅人の魂は鎮まり、逢曲時の高い評判が狭間の世に響き渡った。"
        },
        vis_dancelover: {
          castLine: "「貴人さま、今宵は月下美人の香りを纏わせた扇にて、魂鎮めの神楽を披露いたしんす」",
          visitorLine: "「おお、神楽のたびに芳しい香りと霊力が満ちていく……！ まさに魂が洗われるような名演じゃ！」",
          narration: "強キ鬼・月下香の艶やかな神楽により、貴人は晴れやかに黄泉平坂より現世へ還った。"
        },
        vis_foxconnoisseur: {
          castLine: "「逝きは宵々、還りは黄泉平坂──。語らいも神楽も、この月下香が極上の夢として仕立ててみせしんす」",
          visitorLine: "「話術よし、神楽よし！ 逢曲時に月下香ありと讃えられる理由がようく分かったぞ！」",
          narration: "複合要求を優雅にこなした月下香の手腕により、宿の評判はかつてないほど高まった！"
        },
        vis_incognito: {
          castLine: "「現世の記憶を失いかけても、ぬしの魂の香りは消えておりんせん。さあ、わっちの声を手がかりにお還りおくんなまし」",
          visitorLine: "「月下香さんの凛とした言葉に、魂の輪郭が戻ってきました。本当にありがとう……」",
          narration: "月下香の洗練された言霊に導かれ、迷い人は確かな足取りで竹林の坂道を登っていった。"
        }
      }
    },

    // 6. 女中・玉藻
    cast_tamamo: {
      defaultCastLine: "「蒼い九尾の玉藻だよ。本当は黄泉に引き留めたいところだけど……今夜は宴会場の責任者として現世へ送り還してあげる！」",
      byVisitor: {
        vis_drinker: {
          castLine: "「ほらほらお客さん、悪霊が勧めるヨモツヘグイに手を出しちゃダメだってば！ あたしの酌で正気を保ちなよ！」",
          visitorLine: "「わっはっは！ 九尾の玉藻ちゃんに叱られちゃあ仕方ないな！ おかげで常世に堕ちずに済んだよ！」",
          narration: "蒼い九尾・玉藻の面倒見の良い取り成しで、酔客はヨモツヘグイを免れ現世へと送り還された。"
        },
        vis_merchants: {
          castLine: "「宴会場を任されてるあたしに任せな！ 胃が痛くなるような騒ぎも、三味線とトークでピシッと鎮めてみせるよ！」",
          visitorLine: "「おおーっ、玉藻さんが仕切ってくれると座敷が一気に引き締まるな！ よし、皆で現世へ帰るぞ！」",
          narration: "玉藻の巧みな座興と話術で一行の魂は安定し、竹林を割く黄泉平坂へと送り出された！"
        },
        vis_playboy: {
          castLine: "「現世に戻れないなら私のそばに置くけど……あんたはまだ還れる魂だね。ほら、狐拳で一勝負して目を覚ましな！」",
          visitorLine: "「ゾッとするほど妖艶なのに面倒見がいいんだから！ 玉藻ちゃんのおかげで現世へ帰る気になったぜ」",
          narration: "九尾の妖狐の危うい魅力と粋な計らいに、遊び人は深く感謝して現世へと帰っていった。"
        }
      }
    },

    // 7. 歌姫・るちゃ！
    cast_rucha: {
      defaultCastLine: "「歌姫のるちゃ！です♪ 美しい唄の調べと賑やかな音曲で、お座敷に雅な風を吹かせましょう！」",
      byVisitor: {
        vis_dancelover: {
          castLine: "「貴人さま、今宵は私の唄う『宵待草』の調べにて、揺らぐ御魂を鎮めてご覧にいれます♪」",
          visitorLine: "「なんと澄み渡り心に沁み入る『宵待草』の歌声か……！ 荒ぶっていた魂がすっと静まっていくぞ！」",
          narration: "歌姫・るちゃ！の響き渡る『宵待草』の独唱によりお座敷は華やぎ、格別な『雅』が満ち溢れた。"
        },
        vis_drinker: {
          castLine: "「美味しいお酒には良い唄がつきものですね♪ 私の歌声を肴に、今宵の宴を心ゆくまで楽しんでいってくださいな！」",
          visitorLine: "「いやあ、るちゃ！ちゃんの美声を聴きながら飲む酒はこの世の極楽じゃ！ おかげで現世へ還る活力が湧いてきたぞ！」",
          narration: "鬼の歌姫が奏でる華やかな歌声により宴席は大いに盛り上がり、宿の雅がいっそう深まった。"
        },
        vis_playboy: {
          castLine: "「通なお客さまには、とっておきの艶唄と座興でお相手いたしましょう♪ さあ、手拍子をどうぞ！」",
          visitorLine: "「いいねえ、その艶のある節回し！ るちゃ！ちゃんの歌声に酔いしれて、すっかり心が満たされたよ！」",
          narration: "るちゃ！の圧倒的な歌唱力に魅了され、遊び人は満足げな笑顔で黄泉平坂を登っていった。"
        }
      }
    },

    // 8. 女中・にゃる
    cast_nyaru: {
      defaultCastLine: "「おつかれでしょう？ 帳場頭のにゃるです。各座敷の霊力を最大限に活かし、黄泉平坂まで安全にお送りしますね」",
      byVisitor: {
        vis_patron: {
          castLine: "「大旦那さま、八つ槌車の提灯と神楽舞台の設えはすべて整っております。宿の総力を挙げた鎮魂の神楽をご覧あれ！」",
          visitorLine: "「ぬおおっ！？ 広間全体の提灯と襖が神楽に共鳴しておる！ にゃる殿の采配、見事なり！」",
          narration: "にゃるが大広間・神楽舞台の霊力を極限（+3）まで引き出し、大旦那の魂を完全に鎮めて現世へ送り還した！"
        },
        vis_incognito: {
          castLine: "「この離れ座敷からは現世へ続く竹林の坂『黄泉平坂』がすぐそこに見えます。ここでゆっくり記憶を取り戻してくださいね」",
          visitorLine: "「本当だ……竹林の向こうに現世の風が吹いている。にゃるさんの細やかな気遣いに救われました」",
          narration: "離れ座敷の特性を最大限に活かした接客で、迷い人は記憶を取り戻し無事に現世へ還った！"
        },
        vis_regular: {
          castLine: "「深淵の迷い人さま、今宵は月見の宴席に八つ槌車の百提灯を灯し、逢曲時最大の神楽宴をご用意いたしました！」",
          visitorLine: "「これほど温かく力強いおもてなしは初めてだ……！ にゃる殿、おかげで現世へ還れるぞ！」",
          narration: "宴席のボーナスを極限（+3）まで高めたにゃるの采配により、最も困難な魂の送り還しが成就した！"
        },
        vis_foxconnoisseur: {
          castLine: "「おつかれでしょう？ 語らいも神楽も一番心地よく響くよう、座敷の空気を整えておきましたよ」",
          visitorLine: "「うむ、座敷全体のしつらえからして一級品じゃな。見事な鎮魂のおもてなしに感服したぞ」",
          narration: "にゃるの行き届いた采配に風流人も深く頷き、逢曲時の名声がさらに高まった。"
        }
      }
    },

    // 9. 女中・らぼ
    cast_labo: {
      defaultCastLine: "「古参女中のらぼでございます。温かいお茶をご用意いたしましたので、胸のつかえをゆっくりお話しくださいね」",
      byVisitor: {
        vis_traveler: {
          castLine: "「旅のお方、夜霧の道はさぞ冷えましたでしょう。古参の私でよければ、現世のお話をいくらでもお聞きしますよ」",
          visitorLine: "「らぼさんの落ち着いた声を聞いていると、不思議と肩の力が抜けて帰るべき場所が思い出せました……」",
          narration: "古参女中・らぼの包容力ある語らいに魂が鎮まり、旅人は安らかな表情で黄泉平坂へと向かった。"
        },
        vis_incognito: {
          castLine: "「永くこの宿におりますから、迷い人さまの魂の揺らぎもよく分かりますよ。さあ、少しずつ記憶の糸を辿りましょうね」",
          visitorLine: "「ああ……らぼさんと話していたら、忘れていた大切な名前がすべて胸に戻ってきました！」",
          narration: "年季の入った丁寧な言霊が忘却の霧を解きほぐし、青年は深く感謝して現世へ還っていった。"
        },
        vis_child: {
          castLine: "「まあまあ、可愛らしいお客さまですね。怖くないですよ、温かい甘茶を飲んでお家のことをお話ししましょうね」",
          visitorLine: "「うん！ らぼさんのお茶、ぽかぽかして美味しい！ わたし、もうお家に帰れるよ！」",
          narration: "古参ならではの優しい気配りで童子の魂はすっかり落ち着き、笑顔で黄泉平坂を戻っていった。"
        }
      }
    },

    // 10. 女中・四葩
    cast_yohira: {
      defaultCastLine: "「女中の四葩でございます。語らいでも神楽でも座興でも、貴方の魂に合わせてそつなくお相手いたしますね」",
      byVisitor: {
        vis_foxconnoisseur: {
          castLine: "「風流なお客さま、静かな語らいも華やかな神楽も、この四葩が過不足なくお仕立ていたしましょう」",
          visitorLine: "「ほう、話術も神楽も見事な折り目正しさじゃ。どのお座敷でもそつなくこなすその手並み、恐れ入った！」",
          narration: "四葩の淀みないもてなしに狐面の風流人も感嘆し、晴れやかに現世の朝へと還っていった。"
        },
        vis_merchants: {
          castLine: "「皆さま、どうぞお鎮まりください。お一人ずつお話を伺いながら、温かいお料理とお酒をすぐにお回しいたします」",
          visitorLine: "「四葩さんがテキパキと座を回してくれるおかげで、すっかり安心したぞ！ 皆で現世へ帰ろう！」",
          narration: "話術と座興をそつなく両立させた四葩の給仕により、一行は落ち着きを取り戻して黄泉平坂を登っていった。"
        },
        vis_dancelover: {
          castLine: "「貴人さま、雨露に咲く紫陽花のように凛とした神楽にて、揺らぐ御魂を鎮めてご覧にいれます」",
          visitorLine: "「なんと端正で乱れのない神楽か……！ 心が静かに整い、現世へ還る道が見えてきたぞ」",
          narration: "四葩の丁寧な神楽が貴人の魂を安定させ、黄泉平坂より現世へと送り還した。"
        },
        vis_drinker: {
          castLine: "「お客さま、常世の怪しい膳よりも、私がお酌する清らかな祝酒をどうぞ。ちょうど良い加減でお相手いたしますよ」",
          visitorLine: "「いやあ、四葩さんの絶妙な気配りのおかげで悪酔いせずに済んだわい！ ありがとうよ！」",
          narration: "四葩のそつない座興によりヨモツヘグイの誘惑は払われ、酔客は無事に現世へと帰っていった。"
        }
      }
    },

    // 11. 女中・銀（仮台詞）
    cast_gin: {
      defaultCastLine: "（仮）「女中の銀です。要求どおり、過不足なく。これで黄泉平坂は開きます」",
      byVisitor: {
        vis_dancelover: {
          castLine: "（仮）「貴人さま。神楽は、求められる寸法ちょうどに。余分な揺らぎは消し、魂を鎮めます」",
          visitorLine: "（仮）「ちょうど、この調べが欲しかった……。銀どのの神楽で、現世がはっきり見える」",
          narration: "（仮）銀の寸分違わぬ神楽が貴人の魂を安定させ、黄泉平坂へと送り出した。"
        },
        vis_patron: {
          castLine: "（仮）「大旦那さま。舞台の神楽を、過不足なく重ねてみます」",
          visitorLine: "（仮）「見事な見立てだ。この神楽で、未練の寸法がぴたりと消えたぞ」",
          narration: "（仮）銀鏡の見立てどおり大旦那の魂は鎮まり、八つ槌車の提灯に一礼して現世へ還った。"
        },
        vis_child: {
          castLine: "（仮）「小さなお客さま。難しい話はしません。ちょうど良い語らいだけで、お家へ還しましょう」",
          visitorLine: "（仮）「うん。銀お姉ちゃん、やさしい。もう帰るね」",
          narration: "（仮）過不足のない語らいで童子は安心して、黄泉平坂を戻っていった。"
        }
      }
    },

    // 12. 女中・あんのん（仮台詞）
    cast_annon: {
      defaultCastLine: "（仮）「あんのんです。失敗しても、評判の傷はお茶で半分にしましょう。さあ、現世へ」",
      byVisitor: {
        vis_traveler: {
          castLine: "（仮）「旅のお方、まずはお茶を。現世のお話は、急がなくて大丈夫ですよ」",
          visitorLine: "（仮）「ああ、このお茶で肩が下りた。あんのんさん、帰る道を思い出せたよ」",
          narration: "（仮）あんのんの茶と語らいで旅人の魂は落ち着き、黄泉平坂から現世へ還った。"
        },
        vis_incognito: {
          castLine: "（仮）「名前が出てこなくても、お茶の温かさは残ります。少しずつ、一緒に思い出しましょう」",
          visitorLine: "（仮）「あんのんさんの声を聞いたら、自分の名前が戻ってきました」",
          narration: "（仮）安穏の給仕が忘却をほどき、迷い人は静かに現世への坂を登った。"
        },
        vis_child: {
          castLine: "（仮）「こわくないですよ。甘いお茶を飲んで、お家の人の話を聞かせてくださいね」",
          visitorLine: "（仮）「あったかい。あんのんお姉ちゃん、ありがとう。ママのところへ帰る」",
          narration: "（仮）あんのんの見守りで童子は笑顔のまま、黄泉平坂を戻っていった。"
        }
      }
    },

    // 13. 女中・紫苑（仮台詞）
    cast_shion: {
      defaultCastLine: "（仮）「紫苑です。神楽の席にも宴の席にも、もう一方の香を残して送り還します」",
      byVisitor: {
        vis_dancelover: {
          castLine: "（仮）「貴人さま。舞台の神楽に、宴の残香を一滴。魂が静まる調べです」",
          visitorLine: "（仮）「神楽のあとに、酒の香まで残るとは。紫苑どの、良い席だった」",
          narration: "（仮）紫苑の残香が舞台に広がり、貴人は満ち足りて現世へ還った。"
        },
        vis_drinker: {
          castLine: "（仮）「お客さま。宴の座興に、神楽の余韻を添えます。常世の膳より、こちらの盃を」",
          visitorLine: "（仮）「紫苑さんの酌は、酔っても足が地につく。現世へ帰れるよ」",
          narration: "（仮）残香の座興でヨモツヘグイは遠のき、酔客は黄泉平坂へ向かった。"
        },
        vis_playboy: {
          castLine: "（仮）「通なお客さま。神楽と座興、どちらか一方では足りません。両方の香で、目を覚ましましょう」",
          visitorLine: "（仮）「粋だね、紫苑ちゃん。常世の酒より、今の席がいいよ」",
          narration: "（仮）紫苑の残香で遊び人は正気を取り戻し、現世への坂を選んだ。"
        }
      }
    }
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
