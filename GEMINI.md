# 逢曲時 帳場録 — 設計ルール

Gemini CLI や他のエージェントは、誘魅の数値を変える前にこれを読む。

## 能力

- これから足す誘魅の能力合計（話術+神楽+座興）は **6以下**。これは将来の女中向けの歯止めで、今いる女中の数値をこの規則に合わせて動かさない。
- **女将・常世（4/4/4）は、意図した恒久の例外**（`isSpecialSSR`）。強さの対価は、配置に雅を1使うことと、使用後2夜の全能力-2。この自己弱体は標準でも易しいでも同じ。数値も特性も変えない。
- シート変換は、SSR 以外が合計6を超えたらエラーにする。`isSpecialSSR` は警告なしで通す。

## 難易度

- 難易度で誘魅の能力・特性を変えない。`easyStats` や易しい用の特性は使わない。
- **易しい**は客人だけを易しくする。今の設定は、各要求を1下げる（最低1）。失敗時の減少は標準と同じ。要求5の客人は、元の要求のまま得意の座敷に来る。
- 設定は `data.js` の `config.difficulties`（`requirementOffset` / `penaltyRelief` / `fatigueEnabled`）。

## 客人の解き方

- 客人は、各誘魅の特性を使い、誘魅同士を組み合わせて通すのが目標。一人の素の数値だけで全部が通る形にはしない。
- 既存の誘魅の数値と特性は、オーナーが自分で調整する。バランスの提案は出してよい。数値の変更はしない。

## データと画像

- 正本は Google シート → `sheet-data/*.csv` → `scripts/sheet-to-data.js`。`node scripts/sheet-to-data.js --check` が round-trip の確認。
- 画像ファイルは追加も変更もしない。立ち絵が無い誘魅は `imagePath` を空のまま、既存の漢字枠に名前を出す。

## パスワードと公開

- `password.js` の `CAST_IDS` は順番を変えない。足すだけ。形式2は64名まで（山札の空枠は127）。古い30文字のパスワード（形式1）も読め、そこに無い女中の所持は0です。
- 公開サイトは `devmain` のルート（GitHub Pages）。`preview/` は PR ブランチの遊べるファイルのスナップショットで、セーブ鍵は `oumagatoki-save-preview` など別にする。
- PR #5 は、依頼があるまでマージしない。

## 招きに出していない女中

台詞が入るまで `gachaEnabled: false` かつ `gachaWeight: 0`。ガチャの抽選にも、未所持の一覧にも出さない。台詞が揃い、オーナーが公開すると言ったら `gachaEnabled` を外す（または `1`）かつ `gachaWeight` を `1` にする。

| ID | 名前 |
| :--- | :--- |
| cast_lily | Lily |
| cast_reiral | ReiraL |
| cast_ikururu | いくるる |
| cast_enne | えんね |
| cast_karaage | からあげ |
| cast_jagariko | じゃがりこ |
| cast_jun | じゅん |
| cast_hachimitsuum | はちみつうめ |
| cast_main | まいん |
| cast_makia | まきあ＊ |
| cast_misa | みさ |
| cast_myao | みゃお |
| cast_merufia | めるふぃあ |
| cast_moru | もる(兎 |
| cast_youmai | ようまい |
| cast_warin | わりん |
| cast_saotomesupia | 早乙女すぴあ |
| cast_muzukashishugi | 難ししゅぎ |
| cast_kineka | 来寝花 |
| cast_rinne | 輪廻 |
| cast_ouka | 櫻花 |

能力はみな 2/2/2、特性なし、画像なし、入手は招き（まだ非公開）。いさみは銀の別名なので足していない。
