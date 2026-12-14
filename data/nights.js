"use strict";
/* ===== ★v0.21 夜（NIGHT 1〜11）：design v0.6 9-4（おすすめで進めた・★progression 1-5）=====
   決まりは前の夜のぶんに足していく。nightRules(n) で n までの合計を返す。
   開く：クリアで次の夜（unlock.nightMax）・仲間（chars）・話（story）・パーツ（9-5）。 */
/* ★v0.22.77 design 10-23：夜ごとの敵の体力（10-2 の ×1.15 の上にかける。9-4 の「NIGHT 4 +10%」を置きかえ。N5 以降は仮） */
const NIGHT_HP={1:0.8,2:1.2,3:1.25,4:1.3,5:1.42,6:1.38,7:1.50,8:1.65,9:1.75,10:1.85,11:1.45/* ★v0.22.292 design 26-57：N11 1.85 → 1.45（零号のあとに ZERO がつづく長さと N11 の決まりのぶん）。 ★v0.22.291 design 26-56（LD balance 11-191・窓口 12-04 12:49・★虎雪 07:37 夜の曲線の作りなおし）：未強化で N1 ほぼ 95% → N11 10% のなだらかな右肩下がり。前は 1.0／2.0／2.0／2.0／1.8／1.9／2.0／2.2／2.3／2.4／2.5。N6 が N5 より低いのは N6 からエリート ×1.1、N10 と N11 が同じなのは N11 の決まりのぶんを表で引いた形。数を持つのはここだけ（③の ld の上書きは ally3_fix1.js でもとにもどす＝26-21） */};
const NIGHT_HP0=Object.freeze(Object.assign({},NIGHT_HP));/* ★v0.22.293 design 26-59：N7 1.45 → 1.50 */
/* ★v0.22.293 design 26-59（LD balance 11-197）：子ごとの「敵の体力」の倍率。数はこの表だけ（③の6人も・③の上書きは置かない）。
   その夜の敵ぜんぶ（雑魚・エリート・ゴースト・エリアのボス・その子のボス・零号・ZERO＝零号 ×1.3）に、NIGHT_HP・areaBossHp／areaBossOff・夜の決まりとかけ算（engine.js startBattleState）。
   N1 にはかけない。YUKI・RIN はなし。夜の窓の「敵の体力 ×…」は夜の数のまま（子の倍率は出さない）。 */
const CHAR_NIGHT_HP=Object.freeze({/* ★v0.22.295 design 26-63（LD 11-204 直し2）：子ごとに [から, まで, 倍率] を並べる形（同じ子の範囲は重ねない・どれにも入らない夜は ×1.0・1 より小さい倍率も同じ表） */
  HINA:  [[2,8,1.12]],
  MIO:   [[2,4,1.09],[5,5,1.05],[6,7,1.09]],
  SORA:  [[2,10,1.13]],
  KAEDE: [[2,10,1.15]],
  LUNA:  [[2,10,1.12]],
  KURO:  [[2,3,1.25],[4,4,1.20],[5,10,1.15]],/* ★v1.0.19 design 30-6：N3 1.15 → 1.25（N2 とまとめた） */
  MOMO:  [[2,11,1.06]],
  NANA:  [[2,10,1.10]],
  RIN:   [[5,7,0.95]]
});
/* ★v0.22.294 design 26-62：ZERO 前の回復（js/zero.js の HEAL＝0.30）を子ごとに上書き。数はこの表だけ（ボット qa/beta-policy.js も charZeroHeal を読む） */
const CHAR_ZERO_HEAL=Object.freeze({MIO:0.40});
function charZeroHeal(ch,base){const v=CHAR_ZERO_HEAL[ch];return typeof v==="number"?v:base}
function charNightHp(ch,n){const L=CHAR_NIGHT_HP[ch];if(!L)return 1;for(const r of L)if(n>=r[0]&&n<=r[1])return r[2];return 1}/* KURO アナザーの A1〜A3 は借りた夜（N6〜N8）の番号で呼ぶ＝×1.15 がかかる */
/* ★v0.22.139 夜の顔（design 12-3・NIGHT 1〜4＝β）：その夜だけ（次の夜に持ちこさない）。wx＝その天候のマスの割合（ほかは今の抽選）・splash＝エリートが「スプラッシュ」・fogView＝マップは n 段先まで・frzReward＝凍結のカードが報酬に出やすい */
const NIGHT_FACE={1:{n:"はじめての夜",l:"いつもの ROAD"},2:{n:"雨の夜",l:"雨のマスが多い・エリートは「スプラッシュ」（泥はね）",wx:{rain:0.5},splash:1},3:{n:"霧の夜",l:"霧のマスが多い・マップは3段先まで",wx:{fog:0.4},fogView:3},4:{n:"雪の夜",l:"雪のマスが多い・凍結のカードが報酬に出やすい",wx:{snow:0.5},frzReward:1.5}};
function nightFace(n){if(typeof G!=="undefined"&&G&&G.another&&n===G.night)return ANOTHER_FACE;/* ★v0.22.301 design 27-6：A1〜A3 は夜の顔を使わない（「ANOTHER」の1つの顔） */return NIGHT_FACE[n]||null}
/* ★v0.22.301 AN-1（design 27-6・27-7）KURO アナザーの夜3つ。night＝借りる夜の番号（NIGHT_HP・CHAR_NIGHT_HP・nightRules・KURO の決まりは本編と同じ関数でこの番号から引く）。
   areas＝AREA_BYKEY の key（3エリア＝AREA_STEPS 3 の 13・14・15段）・boss／elite＝そのエリアの差しかえ（色かえ・残夜）。回復はその夜の決まりのまま（N6〜N8＝10%） */
const ANOTHER_KURO=Object.freeze({
 A1:{night:6,areas:["street","touge","harbor"],  boss:["boss1_ak","boss2_ak","hb_boss_ak"], elite:["another_wraith","another_downhill","another_hb_quay"]},
 A2:{night:7,areas:["highway","harbor","street"],boss:["hw_boss_ak","hb_boss_ak","boss1_ak"],elite:["another_hw_long","another_hb_quay","another_wrecker"]},
 A3:{night:8,areas:["harbor","highway","circuit"],boss:["hb_boss_ak","hw_boss_ak","zan_ya"],elite:["another_hb_quay","another_hw_long","another_wrecker"]}});
/* その夜だけの体力の倍率（design 27-7 の3・LD が ±0.05 ずつ直す数。本編の NIGHT_HP・CHAR_NIGHT_HP はさわらない） */
const ANOTHER_HP={A1:1.75,A2:1.25,A3:1.00};/* ★v0.22.304 AN-4 LD 11-210（窓口承認）：A1 1.75・A2 1.25・A3 1.00（残夜の体力 560 はそのまま） */
const ANOTHER_FACE=Object.freeze({n:"ANOTHER",l:"KURO の、もう一つの夜",another:1});
function anotherHp(){return typeof G!=="undefined"&&G&&G.another&&ANOTHER_HP[G.another]||1}
const NIGHTS=[
 {n:1, add:"敵の体力 ×0.8・はじめの夜（足される決まりは、まだない）・ブローなし"/* ★v0.22.292 text-add 79章 */,                         open:{chars:["HINA"],story:["n1"]}},
 {n:2, add:"敵の体力 ×1.2・エリートのマスが出やすい・分かれ道が1つ（雨のエリートはスプラッシュ）",open:{chars:["MOMO"],story:["n2"],parts:["drysump","forged"]}},
 {n:3, add:"敵の体力 ×1.25・ブローあり",                                 open:{chars:["NANA"],story:["n3"],parts:["dogmt","synchro"]}},
 {n:4, add:"敵の体力 ×1.3",                              open:{chars:[],next:"SORA",story:["n4"],parts:["studless","spike"]}},
 /* ★v0.22.231 add の数を今の表にそろえた（NIGHT_HP 26-21・エリート 26-22・攻撃 26-22） */
 {n:5, add:"敵の体力 ×1.42・ボスのあとの回復 30% → 10%",                 open:{chars:["KAEDE"],story:["n5"],parts:["subcon","qrelease"]}},
 {n:6, add:"敵の体力 ×1.38・エリートの体力と攻撃 +10%",                  open:{chars:["RIN"],story:["n6"],parts:["dashcam","etc","aero"]}},
 {n:7, add:"敵の体力 ×1.5",                              open:{chars:["LUNA"],story:["n7"]}},
 {n:8, add:"敵の体力 ×1.65・はじめのお金 0",    open:{chars:["MIO"],story:["n8"]}},
 {n:9, add:"敵の体力 ×1.75・敵の攻撃 +10%・ナイトレイスの攻撃の上がりは2回に1回・残光の体力 −10%",                            open:{chars:["KURO"],story:["n9"]}},
 {n:10,add:"敵の体力 ×1.85・はじめのデッキに泥はね1枚",                    open:{story:["n10"]}},
 {n:11,add:"敵の体力 ×1.45・エンジン耐久の最大 −10",                     open:{story:["n11"]}},
];
/* ★v0.22 β は NIGHT 4 まで（design 9-10・チーフ 11-18 10:26）。NIGHT 4 のクリアで「次の仲間は……？」だけ見せる */
/* ★v0.22.197 design 26-7 ①：版の切りかえ BUILD＝"beta"（公開β：YUKI・HINA・MOMO・NANA・NIGHT 1〜4）／"full"（全員で遊べる版：10人・NIGHT 1〜11・ZERO）。
   決め方：ページが先に window.RR_BUILD を置いていればそれ（revremit-play は build_play.py が "beta" を書く）、なければ "full"（試作・QA・LD・母艦）。
   ②へ：BUILD は①がここで var で作る（②の側で const／let で作らないで、読むだけにしてください）。
   セーブは共通：beta で開いても、出していない子と夜は charsOpen／nightMaxAvail で見えないだけ（セーブの中身は消さない）。 */
var BUILD=(typeof window!=="undefined"&&(window.RR_BUILD==="beta"||window.RR_BUILD==="full"))?window.RR_BUILD:"full";
const BETA_CHARS=["YUKI","HINA","MOMO","NANA"];
const BETA_NIGHTS=BUILD==="beta"?4:null;/* full では null（数でない＝夜の上限なし・NIGHT 4 のあとのβの終わりも出ない） */
if(BUILD==="full"&&NIGHTS[3]&&NIGHTS[3].open&&!(NIGHTS[3].open.chars||[]).length)NIGHTS[3].open.chars=["SORA"];/* full：NIGHT 4 の初クリアで SORA が加わる（β は予告だけ） */
function nightRules(n){n=n||0;return{
  noBlow:n>0&&n<3,            // NIGHT 1・2：最大ギアでリミットをこえてもオーバーレブ（n=0 は夜なし＝α・チュートリアル：ブローあり）
  eliteW:n>=2?20:null,        // エリートの重み 12 → 20
  fork:n>=2?1:0,              // ★v0.22.144 design 24-1：NIGHT 2 から、各エリアの真ん中の段（1/3〜2/3）に分かれ道を1つ足す（段の数は同じ）
  hpMul:n>0&&NIGHT_HP[n]||1,/* ★v0.22.260 250 のスイッチ n57 は外した（数は NIGHT_HP の1か所） */  // 敵の体力（全部）★v0.22.77 design 10-23 の表（v0.22.72 の N2 ×2.2・9-4 の N4 ×1.1 を置きかえ）
  areaHeal:n>=5?0.1:null,     // ボスのあとの回復
  eliteMul:n>=6?1.1:1,        // エリートの体力・攻撃（★v0.22.222 design 26-22：N6 から ×1.2 → ×1.1。N5 以下は 1。②の夜の顔・③の ld はエリートの倍率を持たない＝ここだけ）
  atkMul:n>=9?1.1:1,          // 敵の攻撃（全部）★v0.22.231 design 26-22：×1.1 を N7 → N9 から（クーペが N5 から負けの1〜2番目）
  money0:n>=8?0:null,goldMul:1,
  rageEvery:n>=9?{wraith:2}:{},/* ★v0.22.233 design 26-22 の3つ目：ナイトレイスの「動くたびに攻撃 +1」を N9 から「2回動くごとに +1」に（①の仮の弱め方・数は LD の測りで） */
  bossKeyHp:n>=9?{boss1:0.9}:{},/* ★v0.22.246 design 26-30 の3・26-33：×0.85 → ×0.9 *//* ★v0.22.236 design 26-27：残光（boss1）の体力 ×0.85（N9〜N11・夜の体力の表のあと）。第2形態は割合なのでそのまま */
  bossMul:1,        // ボスの体力（★v0.22.234 design 26-25 の6：N9 からの ×1.15 を外す）
  startJam:n>=10?["mud"]:[],  // 初めのデッキ
  maxHp:n>=11?-10:0}}
