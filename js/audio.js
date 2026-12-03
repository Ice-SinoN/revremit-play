/* Rev:Remit audio.js v0.52（サウンド班 2026-11-18。v0.11：SORA 編（β のあと）の音を貯めた。試作ではまだ呼ばない。v0.10.1：gate_boot {rec:true} の奥の旋律を起動音の旋律にそろえた。v0.9〜v0.5 も 2026-11-18、v0.4・v0.3 は 2026-11-07、v0.2 は 2026-11-05）
 * SE 26本・本物寄りの合成エンジン音・BGM（方向 B：チップ＋シンセ）・ジングル。音のファイルなし（WebAudio で合成）。ライブラリなし。
 * ★虎雪 08:19：音の方向 B／エンジン音は本物寄り／SE はこのまま。★08:20：エンジン音は回転が変わったときだけ約2秒。★07:31：ボイスなし。
 * 正本：revremit-audio-list.md（6章に使い方とつなぎ方の表）。
 *
 *   AUDIO.unlock()                    タイトルの最初のタップで1回
 *   AUDIO.se(id) / AUDIO.attack(ダメージ)
 *   AUDIO.setCar({idle,bandLo,bandHi,red,limit})   ラン開始で G.car から
 *   AUDIO.engineBurst(前の回転, 新しい回転)        回転が変わったら（約2秒で消える。続けて呼ぶと前を切る）
 *   AUDIO.overrev() / AUDIO.blow() / AUDIO.engineStop()
 *   AUDIO.bgm(id) / AUDIO.bgmStop() / AUDIO.redFilter(bool) / AUDIO.jingle(id)
 *   AUDIO.setVolume("master"|"se"|"engine"|"bgm", 0〜1) / AUDIO.mute(bool)
 * v0.3：BGM（title・shop・result・pzlog・talk・ending・tutorial）、SE 17本（固有スキル・状態異常・ショップ・パーツ・ミニカー・評価・会話・チュートリアル）、
 *       AUDIO.se(id,{lv}) で強化の段、AUDIO.se('rank_high',{tier:1〜3}) で S・SS・SSS。
 * v0.4：chain_up（{lv:チェインの段}で段ごとに高く）・gas_refill（{perfect:true}でもう一段明るく）・gas_empty。
 * v0.5（β）：BGM theme_hina・theme_momo・theme_nana・select・upgrade・hidden、ジングル night_select・night_up・story_unlock・ally_join（{who}）、
 *       SE upgrade_buy・card_unlock・save_ok・load_ok・overwrite_warn・autosave。chain_up は12段まで1段ずつ高く（12段は MAX の音）。
 * v0.6：BGM boss_kuuten・boss_sanka・boss_miketsu（仲間の話のボス）、SE comm_open・comm_close・comm_blip・comm_glitch（MIO の通信）。
 *       night_select・night_up は {lv:1〜11} で段ごとに半音ずつ高く（6段から低い音を足す）。
 * v0.7：ジングル hidden_win・hidden_escape（裏道のロストライン）。BGM lab（＝upgrade。強化ショップ「みおのラボ」の名前に合わせた別名）。
 * v0.8：SE photo_shutter（写真の「カシャ」。text 13-6・13-8 の MOMO 編）。
 * v0.9：SE gate_boot（CROSS GATE の起動音＝エンジンの始動音＋シリーズのフレーズ）・blow_warn（ブローの確認の小窓 text 12-1-2）。
 * v0.10：エンジン音を 6800 回転から荒く（ひずみ・ゆらぎ・吸気が増える）、7500 から「ガラガラ」（ブローの直前）。engineBurst(前,後,{top:true}) で
 *       いちばん上のギアのレッドは警告を速く。仲間のテーマ3曲は3周目の前半を「息つぎ」（主旋律とアルペジオを休む）にして、HINA の高い音を控えめに。
 *       ジングル ally_next（次の仲間は……？）、gate_boot に {rec:true}（録った起動音をスピーカーで流す＋奥の細い旋律。text 15章 9行目）。
 * v0.11：SORA 編（β のあと）：theme_sora・garage_sora・boss_muon（AUDIO.bgmPhase(2)）・gate_boot {part}・rod_swing・sora_hum。
 * v0.12：KAEDE・RIN・LUNA・KURO・MIO 編（β のあと・試作ではまだ呼ばない）：theme_kaede／rin／luna／kuro／mio、話のボス boss_kagesen（影線）・
 *       boss_ketsuban（欠番）・boss_itebosi（凍星）・boss_uramen（裏面）・boss_shiosai（潮騒）、SE turbo_swing・bow_draw・bow_shot・page_flip・num_tag・
 *       pendulum・shooting_star・kuro_glitch・heartbeat・flip_back・belt_whip・mio_kit。AUDIO.engineGhost(bool)（影線の2台目のエンジン）・
 *       AUDIO.heart(耐久の割合|null)（KURO の心拍）・AUDIO.ambient('wave')／ambientVol／ambientStop（潮騒の波）。ally_join の who に5人。
 * v0.13：design 11章の画面の音（試作には画面ができたときに）：SE card_toss・card_mod（{lv,br}）・mod_switch（{to}）・tree_cap・tree_reset。
 *       ほかは今の SE を使い回す（audio-list 11章）。
 * v0.14：SORA 編を text 18章と照らした分（β のあと）：SE amb_signal・amb_tire、AUDIO.quiet(level,fade)・AUDIO.bgmDuck(sec)・AUDIO.engineMuffle(bool)。
 * v0.52：mio_op 2行目（こゆきの通信）の comm_open を cue から外した（①の画面の通信の行にそろえる・design 26-54）。
 * v0.51：E の残りの「仮」の洗い出し（試作 v0.22.284）：焔紅葉を 7500 以上で打ったときの turbine_hi を audio.js の中で鳴らす（試作で呼ばれていなかった）、アナザーの終わりの1〜7行目に夜明けの環境音。
 * v0.50：MIO 以外の通信の行の comm_open を cue にもどした（mio_op 2行目・アナザーの終わり2行目）、アナザーのガレージの子の通信の最初の行にも（①の答え 12-01）。
 * v0.49：アナザーの色かえのボス（key の終わりの _ak）はもとのボスの曲・攻撃・天候、残夜のデータの key zan_ya（③ 12-01）。
 * v0.48：会話の cue から通信の音（comm_open）を外した（①の画面が鳴らす・12-01）。
 * v0.47：KURO アナザーの会話の場面の音（text 60章・cue 13場面・SE 5本 night_seam・starless・night_whisper・zanya_enter・rule_line）。
 * v0.46：bgmPhase(n,{cut:true})＝今すぐ次の形の頭から（残夜の第2形態の変わり目 2.4秒に合わせる・①の決め 11-30）。
 * v0.45：★虎雪 11-30 アナザー専用の曲：終わりの場面 ending_another_kuro（夜明けの長調の変奏）・リザルト result_another_kuro（新しいメロディ）。
 * v0.44：KURO アナザーの終わりのジングル another_end（{short} で2回目からの短い版）と、終わりの場面の cue（key は仮）。
 * v0.43：★虎雪 11-30 KURO アナザーのボス「残夜」：曲 boss_zanya（boss_another_kuro でも）に星と大鎌、第2形態は夜明けの光を赤いグリッチでぬりもどす。変わり目の SE zanya_phase・攻撃 zanya_atk。
 * v0.42：試作 v0.22.202 の場面の key に合わせて、cue に hw_boss_pre・hw_boss_post（と hb_boss_pre・hb_boss_post）を足した（高速のボスの前後が鳴っていなかった）。
 * v0.41：★虎雪 15:57 KURO のアナザーストーリー：ボス曲 boss_another_kuro（仮の ID・bgmPhase(2) で第2形態・心拍のモチーフ）と解放のジングル another_kuro。
 * v0.40：E の仕上げ：全曲の大きさをそろえた（BGMVOL＝曲ごとの入口の大きさ・同じ種類の曲のラウドネスの±1 LU に）、
 *       音の出だしの1サンプルの「プツッ」を直した（tone・nz などの音量のつまみを最初から 0 に。出だしが1サンプルぴったりのときに1つだけ大きな値が出ていた）。
 * v0.39：高速・港・最後の夜・ZERO の12場面の会話の音（text-add 51章）：CUES に highway_area・highway_boss_pre・highway_boss_post・roadlog_highway・roadlog_harbor を足し、
 *       harbor_area（クレーン）・harbor_boss_pre（霧のヘッドライト）・zero_ed 10行目（シャッターのすきまの朝の光）を足した。ROAD LOG は roadlog_open／close。
 * v0.38：終わりの流れ：スタッフロールの曲 credits（タイトルのメイン旋律 → YUKI のテーマ → 夜明けの長調で終わる）と jingle credits_end、
 *       10人のエンディングの曲 ending_その子（bgmFor('ending',子)）、朝が来たあとのタイトル title_morning（2周目）。
 * v0.37：高速と ZERO の絵の前の音：高速の環境音（weather(wx,{area:'highway'})）、敵の攻撃の音を敵ごとに AUDIO.enemyAtk(key,{form})＝hw_attack・hb_attack・zankyou_atk（こだま）・zero_atk {form:剣・槍・盾}、
 *       残響の出てくる音 zankyou_enter・第2形態 zankyou_phase。
 * v0.36：E の前の「仮」の洗い出し：車ごとのエンジン音（setCar({voice})・10人の車の気筒・共鳴・ターボ・ボクサー）、レッドの荒れを車のレッド・リミットに合わせた。
 * v0.35：v0.32〜v0.34 で影線の2台目のエンジン（engineGhost）が「//」のうしろに入って鳴っていなかったのを直した（①の報告・11-27 12:55）。
 * v0.34：見直し（音は同じ・呼び方も同じ）：つまみを止めるとき今の値で止める（hold・切りかえのプツッをなくす）、BGM と環境音の先読みを長く＋遅れたら飛ばす、
 *       KURO の心拍を音の時計で予約、エンジンが続けて呼ばれたときのつなぎ目を 15ms でなめらかに。
 * v0.33：design 26-5：storm_shift（嵐の夜の天候が変わる）・zero_form {n}（ZERO の形が変わる・形ごとに高く）・zero_borrow をその子の勝ち曲の頭1秒に。
 * v0.32：design 26-1：MIO の CVT のエンジン音（setEngineType('cvt')＝engine_cvt・帯の芯で cvt_core）、KAEDE の turbine_hi（7500 以上・焔紅葉の ×2）。
 * v0.31：text 38章（港）・39章（最後の夜・ZERO）の場面の音：futou_phase・light_home・frame_glow・light_gather・zero_rise・zero_morph・zero_borrow {who}・light_scatter・dawn_break、cue 8つ、埠頭の霧（futoufog）。
 * v0.30：design 25章：奥義18（ougi_sora_kyouon など・カードの id でも呼べる）、高速と港の戦闘曲・マップ・ボス曲（boss_zankyou・boss_futou）、最後の夜 boss_zero（bgmPhase 1〜3）と jingle zero_dawn、
 *       港の環境音（weather(wx,{area:'harbor'})・harborfog）。
 * v0.29：β のあとの組みこみ（窓口 11-27）：AUDIO.cue(key,i)（会話の行の音の表 CUES）・AUDIO.bossBgm(key)（新しいボス6体の曲）・SORA〜MIO の奥義の頭とツリーの曲 tree_その子。
 * v0.28：★虎雪 11-24 15:13 SORA・RIN・LUNA・KURO の戦い方の作り直し：sora_note {color}・sora_strong・sora_rise・sora_drop／sabi／waon {n}・sora_blue、
 *       rin_bow {range}・rin_first・rin_leap・rin_promote {lv}・rin_demote・rin_order {lv}、luna_moon {phase}・luna_star {cell}・luna_line／tri／full {full}、
 *       kuro_beat {bpm}・kuro_glitch_add {n}・kuro_glitch_use {n}・kuro_fall・kuro_trick {rule}、AUDIO.kuroHeart(bpm|null)（心拍をエンジン音のかわりに回す）。
 * v0.27：★11-24 design 14-3 perfect_break {n}（パーフェクト連続が切れた。キメと対の、短く下がる音。いやな感じは弱め）。
 * v0.26：★虎雪 11-24 MT と AT の差（design 14章 案C）：perfect_kime {n}（MT のパーフェクト。画面が止まる所の「キメ」。×2・×3…で高く）、
 *       at_shift（AT の自動シフトの「カチッ」）・at_down（自動シフトダウン）、drive_eco・drive_sport（AT のドライブモード）。
 * v0.25：勝ち曲の残り6人（win_sora・kaede・rin・luna・kuro・mio）、フルオート周回の曲 farm と AUDIO.farmMode(bool)（周回の間はランの中の曲の切りかえ・
 *       ジングルを止め、SE を小さく、エンジン音を鳴らさない）、bgmLayers に p1〜p4（design 10-18：p1＝リズム＋ベース＋飾り・p2＝メロディ・p3＝和音・p4＝リード）。
 * v0.24：★虎雪 11-20 08:07：天候・環境音を別のつまみ（setVolume('amb')・初期 .4）にして、かすかに。エンジン音の初期を半分（.75 → .38）。
 * v0.23：スキルツリーの画面（試作 v0.22.48）：BGM tree_yuki・tree_hina・tree_momo・tree_nana（その子のテーマの静かな変奏）と tree（共通・新しいメロディ）、
 *       AUDIO.bgmFor('tree',who)（その子の版がなければ共通）。SE tree_up {lv,who}（段をとった）・tree_down（段を外した）、tree_cap {who}（4段目にテーマの頭）。
 * v0.22：デザイン班の決め（design 10-16・10-18・10-15）に合わせた：bgmGear(速,{max:段の数})＝4パート（いつも／中／高い／最大）で次の拍から0.5秒で入り1秒で抜ける、
 *       redLoop(on,{level})・redLevel(0〜1)（設定 ふつう／弱め／切）、天候に downpour（夕立）・dawn（夜明け）・petals（花吹雪）、雪・雨などは流れつづける床の音＋粒（つなぎ目の落ち込みをなくした）、
 *       奥義：og_cutin（共通の入り。0.8秒でもよい）・奥義ごとの効果音12本（ougi_yuki_fubuki など。og_＋ID でも呼べる）、SE weak_hit（「弱点！」）。
 * v0.21：★虎雪 16:04 ①ギアで重なる BGM：曲を6つのパート（D ドラム・B ベース・H 和音・X 飾り・M メロディ・L リード）に分けて鳴らし、AUDIO.bgmLayers([...])／AUDIO.bgmGear(速)
 *       で足し引きする（どのパートも同じ小節から作るので、ぴったり重なる）。呼ばなければ今までどおり全部鳴る。②AUDIO.redLoop(bool)：レッドゾーンの
 *       エンジン音のループ＋入る瞬間の SE red_enter。③AUDIO.ambient('snow'|'blizzard'|'wind'|'rain'|'fog')：天候の環境音（'wave' も今までどおり）。
 * v0.20：★虎雪 15:38 奥義カード：se('ougi_cutin',{who,len})＝カットインの溜め → 決め（len 秒。決めの直前にその子のテーマの頭の4音）、
 *       se('ougi_hit',{who})＝奥義の当たり。{type:1〜3}（型ごとの1枚）で決めの高さを少し変える。β の4人（yuki・hina・momo・nana）。ほかの子は YUKI の形。
 * v0.19：★虎雪 15:33 キャラごとの勝ち曲：jingle('win',{who:'yuki'|'hina'|'momo'|'nana'})＝その子のテーマの頭から作った勝ち曲（3.5〜4.5秒）。
 *       who なし・まだない子は今の win。one_turn_kill も {who} を渡せばその子の勝ち曲につながる。win_yuki などの名前でも呼べる。
 * v0.18：BGM のメロディの続き（β のあと）：KAEDE・RIN・LUNA・KURO・MIO のテーマと話のボス5曲を新しいメロディに（ボス＝その子のテーマの変奏）。前は ID_v1。
 *       SORA の3曲は案 A（起動音の旋律）のまま。
 * v0.17：BGM のメロディの続き（β の残り）：select・hidden・lab を新しいメロディに（前は select_v1・hidden_v1・lab_v1）。lab は upgrade と別の曲になった（upgrade は前のまま）。
 * v0.16：★虎雪 11-19 10:14「BGM のメロディを増やす」：β の範囲の20曲を新しいメロディに（YUKI のテーマ・ガレージ・休憩は新しく足した）。
 *       前の曲は ID のうしろに _v1 をつけて残した（聞きくらべ・もどす用）。リズム shuffle・break、音色 saw・organ・pluck・whistle を足した。
 * v0.15：KAEDE〜MIO 編を text 19〜23章と照らした分（β のあと）：SE amb_horn・star_freeze・rev_swell・cup_set、num_tag に {step}（札が順に並ぶ）。
 */
(function(){
"use strict";
// ---------- 共通 ----------
const NB=new WeakMap();
function noiseBuf(c){let b=NB.get(c);if(b)return b;b=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const d=b.getChannelData(0);let s=12345;for(let i=0;i<d.length;i++){s=(s*1103515245+12345)>>>0;d[i]=(s/4294967296)*2-1;}NB.set(c,b);return b;}
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
const WV=new WeakMap();
function pulse(c,d){let m=WV.get(c);if(!m){m={};WV.set(c,m);}if(m[d])return m[d];const N=48,re=new Float32Array(N),im=new Float32Array(N);for(let n=1;n<N;n++){re[n]=2/(n*Math.PI)*Math.sin(2*Math.PI*n*d);im[n]=2/(n*Math.PI)*(1-Math.cos(2*Math.PI*n*d));}return m[d]=c.createPeriodicWave(re,im);}
const mf=m=>440*Math.pow(2,(m-69)/12);
// v0.34：つまみ（AudioParam）を t で今の値のまま止める。cancelScheduledValues だけだと、動いている途中のランプが消えて値が前の点にもどり、プツッと鳴る
function hold(p,t){if(p.cancelAndHoldAtTime){try{p.cancelAndHoldAtTime(t);return;}catch(e){}}const v=p.value;p.cancelScheduledValues(t);p.setValueAtTime(v,t);}
function tone(c,o,t,p){const{type='sine',f=440,f2=null,dur=.2,g=.5,a=.003,lin=false,wave=null,det=0,lp=null,hold=0}=p;
 const os=c.createOscillator();if(wave)os.setPeriodicWave(pulse(c,wave));else os.type=type;
 os.frequency.setValueAtTime(f,t);if(f2){lin?os.frequency.linearRampToValueAtTime(f2,t+dur):os.frequency.exponentialRampToValueAtTime(f2,t+dur);}os.detune.value=det;
 const gn=c.createGain();gn.gain.value=0;gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(g,t+a);if(hold)gn.gain.setValueAtTime(g,t+a+hold);gn.gain.exponentialRampToValueAtTime(.0001,t+dur);
 let n=os;if(lp){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;os.connect(f);n=f;}
 n.connect(gn).connect(o);os.start(t);os.stop(t+dur+.03);return os;}
function nz(c,o,t,p){const{dur=.2,g=.5,a=.002,ft='bandpass',f=1000,f2=null,q=1,hold=0}=p;
 const s=c.createBufferSource();s.buffer=noiseBuf(c);s.loop=true;const fl=c.createBiquadFilter();fl.type=ft;fl.Q.value=q;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+dur);
 const gn=c.createGain();gn.gain.value=0;gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(g,t+a);if(hold)gn.gain.setValueAtTime(g,t+a+hold);gn.gain.exponentialRampToValueAtTime(.0001,t+dur);
 s.connect(fl).connect(gn).connect(o);s.start(t,Math.random()*1.5);s.stop(t+dur+.03);}
const click=(c,o,t,g=.5)=>{nz(c,o,t,{ft:'highpass',f:4000,dur:.025,g});tone(c,o,t,{type:'square',f:2200,dur:.015,g:g*.25});};

// ---------- SE（◎） ----------
const SE=[
{id:'card_draw',name:'カードを引く',dur:.25,fn:(c,o,t)=>{nz(c,o,t,{f:2500,f2:6000,dur:.12,g:.45,q:1.5});tone(c,o,t+.05,{wave:.25,f:1568,dur:.06,g:.12});}},
{id:'card_attack_s',name:'アタック（小）',dur:.3,fn:(c,o,t)=>{tone(c,o,t,{type:'square',f:220,f2:80,dur:.08,g:.35});nz(c,o,t,{f:3000,q:2,dur:.1,g:.5});tone(c,o,t+.01,{type:'triangle',f:1200,dur:.15,g:.12});tone(c,o,t+.02,{type:'triangle',f:1750,dur:.12,g:.08});}},
{id:'card_attack_m',name:'アタック（中）',dur:.45,fn:(c,o,t)=>{tone(c,o,t,{f:170,f2:50,dur:.18,g:.75});nz(c,o,t,{ft:'lowpass',f:4500,f2:900,dur:.16,g:.55});tone(c,o,t+.01,{type:'triangle',f:900,dur:.28,g:.12});tone(c,o,t+.02,{type:'triangle',f:1310,dur:.24,g:.09});click(c,o,t+.03,.3);}},
{id:'card_attack_l',name:'アタック（大）',dur:.8,fn:(c,o,t)=>{tone(c,o,t,{f:140,f2:35,dur:.38,g:.95});nz(c,o,t,{ft:'lowpass',f:3000,f2:300,dur:.45,g:.75});tone(c,o,t,{type:'square',f:90,f2:40,dur:.22,g:.22,lp:900});[700,1020,1530].forEach((f,i)=>tone(c,o,t+.01*i,{type:'triangle',f,dur:.55,g:.1}));click(c,o,t+.04,.4);}},
{id:'card_guard',name:'ガードを打つ',dur:.4,fn:(c,o,t)=>{tone(c,o,t,{f:110,f2:60,dur:.25,g:.8});nz(c,o,t,{f:1500,dur:.06,g:.3});tone(c,o,t+.01,{type:'triangle',f:620,dur:.32,g:.14});tone(c,o,t+.01,{type:'triangle',f:930,dur:.26,g:.09});}},
{id:'card_cant',name:'打てない（＝ui_error・お金が足りないも同じ）',dur:.22,fn:(c,o,t)=>{tone(c,o,t,{type:'square',f:110,dur:.18,g:.18,a:.005,hold:.1,lp:1800});tone(c,o,t,{type:'square',f:116,dur:.18,g:.14,a:.005,hold:.1,lp:1800});}},
{id:'rev_up',name:'回転が上がる（1000→4000・本物寄り）',dur:2.2,fn:(c,o,t)=>burst(c,o,t,1000,4000,'real')},
{id:'shift_good',name:'シフトアップ：グッド',dur:.35,fn:(c,o,t)=>{click(c,o,t,.3);tone(c,o,t,{type:'sawtooth',f:300,f2:120,dur:.14,g:.15,lp:900});tone(c,o,t+.05,{wave:.25,f:988,dur:.08,g:.17});tone(c,o,t+.11,{wave:.25,f:1319,dur:.16,g:.17});}},
{id:'shift_perfect',name:'シフトアップ：パーフェクト',dur:.9,fn:(c,o,t)=>{click(c,o,t,.3);tone(c,o,t,{type:'sawtooth',f:300,f2:120,dur:.14,g:.15,lp:900});nz(c,o,t+.03,{f:3200,f2:1200,dur:.3,g:.3,q:.8});[1319,1760,2637].forEach((f,i)=>tone(c,o,t+.05+i*.05,{wave:.25,f,dur:.12,g:.15}));[2093,2637,3136].forEach((f,i)=>{tone(c,o,t+.2+i*.06,{f,dur:.6,g:.12});tone(c,o,t+.2+i*.06,{f:f*2.76,dur:.25,g:.03});});}},
{id:'shift_early',name:'シフトアップ：早すぎ',dur:.35,fn:(c,o,t)=>{click(c,o,t,.4);tone(c,o,t,{type:'sawtooth',f:140,f2:55,dur:.25,g:.25,lp:500});tone(c,o,t+.02,{f:95,f2:50,dur:.16,g:.6});tone(c,o,t+.05,{type:'square',f:220,f2:196,dur:.15,g:.08});}},
{id:'shift_down',name:'シフトダウン（MT）',dur:.45,fn:(c,o,t)=>{const os=tone(c,o,t,{type:'sawtooth',f:70,dur:.32,g:.3,a:.02,hold:.18,lp:1100});os.frequency.linearRampToValueAtTime(170,t+.15);os.frequency.linearRampToValueAtTime(135,t+.3);tone(c,o,t,{type:'square',f:35,dur:.3,g:.12,lp:400});click(c,o,t+.2,.5);}},
{id:'parking',name:'パーキングレンジ（AT）',dur:.4,fn:(c,o,t)=>{tone(c,o,t,{f:90,f2:55,dur:.3,g:.8});nz(c,o,t,{ft:'lowpass',f:800,dur:.12,g:.5});tone(c,o,t+.18,{type:'square',f:1800,dur:.025,g:.18});nz(c,o,t+.18,{ft:'highpass',f:5000,dur:.03,g:.4});}},
{id:'overrev',name:'オーバーレブ（耐久が減る）',dur:.7,fn:(c,o,t)=>{for(let i=0;i<10;i++)tone(c,o,t+i*.045,{type:'sawtooth',f:235,dur:.035,g:.28,lp:1600});tone(c,o,t,{type:'triangle',f:2400,f2:2050,dur:.55,g:.045});[0,.18].forEach(d=>tone(c,o,t+.1+d,{type:'square',f:1760,dur:.08,g:.13,hold:.05}));}},
{id:'redzone_warn',name:'レッドゾーンの警告（1回分。ゲームではくり返す）',dur:.22,fn:(c,o,t)=>{tone(c,o,t,{type:'square',f:2093,dur:.06,g:.16,hold:.04});tone(c,o,t+.09,{type:'square',f:2093,dur:.06,g:.16,hold:.04});}},
{id:'engine_blow',name:'エンジンブロー（即死）',dur:1.9,fn:(c,o,t)=>{tone(c,o,t,{f:80,f2:28,dur:.9,g:1});nz(c,o,t,{ft:'lowpass',f:3500,f2:150,dur:1.1,g:.9});const r=rng(7);for(let i=0;i<7;i++)tone(c,o,t+.1+r()*.6,{type:'triangle',f:1500+r()*2500,dur:.15,g:.07});const os=tone(c,o,t+.25,{type:'sawtooth',f:75,f2:18,dur:1.4,g:.22,lp:420});}},
{id:'hit_enemy',name:'敵にダメージ',dur:.25,fn:(c,o,t)=>{nz(c,o,t,{f:2000,dur:.08,g:.5});tone(c,o,t,{type:'square',f:180,f2:70,dur:.1,g:.28});[0,.03,.06].forEach(d=>tone(c,o,t+.04+d,{type:'square',f:3200,dur:.018,g:.07}));}},
{id:'hit_player',name:'自分にダメージ（耐久が減る）',dur:.6,fn:(c,o,t)=>{tone(c,o,t,{f:120,f2:50,dur:.2,g:.7});[520,780,1170].forEach(f=>tone(c,o,t,{type:'triangle',f,dur:.3,g:.08}));nz(c,o,t,{f:1200,dur:.08,g:.4});[.18,.3,.38].forEach((d,i)=>tone(c,o,t+d,{type:'sawtooth',f:62-i*6,dur:.07,g:.22,lp:500}));}},
{id:'guard_block',name:'防御で受けた',dur:.3,fn:(c,o,t)=>{tone(c,o,t,{type:'triangle',f:1800,dur:.25,g:.24});tone(c,o,t,{f:2700,dur:.2,g:.1});nz(c,o,t,{ft:'highpass',f:6000,dur:.02,g:.3});}},
{id:'enemy_turn',name:'敵の番が来た',dur:.5,fn:(c,o,t)=>{nz(c,o,t,{f:1200,f2:3000,dur:.18,g:.18});tone(c,o,t+.1,{type:'triangle',f:147,dur:.38,g:.45});}},
{id:'enemy_attack_warn',name:'敵の攻撃の予告',dur:.2,fn:(c,o,t)=>{tone(c,o,t,{type:'square',f:1175,dur:.06,g:.15,hold:.04});tone(c,o,t+.09,{type:'square',f:880,dur:.07,g:.15,hold:.04});}},
{id:'enemy_attack',name:'敵の攻撃（実行・共通）',dur:.45,fn:(c,o,t)=>{nz(c,o,t,{f:800,f2:2500,dur:.15,g:.3,a:.06});tone(c,o,t+.12,{f:150,f2:45,dur:.25,g:.8});nz(c,o,t+.12,{ft:'lowpass',f:2500,dur:.15,g:.5});}},
{id:'turn_end',name:'ターン終了（エンジンブレーキ）',dur:.75,fn:(c,o,t)=>{nz(c,o,t,{ft:'highpass',f:3000,dur:.03,g:.4});tone(c,o,t+.03,{type:'triangle',f:1400,dur:.04,g:.15});tone(c,o,t+.05,{type:'sawtooth',f:160,f2:60,dur:.6,g:.2,a:.03,lp:600});}},
{id:'enemy_down',name:'敵を倒した（ゴーストがほどける）',dur:.75,fn:(c,o,t)=>{const r=rng(3);for(let i=0;i<14;i++)nz(c,o,t+i*.035,{f:4000-i*220,dur:.03,g:.25,q:3});for(let i=0;i<8;i++)tone(c,o,t+i*.03,{type:'square',f:200+r()*1800,dur:.03,g:.08});tone(c,o,t+.2,{type:'triangle',f:800,f2:100,dur:.45,g:.15});}},
{id:'ui_ok',name:'決定',dur:.15,fn:(c,o,t)=>{tone(c,o,t,{wave:.25,f:1047,dur:.04,g:.18});tone(c,o,t+.04,{wave:.25,f:1568,dur:.07,g:.18});}},
{id:'ui_cancel',name:'戻る',dur:.15,fn:(c,o,t)=>{tone(c,o,t,{type:'triangle',f:392,f2:262,dur:.11,g:.4});}},
{id:'map_select',name:'マスを選ぶ・進む',dur:.4,fn:(c,o,t)=>{nz(c,o,t,{ft:'lowpass',f:700,dur:.22,g:.35,a:.03});for(let i=0;i<4;i++)nz(c,o,t+i*.05,{f:1200,dur:.02,g:.12,q:4});tone(c,o,t+.18,{wave:.25,f:784,dur:.05,g:.16});tone(c,o,t+.23,{wave:.25,f:1175,dur:.09,g:.16});}},
];

const LV={shift_good:1.4,shift_perfect:1.5,card_draw:3,card_attack_s:1.3,card_attack_m:.9,card_attack_l:.6,card_cant:1.8,rev_up:1.6,shift_down:1.2,overrev:1.8,redzone_warn:3,engine_blow:.6,hit_enemy:1.6,guard_block:1.5,enemy_turn:1.5,enemy_attack_warn:3,turn_end:1.6,enemy_down:3,ui_ok:3,ui_cancel:1.5,map_select:3.5};

// ---------- SE 追加（v0.3・2026-11-07）：固有スキル・状態異常・ショップ・パーツ・ミニカー・評価・会話・チュートリアル ----------
SE.push(
{id:'card_skill',name:'固有スキル（白猫の護り）',dur:1.4,fn:(c,o,t)=>{[2093,2637,3136,4186].forEach((f,i)=>{tone(c,o,t+i*.06,{f,dur:.7,g:.1});tone(c,o,t+i*.06,{f:f*2.76,dur:.25,g:.025});});
 for(let i=0;i<8;i++)nz(c,o,t+.15+i*.04,{f:3000+i*500,dur:.03,g:.18,q:4});tone(c,o,t+.45,{f:110,f2:55,dur:.5,g:.85});tone(c,o,t+.46,{type:'triangle',f:620,dur:.5,g:.12});tone(c,o,t+.46,{type:'triangle',f:930,dur:.45,g:.08});nz(c,o,t+.45,{ft:'highpass',f:5000,f2:9000,dur:.8,g:.06,a:.05,hold:.2});}},
{id:'freeze',name:'凍結（かかる）',dur:.7,fn:(c,o,t)=>{const r=rng(31);for(let i=0;i<10;i++)nz(c,o,t+r()*.4,{f:3000+r()*4000,dur:.025,g:.3,q:5});tone(c,o,t+.05,{f:2637,dur:.45,g:.09});tone(c,o,t+.05,{f:2637*2.76,dur:.15,g:.02});}},
{id:'burn',name:'炎上（かかる・番のはじめのダメージ）',dur:.6,fn:(c,o,t)=>{nz(c,o,t,{ft:'lowpass',f:1600,dur:.05,g:.9});tone(c,o,t,{f:95,f2:40,dur:.12,g:.6});nz(c,o,t+.04,{f:800,f2:2200,dur:.45,g:.3,a:.06,q:.7});}},
{id:'noise',name:'ノイズ（かかる）',dur:.55,fn:(c,o,t)=>{for(let i=0;i<5;i++)nz(c,o,t+i*.08,{ft:'highpass',f:2000,dur:.06,g:.3});const r=rng(41);for(let i=0;i<6;i++)tone(c,o,t+i*.06,{type:'square',f:300+r()*2000,dur:.04,g:.05});}},
{id:'shop_buy',name:'買った（チューニング）',dur:.6,fn:(c,o,t)=>{tone(c,o,t,{f:2637,dur:.25,g:.12});tone(c,o,t+.06,{f:3520,dur:.3,g:.1});for(let i=0;i<6;i++)tone(c,o,t+.2+i*.035,{type:'square',f:1200,dur:.025,g:.06});nz(c,o,t+.2,{ft:'highpass',f:3000,dur:.2,g:.08});}},
{id:'shop_sale',name:'セール・目玉商品',dur:.6,fn:(c,o,t)=>{[1568,1976,2349,3136].forEach((f,i)=>{tone(c,o,t+i*.07,{f,dur:.35,g:.1});tone(c,o,t+i*.07,{wave:.25,f,dur:.06,g:.06});});}},
{id:'tune_up',name:'部位を強化（段が上がるほど高い）',dur:.5,fn:(c,o,t,p)=>{const k=Math.pow(2,(((p&&p.lv)||1)-1)*2/12);[784,988,1319].forEach((f,i)=>tone(c,o,t+i*.07,{wave:.25,f:f*k,dur:.12,g:.15}));tone(c,o,t+.21,{f:2637*k,dur:.3,g:.05});}},
{id:'part_get',name:'パーツを取った',dur:.8,fn:(c,o,t)=>{[523,659,784,1047,1319].forEach((f,i)=>tone(c,o,t+i*.06,{wave:.25,f,dur:.12,g:.14}));tone(c,o,t+.34,{type:'triangle',f:1800,dur:.18,g:.15});tone(c,o,t+.34,{type:'triangle',f:2600,dur:.14,g:.1});nz(c,o,t+.34,{ft:'highpass',f:5000,dur:.03,g:.35});tone(c,o,t+.36,{f:2093,dur:.4,g:.06});}},
{id:'part_swap',name:'パーツの入れ替え',dur:.5,fn:(c,o,t)=>{click(c,o,t,.4);tone(c,o,t,{type:'triangle',f:1400,f2:900,dur:.1,g:.12});click(c,o,t+.22,.5);tone(c,o,t+.22,{type:'triangle',f:1800,dur:.12,g:.14});}},
{id:'card_upgrade',name:'カード強化・合成（シム）',dur:.7,fn:(c,o,t)=>{[0,2,4,5,7,9,11,12].forEach((s,i)=>tone(c,o,t+i*.035,{wave:.125,f:mf(76+s),dur:.05,g:.1}));tone(c,o,t+.3,{f:mf(100),dur:.35,g:.06});nz(c,o,t+.3,{ft:'highpass',f:6000,dur:.3,g:.05,a:.03});}},
{id:'minicar_make',name:'ミニカー完成',dur:.9,fn:(c,o,t)=>{tone(c,o,t,{f:600,dur:.05,g:.4});tone(c,o,t,{type:'triangle',f:1200,dur:.04,g:.15});nz(c,o,t,{ft:'lowpass',f:2000,dur:.03,g:.3});
 [1568,2093,2637,3136].forEach((f,i)=>tone(c,o,t+.18+i*.08,{f,dur:.45,g:.08}));}},
{id:'rank_low',name:'評価 E・D・C',dur:.6,fn:(c,o,t)=>{tone(c,o,t,{type:'triangle',f:523,dur:.25,g:.3});tone(c,o,t+.18,{type:'triangle',f:659,dur:.35,g:.3});}},
{id:'rank_mid',name:'評価 B・A',dur:.7,fn:(c,o,t)=>{[659,784,1047].forEach((f,i)=>tone(c,o,t+i*.1,{wave:.25,f,dur:i===2?.4:.12,g:.16,hold:i===2?.15:0}));}},
{id:'rank_high',name:'評価 S・SS・SSS（{tier:1〜3} で重ねる）',dur:1.6,fn:(c,o,t,p)=>{const n=Math.max(1,Math.min(3,(p&&p.tier)||1));
 for(let k=0;k<n;k++){const m=Math.pow(2,k*4/12),d=k*.28;[784,988,1175,1568].forEach((f,i)=>tone(c,o,t+d+i*.06,{wave:.25,f:f*m,dur:.12,g:.13}));}
 const e=.3+(n-1)*.28;[784,988,1175].forEach(f=>[-8,8].forEach(dt=>tone(c,o,t+e,{type:'sawtooth',f,det:dt,dur:.9,g:.04,a:.02,hold:.4,lp:2400})));tone(c,o,t+e,{wave:.25,f:1568*Math.pow(2,(n-1)*4/12),dur:.8,g:.13,hold:.3});tone(c,o,t+e,{f:130,f2:42,dur:.3,g:.6});}},
{id:'text_blip',name:'会話の文字送り（1文字）',dur:.04,fn:(c,o,t)=>{tone(c,o,t,{wave:.25,f:1568,dur:.02,g:.06});}},
{id:'text_next',name:'会話のページ送り',dur:.12,fn:(c,o,t)=>{tone(c,o,t,{wave:.25,f:1047,dur:.04,g:.12});tone(c,o,t+.04,{wave:.25,f:1319,dur:.05,g:.12});}},
{id:'tut_ok',name:'チュートリアル「できた」',dur:.5,fn:(c,o,t)=>{tone(c,o,t,{f:1319,dur:.3,g:.12});tone(c,o,t+.08,{f:1760,dur:.35,g:.12});tone(c,o,t+.08,{f:1760*2.76,dur:.12,g:.02});}},
);
Object.assign(LV,{card_skill:1.2,freeze:3,burn:1.2,noise:1.6,shop_buy:2,shop_sale:2.2,tune_up:2,part_get:1.8,part_swap:2,card_upgrade:2.2,minicar_make:1.6,rank_low:1.5,rank_mid:2,rank_high:1.6,text_blip:4,text_next:2,tut_ok:2.2});

// ---------- SE 追加（v0.4・2026-11-07）：チェイン・ガソリン（窓口 11:07「レースみたいな爽快感・コンビネーション感」） ----------
// チェイン：ペンタトニックを段ごとに1音ずつ上がる（12段まで。design 0-6 の止め＝1ターン12枚）。4段から きらめき、6段から 吹け上がりの「シュッ」と低い「ドン」、
// 9段から もう1つ低い音と1オクターブ上の重ね、12段（MAX）は和音がはじける
const CHAIN_N=[76,79,81,84,86,88,91,93,96,98,100,103];
SE.push(
{id:'chain_up',name:'チェインが伸びた（{lv:段} で12段まで段ごとに高く）',dur:.9,fn:(c,o,t,p)=>{const lv=Math.max(1,Math.min(12,(p&&p.lv)||1)),m=CHAIN_N[lv-1];
 tone(c,o,t,{wave:.25,f:mf(m-12),dur:.07,g:.12});tone(c,o,t+.035,{wave:.25,f:mf(m),dur:.16,g:.16,hold:.04});tone(c,o,t+.035,{wave:.125,f:mf(m+7),dur:.12,g:.06});
 tone(c,o,t+.035,{f:mf(m+12),dur:.35,g:.06});nz(c,o,t,{ft:'highpass',f:5000,dur:.05,g:.18});
 if(lv>=4)[0,1,2].forEach(i=>tone(c,o,t+.09+i*.04,{f:mf(m+12+[0,4,7][i]),dur:.25,g:.04}));
 if(lv>=6){nz(c,o,t,{f:1500,f2:6000,dur:.18,g:.18,a:.05,q:.8});tone(c,o,t,{f:120,f2:50,dur:.18,g:.5});}
 if(lv>=9){tone(c,o,t+.035,{wave:.25,f:mf(m-24),dur:.2,g:.07});tone(c,o,t+.2,{f:mf(m+24),dur:.35,g:.035});}
 if(lv>=12){[0,4,7,12].forEach((d,i)=>tone(c,o,t+.22+i*.04,{wave:.25,f:mf(81+d),dur:.4,g:.09}));[69,73,76].forEach(n=>[-8,8].forEach(dt=>tone(c,o,t+.22,{type:'sawtooth',f:mf(n),det:dt,dur:.6,g:.04,a:.01,hold:.2,lp:2600})));nz(c,o,t+.22,{ft:'highpass',f:6000,dur:.5,g:.1});}}},
{id:'gas_refill',name:'ガソリンがもどった（{perfect:true} でもう一段明るく）',dur:.7,fn:(c,o,t,p)=>{const pf=p&&p.perfect;
 nz(c,o,t,{f:800,f2:pf?7000:4500,dur:.22,g:.2,a:.06,q:1.2});tone(c,o,t+.05,{wave:.25,f:mf(76),dur:.08,g:.13});tone(c,o,t+.11,{wave:.25,f:mf(81),dur:.14,g:.14});
 if(pf){[88,93,96].forEach((n,i)=>{tone(c,o,t+.17+i*.05,{f:mf(n),dur:.4,g:.08});tone(c,o,t+.17+i*.05,{f:mf(n)*2.76,dur:.15,g:.02});});tone(c,o,t+.17,{wave:.25,f:mf(88),dur:.18,g:.12});}}},
{id:'gas_empty',name:'ガソリンが空になった（相手の番へ）',dur:.8,fn:(c,o,t)=>{nz(c,o,t,{f:3000,f2:400,dur:.45,g:.28,a:.01,q:.9});
 tone(c,o,t+.05,{wave:.25,f:mf(69),f2:mf(57),dur:.3,g:.12});tone(c,o,t+.32,{type:'triangle',f:mf(45),dur:.4,g:.35});tone(c,o,t+.32,{type:'square',f:mf(45),dur:.25,g:.04,lp:600});}},
);
Object.assign(LV,{chain_up:2.2,gas_refill:2.4,gas_empty:1.8});

// ---------- エンジン：本物寄り（★RA-03 2026-11-05 08:19） ----------
// 録音は使わない合成（ライセンスの心配なし・ファイル0）。4気筒の爆発の間隔（回転÷30 Hz）を音の芯にして、
// 排気の共鳴（160Hz・650Hz）・吸気のノイズ・回転のゆらぎ・踏んだときのうなり・戻したときのパンパン（アフターファイア）を足す。
const PW=new WeakMap();
function firingWave(c){let w=PW.get(c);if(w)return w;const N=40,re=new Float32Array(N),im=new Float32Array(N),r=rng(21);
 for(let n=1;n<N;n++){const a=Math.pow(n,-.75)*(n%2?1:1.35);const ph=r()*Math.PI*2;re[n]=a*Math.cos(ph);im[n]=a*Math.sin(ph);}w=c.createPeriodicWave(re,im);PW.set(c,w);return w;}
// v0.36：車ごとの声（★RA-03 本物寄りのまま、仮の「みんな YUKI の音」をやめた）。cyl＝気筒（爆発の間隔＝回転×気筒÷120 Hz）・pk1／pk2＝排気の共鳴・lp＝明るさ・g2＝半分の次数・jit＝ゆらぎ・turbo＝タービンの笛・beat＝ボクサー／V8 のドロドロ（半分の次数でゆれる）
const VOICE={yuki:{},hina:{cyl:1,pk1:320,pk2:1400,g2:.7,jit:260,lp:1.25},momo:{cyl:4,pk1:180,pk2:820,lp:1.15,ns:1.4},nana:{cyl:6,pk1:150,pk2:700,jit:110,turbo:.7,lp:1.05},
 sora:{cyl:4,pk1:200,pk2:900,lp:1.2,g2:.3},kaede:{cyl:6,pk1:140,pk2:600,jit:220,turbo:1},rin:{cyl:8,pk1:120,pk2:520,beat:.3,lp:.95},luna:{cyl:4,pk1:150,pk2:600,beat:.45,g2:.6},mio:{cyl:3,pk1:220,pk2:1000,lp:1.1,turbo:.4,g2:.5}};
function EngineReal(c,out,car){car=car||YUKI;const V=Object.assign({cyl:4,pk1:160,pk2:650,lp:1,g2:.38,jit:180,turbo:0,beat:0,ns:1},VOICE[String(car.voice||'yuki').toLowerCase()]||{});
 const RD=(car.red||7000)-200,RS=Math.max(400,(car.limit||8000)-(car.red||7000)+200),RT=(car.limit||8000)-600; // レッドの荒れ・ガラガラを車のレッド・リミットに合わせる（YUKI は前と同じ 6800／7400）
 const g=c.createGain();g.gain.value=0;g.connect(out);
 const load=c.createGain();load.gain.value=.75;
 const lp=c.createBiquadFilter();lp.type='lowpass';lp.Q.value=.8;lp.connect(load);
 const pk2=c.createBiquadFilter();pk2.type='peaking';pk2.frequency.value=V.pk2;pk2.Q.value=1.4;pk2.gain.value=7;pk2.connect(lp);
 const pk1=c.createBiquadFilter();pk1.type='peaking';pk1.frequency.value=V.pk1;pk1.Q.value=1.1;pk1.gain.value=6;pk1.connect(pk2);
 const sh=c.createWaveShaper();const cv=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/511.5-1;cv[i]=Math.tanh(x*2.6);}sh.curve=cv;sh.connect(pk1);
 const pre=c.createGain();pre.gain.value=.85;pre.connect(sh);
 // ブローの直前の「ガラガラ」：爆発の半分の速さで音量を細かく切る（7500 回転から深く）
 const rat=c.createGain();rat.gain.value=1;const ratO=c.createOscillator();ratO.type='square';const ratD=c.createGain();ratD.gain.value=0;ratO.connect(ratD).connect(rat.gain);
 const o1=c.createOscillator();o1.setPeriodicWave(firingWave(c));const g1=c.createGain();g1.gain.value=.5;o1.connect(g1).connect(pre);
 const o2=c.createOscillator();o2.type='sine';const g2=c.createGain();g2.gain.value=V.g2;o2.connect(g2).connect(pre);   // 半分の次数（クランク2回転で1周）
 // 回転のゆらぎ（少しだけ不規則に）
 const jn=c.createBufferSource();jn.buffer=noiseBuf(c);jn.loop=true;const jl=c.createBiquadFilter();jl.type='lowpass';jl.frequency.value=7;const jg=c.createGain();jg.gain.value=V.jit;
 jn.connect(jl).connect(jg);jg.connect(o1.detune);jg.connect(o2.detune);
 // 吸気のノイズ（爆発に合わせてゆれる）
 const ns=c.createBufferSource();ns.buffer=noiseBuf(c);ns.loop=true;const bp=c.createBiquadFilter();bp.type='bandpass';bp.Q.value=1.2;bp.frequency.value=1600;
 const am=c.createGain();am.gain.value=.05*V.ns;ns.connect(bp).connect(am).connect(lp);
 const mo=c.createOscillator();mo.type='square';const mg=c.createGain();mg.gain.value=.05;mo.connect(mg).connect(am.gain);
 // ボクサー・V8：爆発の強さが半分の次数でゆれる（ドロドロ）／ターボ：回転につれて高くなる笛
 const bo=c.createOscillator();bo.type='sine';const bd=c.createGain();bd.gain.value=V.beat*.5;bo.connect(bd).connect(g1.gain);
 const tw=c.createOscillator();tw.type='sine';const tg=c.createGain();tg.gain.value=0;tw.connect(tg).connect(g);
 load.connect(rat).connect(g);let sm=false; // v0.32：CVT（sm＝なめらか：踏んだうなり・戻したパンパンなし）
 const srcs=[o1,o2,jn,ns,mo,ratO,bo,tw];let prev=1000,vol=.34;
 const ff=r=>Math.max(8,r*V.cyl/120);
 return{start(t,v=.34){vol=v;srcs.forEach(s=>s.start(t));g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.05);},
  set(rpm,t,glide=.3){const f=ff(rpm),tc=glide?glide/3:0;
   const S=(p,v)=>glide?p.setTargetAtTime(v,t,tc):p.setValueAtTime(v,t);
   const rg=Math.max(0,Math.min(1,(rpm-RD)/RS)),r2=Math.max(0,Math.min(1,(rpm-RT)/500));
   S(o1.frequency,f);S(o2.frequency,f/2);S(mo.frequency,f);S(ratO.frequency,f/2);S(lp.frequency,(350+rpm*.6)*V.lp+rg*1800);S(bp.frequency,1200+rpm*.15);S(bo.frequency,f/2);S(tw.frequency,1500+rpm*.7);S(tg.gain,V.turbo*.012*Math.min(1,rpm/(car.limit||8000))**2);
   // レッド（6800〜）で荒く：ひずみ・ゆらぎ・吸気・650Hz の共鳴が増える。7500〜で「ガラガラ」
   S(pre.gain,.85+rg*1.6);S(jg.gain,180+rg*520);S(am.gain,.05+rg*.22);S(mg.gain,.05+rg*.1);S(pk2.gain,7+rg*5);S(ratD.gain,r2*.5);S(rat.gain,1-rg*.5);
   if(glide&&!sm){if(rpm>prev+300){load.gain.setTargetAtTime(1.15,t,.03);load.gain.setTargetAtTime(.75,t+glide+.25,.25);lp.frequency.setTargetAtTime(900+rpm*.8,t,.03);lp.frequency.setTargetAtTime((350+rpm*.6)*V.lp+rg*1800,t+glide+.2,.3);}
    else if(rpm<prev-800){load.gain.setTargetAtTime(.55,t,.08);const r=rng(Math.round(t*1000));for(let i=0;i<3;i++)nz(c,g,t+.15+r()*.6,{ft:'lowpass',f:1400,dur:.03,g:.9});}}
   prev=rpm;},
  cut(t,d=.03){g.gain.setValueAtTime(vol,t);g.gain.linearRampToValueAtTime(vol*.12,t+.005);g.gain.setValueAtTime(vol*.12,t+d);g.gain.linearRampToValueAtTime(vol,t+d+.005);},
  fade(t,d){g.gain.setValueAtTime(vol,t);g.gain.linearRampToValueAtTime(0,t+d);},
  stop(t){hold(g.gain,t);g.gain.linearRampToValueAtTime(0,t+.015);srcs.forEach(s=>s.stop(t+.05));},
  smooth(v){sm=!!v;},get vol(){return vol;}};
}
function makeEngine(c,o,type,cr){return EngineReal(c,o,cr);} // ★RA-03 で本物寄りに決まったので、ゲームっぽい合成（v0.2 まで）は外した
// ★虎雪 08:20：エンジン音は鳴りっぱなしにしない。回転が変わったときだけ「前の回転 → 新しい回転」を約2秒鳴らして消す。
// 1回分の音（WAV の書き出しにも使う）
function burst(c,o,t,from,to,type,opt){opt=opt||{};const dur=opt.dur||2.0,car=Object.assign({},YUKI,opt.car||{});
 const e=makeEngine(c,o,type,car);const v=type==='game'?.28:.34;e.start(t,v);e.set(from,t,0);
 const up=to>from;
 if(type==='cvt'){e.smooth(true);e.set(to,t+.05,up?1.0:1.2); // v0.32：CVT＝段がない。回転に合わせて高さがなめらかに上がり下がり＋ベルトのうなり
  const bw=c.createOscillator();bw.type='triangle';bw.frequency.setValueAtTime(from/7,t);bw.frequency.setTargetAtTime(to/7,t+.05,up?.33:.4);
  const bg=c.createGain();bg.gain.value=0;bg.gain.setValueAtTime(0,t);bg.gain.linearRampToValueAtTime(.035,t+.15);bg.gain.setValueAtTime(.035,t+dur*.45);bg.gain.linearRampToValueAtTime(0,t+dur);
  const bl=c.createBiquadFilter();bl.type='bandpass';bl.frequency.value=900;bl.Q.value=.8;bw.connect(bl).connect(bg).connect(o);bw.start(t);bw.stop(t+dur+.05);
  nz(c,o,t,{ft:'bandpass',f:Math.max(600,from/3),f2:Math.max(600,to/3),dur:dur*.9,g:.03,a:.2,q:4});}
 else e.set(to,t+.05,up?.35:.6);
 if(opt.limiter){const L=car.limit;for(let i=0;i<8;i++){e.set(i%2?L+80:L-260,t+.35+i*.055,0);e.cut(t+.35+i*.055,.02);}e.set(L,t+.8,.05);}
 if(type!=='cvt'&&up&&to>=car.bandLo&&to<=car.bandHi&&from<car.bandLo)tone(c,o,t+.3,{type:'square',f:3400,dur:.02,g:.05});
 const fadeAt=t+dur*.45;e.fade(fadeAt,dur*.55);e.stop(t+dur+.05);return e;
}
const YUKI={idle:1000,bandLo:5500,bandHi:6500,red:7000,limit:8000};

// ---------- BGM（★RA-02＝B チップ＋シンセ。WebAudio で演奏・ファイル0） ----------
const CHD={Am:[57,60,64],F:[53,57,60],C:[55,60,64],G:[55,59,62],E:[56,59,64],Dm:[57,62,65],Em:[55,59,64],D:[54,57,62],Bm:[54,59,62],B:[54,59,63],Gm:[55,58,62],Eb:[55,58,63],Cm:[55,60,63],Dmaj:[54,57,62]};
const ROOT={Am:45,F:41,C:48,G:43,E:40,Dm:50,Em:40,D:50,Bm:47,B:47,Gm:43,Eb:39,Cm:48,Dmaj:38};
// 曲：ch＝和音（1小節ずつ）、ld＝主旋律 [16分の位置, 音, 長さ]、dr＝ドラムの型、pass＝くり返しの2周目の変化
const SONGS={
 battle_street:{bpm:150,dr:'four',bells:true,
  ch:['Am','F','C','G','Am','F','G','E','Dm','Em','F','G','F','G','E','E'],
  ld:[[[0,69,4],[4,72,4],[8,76,8]],[[0,74,6],[6,72,2],[8,71,8]],[[0,72,4],[4,76,4],[8,79,4],[12,76,4]],[[0,74,12],[12,71,4]],
      [[0,69,4],[4,72,4],[8,76,4],[12,81,4]],[[0,79,4],[4,77,4],[8,76,8]],[[0,74,4],[4,76,4],[8,77,4],[12,74,4]],[[0,76,8],[8,68,8]],
      [[0,77,4],[4,76,4],[8,74,8]],[[0,76,4],[4,74,4],[8,71,8]],[[0,72,4],[4,74,4],[8,76,4],[12,77,4]],[[0,79,12],[12,77,4]],
      [[0,81,6],[6,79,2],[8,77,8]],[[0,79,4],[4,77,4],[8,76,4],[12,74,4]],[[0,76,16]],[[0,71,4],[4,74,4],[8,76,4],[12,80,4]]]},
 battle_touge:{bpm:160,dr:'dnb',bells:true,arpHi:true,
  ch:['Em','C','D','Bm','Em','C','Am','B'],
  ld:[[[0,76,4],[4,79,4],[8,83,8]],[[0,81,6],[6,79,2],[8,78,8]],[[0,78,4],[4,81,4],[8,86,4],[12,81,4]],[[0,83,12],[12,78,4]],
      [[0,76,4],[4,79,4],[8,83,4],[12,88,4]],[[0,86,4],[4,84,4],[8,83,8]],[[0,81,4],[4,83,4],[8,84,4],[12,81,4]],[[0,83,8],[8,75,8]]],
  pass2:'break'},
 battle_circuit:{bpm:165,dr:'drive',brass:true,
  ch:['Gm','Eb','F','D','Gm','Eb','Cm','D'],
  ld:[[[0,67,4],[4,70,4],[8,74,8]],[[0,72,6],[6,70,2],[8,69,8]],[[0,72,4],[4,74,4],[8,77,4],[12,74,4]],[[0,78,12],[12,74,4]],
      [[0,79,4],[4,77,4],[8,74,4],[12,70,4]],[[0,72,4],[4,74,4],[8,75,8]],[[0,75,4],[4,74,4],[8,72,4],[12,70,4]],[[0,69,8],[8,66,8]]],
  pass2:'up'},
 boss:{bpm:170,dr:'boss',enemy:true,
  ch:['Am','Am','F','F','Dm','Dm','E','E'],
  ld:[[[0,69,4],[4,72,4],[8,76,8]],[[0,74,6],[6,72,2],[8,71,8]],[[0,72,4],[4,76,4],[8,81,8]],[[0,79,8],[8,77,8]],
      [[0,77,4],[4,76,4],[8,74,8]],[[0,72,4],[4,74,4],[8,77,8]],[[0,76,12],[12,75,4]],[[0,76,8],[8,68,8]]],
  pass2:'double'},
 map:{bpm:96,dr:'half',soft:true,
  ch:['Am','F','C','G','Am','F','G','E'],
  ld:[[[0,69,4],[4,72,4],[8,76,8]],[],[[0,72,4],[4,76,4],[8,79,8]],[],[[0,69,4],[4,72,4],[8,76,4],[12,81,4]],[],[[0,74,4],[4,76,4],[8,77,8]],[[0,76,8]]]},
};
// ID → 曲と味つけ（α版：ボス3体は1曲の味つけ違い、マップ3つは1曲の味つけ違い）
const BGM={
 battle_street:{s:'battle_street'},battle_touge:{s:'battle_touge'},battle_circuit:{s:'battle_circuit'},
 elite:{s:'battle_street',tr:-2,dark:true},
 boss_zankou:{s:'boss'},boss_byakuya:{s:'boss',tr:2,bells:true},boss_zerogou:{s:'boss',tr:-1,glitch:true},
 map_street:{s:'map'},map_touge:{s:'map',tr:-5,bells:true,wind:true},map_circuit:{s:'map',tr:-2,hum:true},
};
// ---------- BGM 追加（v0.3・2026-11-07）：タイトル・ショップ・リザルト・記録ファイル・会話・エンディング・チュートリアル ----------
Object.assign(CHD,{Fmaj7:[57,60,64],Gm7:[58,62,65],Am7:[60,64,67],Bbmaj7:[57,62,65],FA:[57,60,65],BbC:[58,62,65],C7:[58,60,64],A:[57,61,64],
 P1:[57,64,69],P2:[58,65,70],P3:[57,63,69],P4:[56,62,68]});
Object.assign(ROOT,{Fmaj7:41,Gm7:43,Am7:45,Bbmaj7:46,FA:45,BbC:48,C7:48,A:45,P1:45,P2:46,P3:45,P4:44});
const TALK_LD=[[[0,69,4],[4,72,4],[8,76,8]],[[0,74,6],[6,72,2],[8,70,8]],[[0,72,4],[4,69,4],[8,67,4],[12,69,4]],[[0,65,12]],
 [[0,69,4],[4,72,4],[8,77,8]],[[0,76,4],[4,74,4],[8,72,8]],[[0,74,6],[6,72,2],[8,70,4],[12,69,4]],[[0,67,12],[12,72,4]]];
const TALK_CH=['Fmaj7','Gm7','Am7','Bbmaj7','FA','Gm7','BbC','C7'];
Object.assign(SONGS,{
 // タイトル：雪の夜の街。シリーズのフレーズをゆっくり、鈴とパッド。軽いドラム
 title:{bpm:100,dr:'half',soft:true,lead:'pulse',bells:true,
  ch:['Am','F','C','G','Am','F','G','E','F','G','Em','Am','F','G','E','E'],
  ld:[[[0,69,8],[8,72,8]],[[0,76,16]],[[0,74,8],[8,72,8]],[[0,71,16]],[[0,69,8],[8,72,8]],[[0,76,8],[8,81,8]],[[0,79,8],[8,77,8]],[[0,76,16]],
      [[0,77,8],[8,76,8]],[[0,74,16]],[[0,76,8],[8,79,8]],[[0,81,16]],[[0,77,8],[8,76,8]],[[0,74,8],[8,71,8]],[[0,76,16]],[]]},
 // ショップ：ファンク寄りのベースとエレピ、工具の音
 shop:{bpm:110,dr:'funk',lead:'pulse',ep:true,
  ch:['Dm','G','Dm','G','Em','A','Dm','G'],
  ld:[[],[[8,74,2],[10,77,2],[12,79,4]],[],[[8,81,2],[10,79,2],[12,77,4]],[],[[8,76,2],[10,79,2],[12,81,4]],[[0,77,4],[4,76,4],[8,74,8]],[]]},
 // リザルト：夜明け前の静かな達成感。フレーズをゆっくり、最後は明るく
 result:{bpm:90,dr:'half',soft:true,lead:'soft',bells:true,
  ch:['F','G','Em','Am','F','G','C','C'],
  ld:[[[0,69,8],[8,72,8]],[[0,76,16]],[[0,74,8],[8,72,8]],[[0,71,8],[8,69,8]],[[0,72,8],[8,74,8]],[[0,76,8],[8,79,8]],[[0,79,16]],[[0,72,16]]]},
 // 記録ファイル（PROJECT ZERO）：不穏で機械的。16分のきざみと心音（SNOW DROP! の file と同じ考え）
 pzlog:{bpm:100,dr:'pulse',lead:'bell',
  ch:['P1','P1','P1','P1','P2','P2','P2','P2','P3','P3','P3','P4'],
  ld:[[],[[0,76,2],[2,77,2],[4,76,4]],[],[[8,75,4],[12,76,4]],[],[[0,77,2],[2,78,2],[4,77,4]],[],[[8,76,4],[12,77,4]],[],[[0,75,2],[2,76,2],[4,75,4]],[[4,81,2],[6,82,2],[8,81,8]],[[0,74,8],[8,73,8]]]},
 // 会話：story_talk（SNOW DROP!）の主題そのまま。ドラムなし、会話のじゃまをしない
 talk:{bpm:75,dr:'none',soft:true,lead:'soft',ch:TALK_CH,ld:TALK_LD},
 // エンディング：会話の主題にドラム。2周目は全音上げて明るく
 ending:{bpm:90,dr:'half',soft:true,lead:'pulse',bells:true,ch:TALK_CH,ld:TALK_LD,pass2:'keyup'},
});
Object.assign(BGM,{title:{s:'title'},shop:{s:'shop'},result:{s:'result'},pzlog:{s:'pzlog'},talk:{s:'talk'},ending:{s:'ending'},
 tutorial:{s:'talk'}}); // ★チュートリアルは会話の曲を流用（窓口：title の流用でもよい → 教える文を読むので静かな talk にした）

const barDur=sg=>60/sg.bpm*4;
let PHASE=1; // v0.11：AUDIO.bgmPhase(n) で曲の後半に切りかえる（ボス「無音」）
function renderBar(c,o,id,b,T){
 const oD=o.D||o,oB=o.B||o,oH=o.H||o,oM=o.M||o,oX=o.X||o; // v0.21：ギアで重なるパート（D＝ドラム・B＝ベース・H＝和音・M＝メロディ・X＝飾り・L＝リード）
 const v=BGM[id],sg=SONGS[v.ph?v.ph[Math.min(v.ph.length,PHASE)-1]:v.s],st=60/sg.bpm/4,n=sg.ch.length,i=b%n,pass=Math.floor(b/n)%2,tr=(v.tr||0)+(pass===1&&sg.pass2==='keyup'?2:0);
 const cn=sg.ch[i],ch=CHD[cn].map(x=>x+tr),rt=ROOT[cn]+tr,r=rng(b*97+7);
 const brk=pass===1&&sg.pass2==='break'&&i<4, dbl=pass===1&&sg.pass2==='double', up=pass===1&&sg.pass2==='up'?12:0;
 const cyc=Math.floor(b/n)%3, rest=sg.rest&&cyc===2&&i<4; // 息つぎ（3周目の前半は主旋律とアルペジオを休む）
 const at=s=>T+s*st;
 const mu=sg.muon&&PHASE<2, gap=mu&&i%4===3; // 無音の前半：キック・ベース・主旋律なし。4小節目はほぼ無音（うすい部屋の音だけ）
 // ドラム（80年代のドラムマシン風）
 const fz=freezeCut(sg,i),fr=sg.frozen&&i%4===3,lim=fz?8:fr?0:16; // fr：凍星。4小節目は時が止まる（ドラム・ベースなし、和音と長い音だけ）
 for(let s=0;s<lim;s++){const t=at(s);
  if(mu){if(!gap&&s%2===0)nz(c,oD,t,{ft:'highpass',f:9000,dur:.03,g:s%4===0?.08:.035});continue;}
  if(sg.dr==='four'){if(s%4===0)tone(c,oD,t,{f:130,f2:42,dur:.26,g:.85});if(s===4||s===12){nz(c,oD,t,{f:1800,dur:.18,g:.42,q:.7});tone(c,oD,t,{type:'triangle',f:190,f2:150,dur:.1,g:.2});}if(s%4===2)nz(c,oD,t,{ft:'highpass',f:9000,dur:.05,g:.13});else if(s%2===1)nz(c,oD,t,{ft:'highpass',f:9000,dur:.025,g:.05});}
  if(sg.dr==='dnb'){if(!brk){if(s===0||s===10)tone(c,oD,t,{f:120,f2:40,dur:.24,g:.85});if(s===4||s===12||s===15&&i%2)nz(c,oD,t,{f:2000,dur:.16,g:s===15?.2:.45,q:.7});}nz(c,oD,t,{ft:'highpass',f:9500,dur:s%2?.02:.04,g:s%2?.04:.1});}
  if(sg.dr==='drive'){if(s%4===0||s===6)tone(c,oD,t,{f:125,f2:42,dur:.24,g:.85});if(s===4||s===12){nz(c,oD,t,{f:1700,dur:.2,g:.45,q:.7});tone(c,oD,t,{type:'triangle',f:200,f2:160,dur:.1,g:.2});}if(s%2===0)nz(c,oD,t,{ft:'highpass',f:8500,dur:.04,g:.11});}
  if(sg.dr==='boss'){const k=dbl?(s%2===0):(s%4===0||s===10);if(k)tone(c,oD,t,{f:115,f2:38,dur:.24,g:.9});if(s===4||s===12){nz(c,oD,t,{f:1600,dur:.22,g:.5,q:.6});tone(c,oD,t,{type:'triangle',f:170,f2:120,dur:.12,g:.25});}if(s%2===1)nz(c,oD,t,{ft:'highpass',f:9000,dur:.03,g:.07});}
  if(sg.dr==='funk'){if(s===0||s===7||s===10)tone(c,oD,t,{f:120,f2:45,dur:.22,g:.75});if(s===4||s===12){nz(c,oD,t,{f:1900,dur:.15,g:.38,q:.8});}nz(c,oD,t,{ft:'highpass',f:9000,dur:s%4===2?.05:.02,g:s%4===2?.11:.04});
   if(i%4===3&&s===14)for(let k=0;k<4;k++)tone(c,oD,t+k*.03,{type:'square',f:1100,dur:.02,g:.04});}
  if(sg.dr==='pulse'){if(s===0||s===6)tone(c,oD,t,{f:62,f2:38,dur:.25,g:.75});if(s%2===1)nz(c,oD,t,{ft:'highpass',f:7000,dur:.015,g:.03});
   const pn=[ch[0],ch[0]+12,ch[1],ch[0],ch[0]+1,ch[0],ch[1],ch[0]+1];tone(c,oD,t,{wave:.25,f:mf(pn[s%8]),dur:st*.8,g:.035});}
 if(sg.dr==='rock'){if(s===0||s===8||s===10||(s===14&&i%2))tone(c,oD,t,{f:120,f2:40,dur:.26,g:.95});if(s===4||s===12){nz(c,oD,t,{f:1700,dur:.22,g:.5,q:.6});tone(c,oD,t,{type:'triangle',f:180,f2:130,dur:.12,g:.25});}if(s%2===0)nz(c,oD,t,{ft:'highpass',f:7500,dur:s%4===0?.06:.03,g:s%4===0?.1:.06});if(s===0&&i%4===0)nz(c,oD,t,{ft:'highpass',f:5000,dur:1.2,g:.12});}
  if(sg.dr==='bounce'){if(s===0||s===6||s===8||s===14)tone(c,oD,t,{f:125,f2:44,dur:.2,g:s===14?.5:.8});if(s===4||s===12){nz(c,oD,t,{f:2200,dur:.13,g:.4,q:.9});}if(s%2===0||s===15)nz(c,oD,t,{ft:'highpass',f:9000,dur:.02,g:s%4===2?.1:.04});}
  if(sg.dr==='shuffle'||sg.dr==='break')drum3(c,oD,sg,s,t,st);
  if(sg.dr==='half'){if(s===0||s===10)tone(c,oD,t,{f:110,f2:45,dur:.28,g:.6});if(s===8)nz(c,oD,t,{f:1500,dur:.22,g:.25,q:.6});if(s%4===2)nz(c,oD,t,{ft:'highpass',f:8000,dur:.04,g:.06});}
 }
 // ベース（シンセのノコギリ波）
 if(mu||fr);else if(sg.dr==='funk'||sg.dr==='bounce')[[0,0],[3,12],[6,0],[8,7],[10,12],[13,0]].forEach(([s,d])=>tone(c,oB,at(s),{type:'sawtooth',f:mf(rt+d),dur:st*1.6,g:.28,hold:st*.5,lp:700}));
 else if(sg.dr==='pulse')tone(c,oB,T,{type:'sawtooth',f:mf(rt-12),dur:barDur(sg),g:.18,a:.05,hold:barDur(sg)*.7,lp:280});
 else if(sg.soft)[0,6,8,14].forEach(s=>tone(c,oB,at(s),{type:'sawtooth',f:mf(rt),dur:st*1.8,g:.2,hold:st*.6,lp:420}));
 else for(let s=0;s<lim;s+=2)tone(c,oB,at(s),{type:'sawtooth',f:mf(rt+(sg.dr==='dnb'&&s%8===6?12:0)),dur:st*1.8,g:.26,hold:st*.8,lp:520+(s%4?0:300)});
 // 和音（パッド）
 if(gap)nz(c,oH,T,{ft:'lowpass',f:500,dur:barDur(sg),g:.012,a:.2,hold:barDur(sg)*.6});
 if(!gap)ch.forEach(x=>[-8,8].forEach(d=>tone(c,oH,T,{type:'sawtooth',f:mf(x),det:d,dur:barDur(sg)*(fz?.5:fr?1.6:1),g:sg.soft?.04:.032,a:.25,hold:barDur(sg)*.6,lp:sg.soft?1100:1600})));
 // エレピの刻み（ショップ）
 if(sg.ep)[2,6,10,14].forEach(s=>ch.forEach(x=>{tone(c,oH,at(s),{f:mf(x+12),dur:st*1.6,g:.06,a:.005});tone(c,oH,at(s),{f:mf(x+24),dur:st*.6,g:.015});}));
 // アルペジオ（チップの音）
 if((sg.arpHi||sg.soft||brk)&&!rest)for(let s=0;s<lim;s+=sg.soft?2:1)tone(c,oH,at(s),{wave:.125,f:mf(ch[s%3]+(sg.arpHi?24:12)),dur:st*.9,g:(sg.soft?.035:.045)*(sg.arpG||1)});
 // 雪の鈴
 if(sg.bells||v.bells){const f=mf(ch[2]+24);tone(c,oX,at(14),{f,dur:.5,g:.06});tone(c,oX,at(14),{f:f*2.76,dur:.18,g:.015});if(sg.soft||v.bells){tone(c,oX,at(6),{f:mf(ch[1]+24),dur:.5,g:.045});}}
 // 主旋律（チップのリード／サーキットはブラス風）
 const ld=sg.ld[i]||[];
 if(!brk&&!rest&&!mu&&!fr)ld.forEach(([s,m,l],k)=>{const t=at(s)+(sg.swing&&s%4===2?st*.33:0),d=l*st,f=mf(m+tr+up);
  if(sg.holes&&(b*5+k*3)%7===2)return; // 欠番：番号が抜けたように、ときどき音が抜ける
  if(sg.shadow)tone(c,oM,Math.max(.001,t-st),{wave:.5,f:f*.998,dur:d*.9,g:.05,hold:d*.4,lp:1400}); // 影線：1手先を走る影（同じ線を16分だけ先に）
  if(sg.fore){const nx=ld[k+1];if(nx)tone(c,oM,at(nx[0])-st*2,{f:mf(nx[1]+tr+up+12),dur:st*1.5,g:.025});} // 先読み：次の音が、少し先に小さく聞こえる
  if(sg.rev){tone(c,oM,t,{wave:.25,f,dur:d*.98,g:.15,a:d*.85,lp:3000});tone(c,oM,t,{f:f*2,dur:d*.98,g:.03,a:d*.9});return;} // 裏面：逆回しのように、ふくらんでぷつっと切れる
  if(sg.glide&&k>0){const pv=mf(ld[k-1][1]+tr+up);tone(c,oM,t,{wave:.25,f:pv,f2:f,dur:.05,g:.12});tone(c,oM,t+.05,{wave:.25,f,dur:Math.max(.05,d*.95-.05),g:.16,hold:d*.5});tone(c,oM,t+st*3,{wave:.25,f,dur:d*.8,g:.04,hold:d*.4});return;} // 段のない変速（CVT）：前の音からなめらかにすべる
  const lt=sg.lead==='reed'?'reed':sg.swap?['pulse','bell','brass'][Math.floor(b/4)%3]:(sg.lead||(sg.brass?'brass':sg.soft?'soft':'pulse')); // swap：4小節ごとに音色が替わる（スイッチロッド）
  if(lt==='reed'){tone(c,oM,t,{type:'sawtooth',f,dur:d*.95,g:.1,a:.03,hold:d*.6,lp:1500});tone(c,oM,t,{f,det:5,dur:d*.95,g:.06,a:.03,hold:d*.6});}
  else if(lt==='brass'){tone(c,oM,t,{type:'sawtooth',f,dur:d*.95,g:.09,a:.02,hold:d*.6,lp:2600});tone(c,oM,t,{wave:.25,f,det:6,dur:d*.95,g:.08,hold:d*.6});}
  else if(lt==='soft')tone(c,oM,t,{f,dur:d*.95,g:.14,a:.01,hold:d*.4}),tone(c,oM,t,{f:f*2.76,dur:.2,g:.02});
  else if(lt==='bell')tone(c,oM,t,{f,dur:Math.max(.6,d),g:.12}),tone(c,oM,t,{f:f*2.76,dur:.3,g:.03}),tone(c,oM,t,{f:f*5.4,dur:.12,g:.01});
  else if(lt==='saw'){tone(c,oM,t,{type:'sawtooth',f,dur:d*.95,g:.075,a:.01,hold:d*.6,lp:3000});tone(c,oM,t,{type:'sawtooth',f,det:12,dur:d*.95,g:.05,a:.01,hold:d*.6,lp:2400});tone(c,oM,t,{wave:.125,f:f*2,dur:Math.min(d,.12),g:.03});}
  else if(lt==='organ'){[[1,.08],[2,.05],[3,.025],[4,.015]].forEach(([h,gg])=>tone(c,oM,t,{f:f*h,dur:d*.95,g:gg*(sg.soft?.8:1),a:.008,hold:d*.7}));}
  else if(lt==='pluck'){tone(c,oM,t,{type:'triangle',f,dur:Math.max(.18,Math.min(d,.45)),g:.2});tone(c,oM,t,{wave:.25,f:f*2,dur:.05,g:.06});if(d>st*3)tone(c,oM,t,{wave:.5,f,dur:d*.9,g:.035,a:.05,hold:d*.4});}
  else if(lt==='whistle'){tone(c,oM,t,{f,dur:d*.95,g:.12,a:.05,hold:d*.6});tone(c,oM,t+.12,{f,det:14,dur:Math.max(.05,d*.95-.12),g:.035,a:.1,hold:d*.4});nz(c,oM,t,{f:f*2,q:3,dur:Math.min(d,.3),g:.025,a:.03});}
  else tone(c,oM,t,{wave:.25,f,dur:d*.95,g:(sg.soft?.12:.17)*(sg.ldG||1),hold:d*.6});
  if(lt==='pulse'||lt==='brass'||lt==='saw')tone(c,oM,t+st*3,{wave:.25,f,dur:d*.8,g:.04,hold:d*.4}); // こだま
 });
 // v0.21：L＝リード（ギアの上のほうで足す。メロディの1オクターブ上の細い音＋ライドの8分）。パートで鳴らしているときだけ（ふだんの全部入りは今までどおり）
 if(o.L&&!brk&&!mu&&!fr){ld.forEach(([s,m,l])=>{const f=mf(m+tr+up+12),d=l*st;tone(c,o.L,at(s)+st*.5,{wave:.125,f,dur:Math.max(.05,d*.7),g:.07,hold:d*.3});});for(let s=0;s<lim;s+=2)nz(c,o.L,at(s),{ft:'highpass',f:7500,dur:s%4?.04:.1,g:s%4?.04:.06});}
 // ボス：敵のフレーズ（半音で下がる低い声）とぶつける
 if(sg.enemy&&!gap&&!fr){[[0,57],[3,56],[6,55],[9,54]].forEach(([s,m],k)=>((s+(i%2?8:0))%16)<lim&&tone(c,oM,at((s+(i%2?8:0))%16),{wave:.5,f:mf(m+tr-12),dur:st*(k===3?4:2),g:.07,hold:st,lp:900}));}
 // 味つけ
 if(v.glitch&&!(v.ph&&PHASE>=3)&&r()<.5){const s=Math.floor(r()*12);for(let k=0;k<4;k++)tone(c,oX,at(s)+k*st/2,{type:'square',f:200+r()*2400,dur:st/2.2,g:.05});}
 if(v.wind)nz(c,oX,T,{f:900,f2:500,q:.5,dur:barDur(sg),g:.03,a:.6,hold:barDur(sg)*.4});
 if(v.hum)tone(c,oX,T,{type:'sawtooth',f:mf(rt+12),dur:barDur(sg),g:.015,a:.5,hold:barDur(sg)*.5,lp:500});
 if((v.mystic||sg.mystic)&&i%2===1)nz(c,oX,T,{ft:'highpass',f:1500,f2:9000,dur:barDur(sg),g:.05,a:barDur(sg)*.85});
 extraBar(c,oX,v,sg,i,ch,T,st);extraBar2(c,oX,v,sg,i,ch,T,st,b,rt,fr);
 if(fz){nz(c,oX,at(8),{ft:'highpass',f:3000,dur:.06,g:.25});tone(c,oX,at(8),{f:mf(ch[2]+24),dur:barDur(sg)/2,g:.05});}
 if(v.dark)tone(c,oB,T,{type:'square',f:mf(rt-12),dur:barDur(sg)*.9,g:.05,a:.05,hold:barDur(sg)*.5,lp:300});
}
// ジングル（1回きり）
const JINGLES={
 win:{dur:2.6,fn:(c,o,t)=>{[[0,69],[.12,73],[.24,76],[.36,81]].forEach(([d,m])=>tone(c,o,t+d,{wave:.25,f:mf(m),dur:.14,g:.17}));
  [69,73,76].forEach(m=>[-8,8].forEach(dt=>tone(c,o,t+.5,{type:'sawtooth',f:mf(m),det:dt,dur:1.6,g:.05,a:.02,hold:.8,lp:2200})));tone(c,o,t+.5,{wave:.25,f:mf(81),dur:1.4,g:.15,hold:.6});
  tone(c,o,t+.5,{f:130,f2:42,dur:.3,g:.8});nz(c,o,t+.5,{f:1800,dur:.25,g:.4,q:.7});
  const os=tone(c,o,t+1.9,{type:'sawtooth',f:60,dur:.4,g:.18,a:.02,hold:.12,lp:900});os.frequency.linearRampToValueAtTime(140,t+2.05);os.frequency.linearRampToValueAtTime(90,t+2.3);
  tone(c,o,t+.9,{f:mf(93),dur:.8,g:.05});}},
 one_turn_kill:{dur:3,fn:(c,o,t)=>{[69,72,76,81,84,88,93].forEach((m,k)=>tone(c,o,t+k*.07,{wave:.25,f:mf(m),dur:.18,g:.14}));JINGLES.win.fn(c,o,t+.45);}},
 gameover:{dur:4.2,fn:(c,o,t)=>{const os=tone(c,o,t,{type:'sawtooth',f:55,f2:14,dur:1.4,g:.25,lp:380});
  [[1.1,[57,60,64]],[2.0,[53,56,60]]].forEach(([d,ch])=>ch.forEach(m=>[-8,8].forEach(dt=>tone(c,o,t+d,{type:'sawtooth',f:mf(m-12),det:dt,dur:1.9,g:.05,a:.05,hold:.7,lp:900}))));
  [[1.1,64],[1.5,62],[2.0,60],[2.6,57]].forEach(([d,m])=>tone(c,o,t+d,{wave:.25,f:mf(m),dur:.6,g:.1,hold:.25}));tone(c,o,t+2.0,{f:mf(81),dur:1.5,g:.04});}},
};

const LVJ={win:1,one_turn_kill:1,gameover:1};
// ---------- β（v0.5・2026-11-18）：仲間3人のテーマ・キャラ選び・強化ショップ・隠しステージ・難易度／解放のジングル・セーブの SE ----------
// 正本：revremit-progression.md v0.4。仲間はシナリオ班のおすすめ HINA・MOMO・NANA（虎雪に確認中）。
Object.assign(CHD,{Bb:[53,58,62],Ab:[56,60,63],Aaug:[57,61,65],Baug:[59,63,67],Gaug:[55,59,63],Faug:[53,57,61]});
Object.assign(ROOT,{Bb:46,Ab:44,Aaug:45,Baug:47,Gaug:43,Faug:41});
Object.assign(SONGS,{
 // HINA（モンキー125・体育会系の後輩・速攻）：明るい D メジャー、速い8ビート、16分で駆け上がる。シリーズのフレーズを長調に
 theme_hina:{bpm:172,dr:'drive',lead:'pulse',arpHi:true,arpG:.55,ldG:.8,rest:true,pass2:'keyup',
  ch:['D','A','Bm','G','D','A','G','A'],
  ld:[[[0,74,2],[2,78,2],[4,81,4],[8,86,4],[12,81,4]],[[0,79,6],[6,78,2],[8,76,8]],[[0,78,2],[2,79,2],[4,81,2],[6,83,2],[8,86,8]],[[0,83,4],[4,81,4],[8,79,4],[12,78,4]],
      [[0,74,2],[2,78,2],[4,81,4],[8,86,4],[12,90,4]],[[0,88,4],[4,86,4],[8,85,8]],[[0,83,4],[4,85,4],[8,86,4],[12,88,4]],[[0,90,8],[8,88,4],[12,85,4]]]},
 // MOMO（ND ロードスター・お姉さんで甘えんぼ・大連鎖で逆転）：F メジャーのディスコ寄り、はねるベースとエレピ、鈴
 theme_momo:{bpm:124,dr:'funk',lead:'pulse',ep:true,bells:true,rest:true,pass2:'keyup',
  ch:['F','Dm','Bb','C','F','Am','Bb','C'],
  ld:[[[0,69,4],[4,72,4],[8,76,8]],[[0,74,6],[6,72,2],[8,69,8]],[[0,70,4],[4,74,4],[8,77,4],[12,74,4]],[[0,72,12],[12,67,4]],
      [[0,69,4],[4,72,4],[8,77,6],[14,76,2]],[[0,76,4],[4,74,4],[8,72,8]],[[0,74,4],[4,77,4],[8,81,8]],[[0,79,8],[8,76,8]]]},
 // NANA（GR スープラ・高飛車お嬢様・最大のライバル）：C マイナーの華やかなブラスと速いアルペジオ（チェンバロ風）
 theme_nana:{bpm:158,dr:'drive',lead:'brass',arpHi:true,arpG:.75,rest:true,
  ch:['Cm','Ab','Eb','Bb','Cm','Ab','G','G'],
  ld:[[[0,75,4],[4,79,4],[8,84,8]],[[0,82,6],[6,80,2],[8,79,8]],[[0,79,4],[4,82,4],[8,87,4],[12,82,4]],[[0,86,12],[12,82,4]],
      [[0,84,2],[2,86,2],[4,87,4],[8,91,4],[12,87,4]],[[0,86,4],[4,84,4],[8,80,8]],[[0,79,4],[4,83,4],[8,86,4],[12,89,4]],[[0,91,8],[8,86,4],[12,83,4]]]},
 // キャラ選び：期待が高まる中くらいのテンポ。フレーズを間をあけて
 select:{bpm:112,dr:'half',soft:true,lead:'pulse',bells:true,
  ch:['Am','F','C','G','Dm','F','G','E'],
  ld:[[[0,69,4],[4,72,4],[8,76,8]],[],[[0,74,6],[6,72,2],[8,71,8]],[],[[0,76,4],[4,79,4],[8,81,8]],[],[[0,79,4],[4,77,4],[8,76,4],[12,74,4]],[[0,76,8],[8,80,8]]]},
 // ラン後の強化ショップ：ガレージで落ち着いて買い物。エレピとやわらかい主旋律
 upgrade:{bpm:96,dr:'half',soft:true,lead:'soft',ep:true,
  ch:['C','Am','F','G','C','Am','Dm','G'],
  ld:[[[0,76,4],[4,79,4],[8,84,8]],[],[[0,81,4],[4,79,4],[8,77,8]],[],[[0,76,4],[4,77,4],[8,79,8]],[],[[0,77,4],[4,76,4],[8,74,8]],[[0,79,8]]]},
 // 隠しステージ：ふだんの戦闘のノリのまま、全音音階（増三和音）で不思議に。逆回しのようにふくらむ音
 hidden:{bpm:138,dr:'four',lead:'bell',mystic:true,
  ch:['Aaug','Baug','Aaug','Gaug','Faug','Gaug','Aaug','Baug'],
  ld:[[[0,69,4],[4,73,4],[8,77,8]],[[0,75,6],[6,73,2],[8,71,8]],[[0,73,4],[4,77,4],[8,81,8]],[[0,79,12]],
      [[0,77,4],[4,75,4],[8,73,8]],[[0,71,4],[4,73,4],[8,75,8]],[[0,77,4],[4,81,4],[8,85,4],[12,81,4]],[[0,83,16]]]},
});
Object.assign(BGM,{theme_hina:{s:'theme_hina'},theme_momo:{s:'theme_momo'},theme_nana:{s:'theme_nana'},select:{s:'select'},upgrade:{s:'upgrade'},hidden:{s:'hidden'}});

// ジングル（β）。仲間が加わった：{who:'hina'|'momo'|'nana'} でその子の高さ・色に
const WHO={yuki:0,hina:5,momo:-4,nana:3,sora:7};
Object.assign(JINGLES,{
 night_select:{dur:1.6,fn:(c,o,t,p)=>{const lv=Math.max(1,Math.min(11,(p&&p.lv)||1)),k=lv-1;click(c,o,t,.5);click(c,o,t+.25,.5);tone(c,o,t+.45,{f:mf(33+k),dur:1.0,g:.5,a:.1,hold:.3});
  [57,60,64].forEach((m,i)=>tone(c,o,t+.5+i*.08,{wave:.25,f:mf(m+12+k),dur:.5,g:.09}));tone(c,o,t+.75,{f:mf(88+k),dur:.8,g:.05});
  if(lv>=6)tone(c,o,t+.45,{type:'sawtooth',f:mf(33+k-12),dur:1.0,g:.12,a:.05,hold:.3,lp:300});}},
 night_up:{dur:2.8,fn:(c,o,t,p)=>{const lv=Math.max(1,Math.min(11,(p&&p.lv)||1)),k=lv-1;[45,48,52,57,60,64].forEach((m,i)=>tone(c,o,t+i*.09,{type:'sawtooth',f:mf(m+12+k),dur:.25,g:.08,lp:2400}));
  nz(c,o,t,{f:400,f2:5000,dur:.6,g:.2,a:.5,q:.7});tone(c,o,t+.6,{f:110,f2:38,dur:.5,g:.9});nz(c,o,t+.6,{f:1600,dur:.3,g:.4,q:.6});
  [57,59,60,64].forEach(m=>[-8,8].forEach(d=>tone(c,o,t+.6,{type:'sawtooth',f:mf(m+k),det:d,dur:2,g:.04,a:.02,hold:.9,lp:1800})));if(lv>=6)tone(c,o,t+.6,{type:'sawtooth',f:mf(33+k),dur:1.6,g:.15,a:.03,hold:.6,lp:320});
  const r=rng(77);for(let i=0;i<6;i++)tone(c,o,t+1.0+r()*.9,{type:'square',f:300+r()*2500,dur:.03,g:.05});}},
 story_unlock:{dur:3.2,fn:(c,o,t)=>{[65,69,72,76,79,84].forEach((m,i)=>{tone(c,o,t+i*.12,{f:mf(m+12),dur:1.2,g:.08});tone(c,o,t+i*.12,{f:mf(m+12)*2.76,dur:.3,g:.02});});
  [53,57,60,64].forEach(m=>[-8,8].forEach(d=>tone(c,o,t+.3,{type:'sawtooth',f:mf(m),det:d,dur:2.6,g:.03,a:.8,hold:1,lp:1400})));
  for(let i=0;i<10;i++)tone(c,o,t+.9+i*.06,{wave:.125,f:mf(84+(i%4)*3),dur:.04,g:.05});tone(c,o,t+1.6,{wave:.25,f:mf(81),dur:1,g:.1,hold:.4});}},
 ally_join:{dur:3.2,fn:(c,o,t,p)=>{const k=WHO[(p&&p.who)||'yuki']||0;
  [[0,69],[.1,72],[.2,76],[.45,74],[.55,72],[.65,76]].forEach(([d,m])=>tone(c,o,t+d,{wave:.25,f:mf(m+k),dur:.12,g:.16}));
  tone(c,o,t+.85,{f:130,f2:42,dur:.3,g:.85});nz(c,o,t+.85,{f:1800,dur:.25,g:.4,q:.7});
  [69,73,76].forEach(m=>[-8,8].forEach(d=>tone(c,o,t+.85,{type:'sawtooth',f:mf(m+k),det:d,dur:2,g:.05,a:.02,hold:1,lp:2400})));
  tone(c,o,t+.85,{wave:.25,f:mf(81+k),dur:1.6,g:.15,hold:.7});[93,97,100].forEach((m,i)=>tone(c,o,t+1.0+i*.08,{f:mf(m+k),dur:.6,g:.05}));}},
});
Object.assign(LVJ,{night_select:1,night_up:1,story_unlock:2.5,ally_join:1});

SE.push(
{id:'upgrade_buy',name:'強化ショップで買った（マネーを払う）',dur:.8,fn:(c,o,t)=>{const r=rng(55);for(let i=0;i<7;i++)tone(c,o,t+r()*.25,{f:2600+r()*1800,dur:.18,g:.07});
 tone(c,o,t+.28,{f:2637,dur:.3,g:.12});tone(c,o,t+.34,{f:3520,dur:.35,g:.1});nz(c,o,t,{ft:'highpass',f:4000,dur:.25,g:.08});}},
{id:'card_unlock',name:'カードが解放された',dur:1.1,fn:(c,o,t)=>{nz(c,o,t,{f:1000,f2:6000,dur:.18,g:.25,a:.04,q:.8});
 [76,81,84,88,93].forEach((m,i)=>tone(c,o,t+.12+i*.05,{wave:.25,f:mf(m),dur:.12,g:.13}));tone(c,o,t+.4,{f:mf(100),dur:.6,g:.07});tone(c,o,t+.4,{f:mf(100)*2.76,dur:.2,g:.02});
 [69,76,81].forEach(m=>tone(c,o,t+.4,{type:'sawtooth',f:mf(m),dur:.6,g:.03,a:.02,hold:.2,lp:2400}));}},
{id:'save_ok',name:'セーブした',dur:.55,fn:(c,o,t)=>{click(c,o,t,.35);[72,76,79].forEach((m,i)=>tone(c,o,t+.04+i*.06,{wave:.25,f:mf(m+12),dur:.1,g:.13}));tone(c,o,t+.22,{f:mf(91),dur:.3,g:.06});}},
{id:'load_ok',name:'ロードした',dur:.6,fn:(c,o,t)=>{nz(c,o,t,{f:5000,f2:1200,dur:.18,g:.18,q:.8});[91,86,84].forEach((m,i)=>tone(c,o,t+.08+i*.07,{wave:.25,f:mf(m),dur:.1,g:.12}));tone(c,o,t+.3,{f:mf(72),dur:.3,g:.12});}},
{id:'overwrite_warn',name:'上書きの確認（「上書きしますか？」が出たとき）',dur:.45,fn:(c,o,t)=>{[0,.17].forEach(d=>{tone(c,o,t+d,{wave:.5,f:mf(81),dur:.07,g:.1,hold:.03});tone(c,o,t+d+.07,{wave:.5,f:mf(76),dur:.08,g:.1,hold:.03});});}},
{id:'autosave',name:'オートセーブ（小さく）',dur:.2,fn:(c,o,t)=>{tone(c,o,t,{wave:.25,f:mf(84),dur:.04,g:.06});tone(c,o,t+.05,{wave:.25,f:mf(91),dur:.06,g:.05});}},
);
Object.assign(LV,{upgrade_buy:2,card_unlock:2.8,save_ok:2.6,load_ok:2.6,overwrite_warn:3,autosave:2});

// ---------- v0.6（2026-11-18）：仲間の話のボス3体（その子のテーマのボス・アレンジ）・MIO の通信の SE ----------
// 正本：revremit-story.md 7-4（HINA＝空転・MOMO＝散花・NANA＝未決）。★チーフ 11-18：その子の話のボスだけ、その子のテーマのアレンジでよい。
Object.assign(CHD,{Fm:[56,60,65],Db:[56,61,65],Bbm:[53,58,61],Csus:[55,60,65]});
Object.assign(ROOT,{Fm:41,Db:49,Bbm:46,Csus:48});
Object.assign(SONGS,{
 // 空転（くうてん）：HINA のテーマを D マイナーに。タイヤが空回りするように、同じ2音の16分がぐるぐる回りつづける（spin）。2周目はキックが倍
 boss_kuuten:{bpm:176,dr:'boss',enemy:true,spin:true,lead:'pulse',pass2:'double',
  ch:['Dm','Dm','Bb','A','Dm','Dm','Bb','A'],
  ld:[[[0,74,2],[2,77,2],[4,81,4],[8,86,4],[12,81,4]],[[0,79,6],[6,77,2],[8,76,8]],[[0,77,2],[2,79,2],[4,81,2],[6,82,2],[8,86,8]],[[0,85,8],[8,81,8]],
      [[0,74,2],[2,77,2],[4,81,4],[8,74,2],[10,77,2],[12,81,4]],[[0,74,2],[2,77,2],[4,81,4],[8,74,2],[10,77,2],[12,81,4]],[[0,82,4],[4,81,4],[8,79,4],[12,77,4]],[[0,76,8],[8,73,8]]]},
 // 散花（さんか）：MOMO のテーマを F マイナーに。解散したクラブの最後のツーリング。はねるベースは残して、鈴とさみしい和音。2周目の前半はブレイク
 boss_sanka:{bpm:128,dr:'boss',enemy:true,ep:true,bells:true,lead:'pulse',pass2:'break',
  ch:['Fm','Db','Bbm','C','Fm','Db','Bbm','C'],
  ld:[[[0,68,4],[4,72,4],[8,77,8]],[[0,75,6],[6,73,2],[8,68,8]],[[0,70,4],[4,73,4],[8,77,4],[12,73,4]],[[0,72,12],[12,67,4]],
      [[0,68,4],[4,72,4],[8,77,6],[14,75,2]],[[0,75,4],[4,73,4],[8,72,8]],[[0,73,4],[4,77,4],[8,80,8]],[[0,79,8],[8,76,8]]]},
 // 未決（みけつ）：NANA のテーマのブラスを、止まった決勝の時計の「チッ、チッ」の上で（clock）。4小節ごとに一瞬止まる（freeze）
 boss_miketsu:{bpm:162,dr:'boss',enemy:true,lead:'brass',arpHi:true,clock:true,freeze:true,
  ch:['Cm','Ab','Eb','G','Cm','Ab','Csus','G'],
  ld:[[[0,75,4],[4,79,4],[8,84,8]],[[0,82,6],[6,80,2],[8,79,8]],[[0,79,4],[4,82,4],[8,87,4],[12,82,4]],[[0,86,8]],
      [[0,84,2],[2,86,2],[4,87,4],[8,91,4],[12,87,4]],[[0,86,4],[4,84,4],[8,80,8]],[[0,84,4],[4,82,4],[8,79,4],[12,77,4]],[[0,79,8]]]},
});
Object.assign(BGM,{boss_kuuten:{s:'boss_kuuten'},boss_sanka:{s:'boss_sanka'},boss_miketsu:{s:'boss_miketsu'}});
// 味つけ（renderBar の最後で呼ぶ）
function extraBar(c,o,v,sg,i,ch,T,st){const at=s=>T+s*st;
 if(sg.spin)for(let s=0;s<16;s++)tone(c,o,at(s),{wave:.125,f:mf(ch[0]+(s%2?26:24)),dur:st*.7,g:.03});
 if(sg.spin&&i%2===1)nz(c,o,T+st*8,{f:600,f2:2400,dur:st*8,g:.05,a:st*6,q:2});
 if(sg.clock)for(let s=0;s<16;s+=4){if(sg.freeze&&i%4===3&&s>=8)break;nz(c,o,at(s),{ft:'highpass',f:6000,dur:.02,g:.14});tone(c,o,at(s),{type:'square',f:s?2400:3200,dur:.012,g:.05});}
}
// 4小節目の後半を止める（未決）：その小節は 8 の位置で全部切る
function freezeCut(sg,i){return sg.freeze&&i%4===3;}

// MIO の通信（会話の場面。MIO 編では YUKI の通信にも使う）
SE.push(
{id:'comm_open',name:'通信が入った（MIO）',dur:.5,fn:(c,o,t)=>{nz(c,o,t,{f:2500,dur:.09,g:.25,q:.6});tone(c,o,t+.1,{wave:.5,f:mf(88),dur:.07,g:.1,hold:.03});tone(c,o,t+.19,{wave:.5,f:mf(93),dur:.1,g:.1,hold:.04});nz(c,o,t+.1,{f:3500,dur:.3,g:.02,a:.02,hold:.15,q:.5});}},
{id:'comm_close',name:'通信が切れた',dur:.4,fn:(c,o,t)=>{tone(c,o,t,{wave:.5,f:mf(93),dur:.06,g:.09,hold:.02});tone(c,o,t+.08,{wave:.5,f:mf(86),dur:.08,g:.09,hold:.02});nz(c,o,t+.17,{f:2200,f2:600,dur:.12,g:.2,q:.7});}},
{id:'comm_blip',name:'通信の文字送り（1文字・text_blip より少しこもる）',dur:.05,fn:(c,o,t)=>{tone(c,o,t,{wave:.5,f:mf(84),dur:.025,g:.05,lp:2400});nz(c,o,t,{f:3000,dur:.015,g:.03,q:.8});}},
{id:'comm_glitch',name:'通信が乱れた（ボスの前など）',dur:.7,fn:(c,o,t)=>{const r=rng(91);for(let i=0;i<7;i++){const d=r()*.5;nz(c,o,t+d,{f:1000+r()*4000,dur:.04,g:.22,q:1.5});if(r()<.5)tone(c,o,t+d,{type:'square',f:400+r()*2000,dur:.03,g:.04});}
 tone(c,o,t+.05,{wave:.5,f:mf(88),f2:mf(76),dur:.4,g:.05,lin:true});}},
);
Object.assign(LV,{comm_open:2.6,comm_close:2.4,comm_blip:4,comm_glitch:2});

// ---------- v0.7（2026-11-18）：裏道（ロストライン）のジングル・みおのラボ ----------
// 正本：revremit-design.md 9-6・text.md 12-5。勝つ＝不思議な全音音階から明るい和音へほどける（このあと card_unlock）。
// 逃げられた＝負けではないので暗くしない。全音音階が下りながら遠ざかり、ほどけないまま消える
Object.assign(JINGLES,{
 hidden_win:{dur:2.6,fn:(c,o,t)=>{[69,71,73,75,77,79].forEach((m,i)=>{tone(c,o,t+i*.06,{f:mf(m+12),dur:.6,g:.07});tone(c,o,t+i*.06,{f:mf(m+12)*2.76,dur:.2,g:.015});});
  nz(c,o,t,{ft:'highpass',f:1500,f2:9000,dur:.45,g:.08,a:.4});
  tone(c,o,t+.45,{f:130,f2:42,dur:.3,g:.8});nz(c,o,t+.45,{f:1800,dur:.25,g:.4,q:.7});
  [69,73,76].forEach(m=>[-8,8].forEach(d=>tone(c,o,t+.45,{type:'sawtooth',f:mf(m),det:d,dur:1.8,g:.05,a:.02,hold:.8,lp:2400})));
  [[.45,81],[.57,85],[.69,88]].forEach(([d,m])=>tone(c,o,t+d,{wave:.25,f:mf(m),dur:.14,g:.15}));tone(c,o,t+.81,{wave:.25,f:mf(93),dur:1.2,g:.14,hold:.5});
  tone(c,o,t+.9,{f:mf(100),dur:.9,g:.05});}},
 hidden_escape:{dur:2.6,fn:(c,o,t)=>{nz(c,o,t,{f:4000,f2:500,dur:1.2,g:.2,a:.15,q:.7});
  [81,79,77,75,73,71].forEach((m,i)=>tone(c,o,t+.1+i*.12,{f:mf(m),dur:.7,g:.08-i*.008}));
  [57,61,65].forEach(m=>[-8,8].forEach(d=>tone(c,o,t+.4,{type:'sawtooth',f:mf(m),det:d,dur:2,g:.035,a:.3,hold:.6,lp:1200})));
  tone(c,o,t+1.0,{wave:.25,f:mf(77),dur:.9,g:.06,hold:.2});}},
});
Object.assign(LVJ,{hidden_win:1,hidden_escape:1.6});
// v0.10：β の終わり「次の仲間は……？」（text 12-2 ally_next・15章 next_sora の前）。ally_join のファンファーレの頭だけ鳴って、決めの音の手前で止まる（問いかけ）
Object.assign(JINGLES,{ally_next:{dur:2.6,fn:(c,o,t)=>{[[0,69],[.1,72],[.2,76],[.45,74],[.55,72]].forEach(([d,m])=>tone(c,o,t+d,{wave:.25,f:mf(m+2),dur:.12,g:.15}));
 tone(c,o,t+.7,{wave:.25,f:mf(80),dur:.9,g:.1,hold:.2});[69,73,77].forEach(m=>[-8,8].forEach(d=>tone(c,o,t+.7,{type:'sawtooth',f:mf(m),det:d,dur:1.8,g:.035,a:.3,hold:.6,lp:1600})));
 [0,.18,.36].forEach((d,i)=>tone(c,o,t+1.3+d,{f:mf(88+i*2),dur:.6,g:.04}));}}});
Object.assign(LVJ,{ally_next:3.5});
Object.assign(BGM,{lab:{s:'upgrade'}}); // 強化ショップ「みおのラボ」（text.md 12-4）。upgrade と同じ曲。どちらで呼んでもよい

// ---------- v0.8（2026-11-18）：写真の「カシャ」（text.md 13-6 momo_boss_post 3行目・13-8 momo_ed 21行目） ----------
SE.push({id:'photo_shutter',name:'写真を撮った（カシャ）',dur:.35,fn:(c,o,t)=>{nz(c,o,t,{ft:'highpass',f:3000,dur:.03,g:.5});tone(c,o,t,{f:220,f2:120,dur:.05,g:.35});
 nz(c,o,t+.07,{f:2500,f2:1200,dur:.06,g:.35,q:1.2});nz(c,o,t+.13,{ft:'highpass',f:4000,dur:.025,g:.4});tone(c,o,t+.13,{type:'square',f:1600,dur:.012,g:.05});}});
Object.assign(LV,{photo_shutter:.8});

// ---------- v0.9（2026-11-18）：CROSS GATE の起動音・ブローの確認 ----------
// 起動音：セルモーターの「キュキュキュ」→ エンジンがかかる（本物寄りのエンジン音で 900→1400）→ シリーズのフレーズ「ラ・ド・ミ｜レ・ド・シ♭」がベルで鳴り、白い光のように広がる
// （story：起動音がエンジンの始動音に似ている＝YUKI のひみつ。ROAD LOG No.001「波形がぴったり重なる」）。text の「起動音。白い光。」の行で1回
SE.push({id:'gate_boot',name:'CROSS GATE の起動音（エンジンの始動音に似ている。{rec:true} で録った音を小さく流す＋奥の細い旋律）',dur:3.2,fn:(c,o,t,p)=>{
 if(p&&p.rec){const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1400;bp.Q.value=.6;const gg=c.createGain();gg.gain.value=.7;bp.connect(gg).connect(o);o=bp;
  // そらの未公開の曲＝起動音の旋律（シリーズのフレーズ「ラ・ド・ミ｜レ・ド・シ♭」。text 15章 9行目「起動音の奥に、細い旋律」）：
  // ベルのフレーズより先に、細い 12.5% の音で高く小さく（v0.10.1：別の旋律にしていたのを、起動音の旋律と同じにそろえた）
  [[0,69],[.16,72],[.32,76],[.56,74],[.72,72],[.88,70],[1.2,69]].forEach(([d,m])=>tone(c,gg,t+.75+d,{wave:.125,f:mf(m+24),dur:.3,g:.045,hold:.08}));nz(c,gg,t,{ft:'highpass',f:3000,dur:3,g:.015,a:.05,hold:2.6});}
 const pt=p&&p.part; // v0.11（SORA 編）：{part:'start'}＝始動音だけ／{part:'melody'}＝旋律だけ
 if(pt!=='melody'){for(let i=0;i<6;i++){tone(c,o,t+i*.1,{type:'square',f:70+i*4,dur:.08,g:.12,lp:900});nz(c,o,t+i*.1,{f:1200,dur:.05,g:.12,q:2});}
 burst(c,o,t+.6,900,1400,'real',{dur:1.8});}
 if(pt==='start')return;
 if(pt==='melody'){const mg=c.createGain();mg.gain.value=2.4;mg.connect(o);o=mg;} // 旋律だけのときは、始動音のぶん大きく
 [[0,69],[.18,72],[.36,76],[.62,74],[.8,72],[.98,70]].forEach(([d,m])=>{tone(c,o,t+1.0+d,{f:mf(m+12),dur:1.1,g:.07});tone(c,o,t+1.0+d,{f:mf(m+12)*2.76,dur:.3,g:.018});});
 [57,62,65].forEach(m=>[-8,8].forEach(d=>tone(c,o,t+1.3,{type:'sawtooth',f:mf(m),det:d,dur:1.9,g:.025,a:.9,hold:.5,lp:1600})));
 nz(c,o,t+1.3,{ft:'highpass',f:2000,f2:9000,dur:1.8,g:.06,a:1.2});}},
// ブローの確認の小窓（「ブローします。打ちますか？」）：上書きの確認よりはっきり強い注意。低い「ドゥン」＋下がる2音を2回。エラーの音（card_cant）とは別
{id:'blow_warn',name:'ブローの確認の小窓が出た（⚠ブロー）',dur:.6,fn:(c,o,t)=>{tone(c,o,t,{f:90,f2:55,dur:.25,g:.5});
 [0,.2].forEach(d=>{tone(c,o,t+d,{type:'square',f:mf(81),dur:.08,g:.1,hold:.04,lp:3000});tone(c,o,t+d+.09,{type:'square',f:mf(75),dur:.09,g:.1,hold:.04,lp:3000});});}});
Object.assign(LV,{gate_boot:.8,blow_warn:2.2});

// ---------- v0.11（2026-11-18）：SORA 編（β のあと）。試作ではまだ呼ばない（チーフ 19:29「未実装キャラの素材を貯めておく」） ----------
// 正本：revremit-audio-list.md 9章・story 7-8。そらの曲＝起動音の旋律（ラ・ド・ミ｜レ・ド・シ♭）から始まって、そらが明るく続けた曲（案 A・チーフ 15:01）
const SORA_LD=[[[0,69,4],[4,72,4],[8,76,8]],[[0,74,4],[4,72,4],[8,70,4],[12,72,4]],[[0,76,2],[2,79,2],[4,81,4],[8,79,2],[10,76,2],[12,74,4]],[[0,74,2],[2,76,2],[4,79,6],[10,77,2],[12,74,4]],
 [[0,77,4],[4,76,2],[6,74,2],[8,72,8]],[[0,74,2],[2,76,2],[4,77,2],[6,79,2],[8,83,8]],[[0,84,6],[6,83,2],[8,79,8]],[[0,76,4],[4,79,4],[8,84,8]]];
Object.assign(SONGS,{
 // SORA で走るランのふつうの戦闘：テンポの型（手数）に合わせて、はねるベースと16分のハイハット。4小節ごとに主旋律の音色が替わる（棒＝矩形波 → 三節＝ベル → 短棒＝ブラス）
 theme_sora:{bpm:140,dr:'funk',swap:true,ep:true,bells:true,rest:true,pass2:'keyup',ch:['Am','F','C','G','F','G','C','C'],ld:SORA_LD},
 // エンディングで、そらがガレージの BGM を勝手に変えた曲（theme_sora のゆったりした版）
 garage_sora:{bpm:84,dr:'half',soft:true,lead:'soft',ep:true,bells:true,ch:['Am','F','C','G','F','G','C','C'],ld:SORA_LD},
 // そらの話のボス「無音」：前半（PHASE 1）はキック・ベース・主旋律なし、4小節目はほぼ無音。AUDIO.bgmPhase(2)（体力50％の行のあと）で、そらの旋律が入ってボス曲がもどる
 boss_muon:{bpm:150,dr:'boss',enemy:true,muon:true,pass2:'double',ch:['Am','Am','F','E','Am','F','Dm','E'],ld:SORA_LD},
});
Object.assign(BGM,{theme_sora:{s:'theme_sora'},garage_sora:{s:'garage_sora'},boss_muon:{s:'boss_muon'}});
SE.push(
// スイッチロッド（そらの武器）を振った：{form:'rod'|'three'|'short'}（棒・三節・短棒）。振ると音が鳴る
{id:'rod_swing',name:'スイッチロッドを振った（{form:rod|three|short}）',dur:.45,fn:(c,o,t,p)=>{const f=(p&&p.form)||'rod';
 if(f==='rod'){nz(c,o,t,{f:800,f2:3500,dur:.18,g:.3,a:.04,q:1.2});tone(c,o,t+.08,{wave:.25,f:mf(72),dur:.25,g:.14,hold:.05});tone(c,o,t+.08,{f:mf(84),dur:.3,g:.04});}
 else if(f==='three'){nz(c,o,t,{f:1500,f2:5000,dur:.12,g:.22,a:.02,q:1.5});[76,79,84].forEach((m,i)=>tone(c,o,t+.05+i*.05,{f:mf(m),dur:.25,g:.08}));[76,79,84].forEach((m,i)=>tone(c,o,t+.05+i*.05,{f:mf(m)*2.76,dur:.1,g:.02}));}
 else{nz(c,o,t,{f:2000,dur:.09,g:.4,q:.7});tone(c,o,t,{type:'triangle',f:220,f2:160,dur:.08,g:.25});tone(c,o,t+.02,{wave:.25,f:mf(81),dur:.08,g:.1});}}},
// 零号の前、そらが旋律を口ずさむ（声ではなく、やわらかい笛のような音）：起動音の旋律の頭5音
{id:'sora_hum',name:'そらが起動音の旋律を口ずさむ（笛のような音）',dur:2.4,fn:(c,o,t)=>{
 const os=c.createOscillator();os.type='sine';const lfo=c.createOscillator();lfo.frequency.value=5.2;const ld=c.createGain();ld.gain.value=0;lfo.connect(ld).connect(os.frequency);
 const g=c.createGain();g.gain.value=0;os.connect(g).connect(o);const N=[[0,69],[.36,72],[.72,76],[1.2,74],[1.56,72]];
 N.forEach(([d,m],k)=>{const tt=t+d,f=mf(m+12);os.frequency.setTargetAtTime(f,tt,.02);g.gain.setTargetAtTime(.16,tt,.03);g.gain.setTargetAtTime(.09,tt+.25,.06);});
 ld.gain.setValueAtTime(0,t);ld.gain.linearRampToValueAtTime(6,t+.6);g.gain.setTargetAtTime(0,t+2.0,.12);
 os.start(t);lfo.start(t);os.stop(t+2.4);lfo.stop(t+2.4);nz(c,o,t,{ft:'bandpass',f:2500,q:.8,dur:2.1,g:.02,a:.1,hold:1.6});}},
);
Object.assign(LV,{rod_swing:2,sora_hum:2.2});


// ---------- v0.12（2026-11-18）：KAEDE・RIN・LUNA・KURO・MIO 編（β のあと）。試作ではまだ呼ばない（★虎雪 19:12・20:15「止まっている班は素材を貯める」・チーフ 20:15） ----------
// 正本：revremit-audio-list.md 10章・text 19〜23章（各章の X-10）。曲の頭は、どれもシリーズのフレーズ（ラ・ド・ミ｜レ・ド・シ♭）をその子の調にしたもの
Object.assign(CHD,{Em7:[55,59,62],Fmaj:[53,57,60],Cmaj7:[59,64,67],Abmaj7:[55,60,63]});
Object.assign(ROOT,{Em7:40,Fmaj:41,Cmaj7:48,Abmaj7:44});
const RYU=[0,4,5,7,11]; // 琉球の音階（ド・ミ・ファ・ソ・シ）＝みおの故郷の南の島の歌の感じ
Object.assign(SONGS,{
 // KAEDE（Z・パワーで押し切る・豪快な勝負好き）：E マイナーのロック。重いキックと刻むパワーコード、ブラスの主旋律。2周目は1オクターブ上
 theme_kaede:{bpm:152,dr:'rock',lead:'brass',power:true,rest:true,pass2:'up',
  ch:['Em','C','D','B','Em','C','Am','B'],
  ld:[[[0,76,4],[4,79,4],[8,83,8]],[[0,81,6],[6,79,2],[8,77,4],[12,79,4]],[[0,79,2],[2,81,2],[4,83,4],[8,86,4],[12,83,4]],[[0,87,12],[12,83,4]],
      [[0,76,4],[4,79,4],[8,83,4],[12,88,4]],[[0,86,4],[4,84,4],[8,83,8]],[[0,84,4],[4,83,4],[8,81,4],[12,79,4]],[[0,78,8],[8,75,4],[12,71,4]]]},
 // RIN（IS・読んで妨害・やわらかい大人）：G マイナーの夜のジャズ寄り。はじく弦の刻み、リードの音色（クラリネット風）。4小節目の終わりに「止める」一撃
 theme_rin:{bpm:132,dr:'funk',lead:'reed',stab:true,ep:true,rest:true,pass2:'keyup',
  ch:['Gm','Eb','Cm','D','Gm','Eb','Ab','D'],
  ld:[[[0,67,4],[4,70,4],[8,74,8]],[[0,72,6],[6,70,2],[8,68,8]],[[0,70,3],[3,72,1],[4,74,4],[8,79,4],[12,77,4]],[[0,78,8],[12,74,4]],
      [[0,67,4],[4,70,4],[8,74,4],[12,79,4]],[[0,77,3],[3,75,1],[4,74,8],[12,70,4]],[[0,72,4],[4,75,4],[8,79,4],[12,75,4]],[[0,74,12]]]},
 // LUNA（86・未来を読む・穏やかで詩的）：Eb メジャーの夜空。オルゴールのアルペジオとベルの主旋律。次の音が少し先に小さく聞こえる（先読み）
 theme_luna:{bpm:132,dr:'half',lead:'bell',arpHi:true,arpG:.6,bells:true,fore:true,rest:true,pass2:'keyup',
  ch:['Eb','Cm','Ab','Bb','Eb','Cm','Ab','Bb'],
  ld:[[[0,75,4],[4,79,4],[8,82,8]],[[0,80,6],[6,79,2],[8,77,8]],[[0,79,4],[4,82,4],[8,87,8]],[[0,86,12]],
      [[0,84,4],[4,82,4],[8,79,8]],[[0,79,4],[4,80,4],[8,84,8]],[[0,82,4],[4,80,4],[8,79,4],[12,77,4]],[[0,79,16]]]},
 // KURO（モールトン・罠と作戦変更・いたずら好き）：G マイナーのはねるリズム。半音でずれる主旋律、ときどき音が「つまずく」グリッチ、8小節目に「ざーんねん♪」
 theme_kuro:{bpm:146,dr:'bounce',lead:'pulse',glitchy:true,rest:true,pass2:'keyup',
  ch:['Gm','Gm','Eb','D','Gm','Bb','Eb','D'],
  ld:[[[0,67,3],[3,70,1],[4,74,4],[8,73,2],[10,74,6]],[[0,72,4],[4,70,2],[6,69,2],[8,68,8]],[[0,67,2],[2,70,2],[4,74,2],[6,79,2],[8,78,4],[12,79,4]],[[0,74,6],[8,73,2],[10,74,2],[12,66,4]],
      [[0,79,3],[3,78,1],[4,79,4],[8,82,4],[12,79,4]],[[0,77,4],[4,74,4],[8,70,8]],[[0,75,2],[2,74,2],[4,75,2],[6,79,2],[8,82,8]],[[0,81,4],[4,78,4],[8,74,2],[10,73,2],[12,74,4]]]},
 // MIO（N-ONE・先読みと最適化・南の島の出身）：C の琉球の音階。正確な16分のアルペジオ、音から音へなめらかにすべる主旋律（CVT）
 theme_mio:{bpm:128,dr:'four',lead:'pulse',glide:true,ryu:true,bells:true,rest:true,pass2:'keyup',
  ch:['Am','F','C','G','Am','F','G','E'],
  ld:[[[0,69,4],[4,72,4],[8,76,8]],[[0,74,6],[6,72,2],[8,71,8]],[[0,72,4],[4,76,4],[8,77,4],[12,79,4]],[[0,83,8],[8,84,8]],
      [[0,84,4],[4,83,4],[8,79,4],[12,77,4]],[[0,76,4],[4,77,4],[8,79,8]],[[0,77,4],[4,76,4],[8,72,4],[12,71,4]],[[0,76,16]]]},
 // 影線（KAEDE のボス）：theme_kaede をボス曲に。主旋律の16分前を、同じ線の「影」が先に走る（shadow）
 boss_kagesen:{bpm:168,dr:'boss',enemy:true,lead:'brass',power:true,shadow:true,pass2:'double',
  ch:['Em','Em','C','B','Em','C','Am','B'],
  ld:[[[0,76,4],[4,79,4],[8,83,8]],[[0,81,6],[6,79,2],[8,77,8]],[[0,79,4],[4,83,4],[8,88,8]],[[0,87,8],[8,83,8]],
      [[0,76,2],[2,79,2],[4,83,4],[8,76,2],[10,79,2],[12,83,4]],[[0,84,4],[4,83,4],[8,79,8]],[[0,81,4],[4,79,4],[8,77,4],[12,76,4]],[[0,75,8],[8,71,8]]]},
 // 欠番（RIN のボス）：theme_rin をボス曲に。ところどころ音が抜け（holes）、ページをめくる音と番号札の音
 boss_ketsuban:{bpm:136,dr:'boss',enemy:true,lead:'reed',stab:true,holes:true,ketsu:true,pass2:'break',
  ch:['Gm','Gm','Eb','D','Cm','Eb','Ab','D'],
  ld:[[[0,67,2],[2,70,2],[4,74,4],[8,79,4],[12,74,4]],[[0,72,4],[4,70,4],[8,68,8]],[[0,70,2],[2,72,2],[4,74,2],[6,75,2],[8,79,8]],[[0,78,8],[8,74,8]],
      [[0,75,4],[4,74,4],[8,72,4],[12,70,4]],[[0,70,2],[2,72,2],[4,74,4],[8,79,4],[12,77,4]],[[0,75,4],[4,77,4],[8,79,8]],[[0,78,8],[8,74,8]]]},
 // 凍星（LUNA のボス）：theme_luna を C マイナーのボス曲に。4小節ごとに時が止まり、音が凍ったように伸びる（frozen）。後ろでずっと凍った高い音
 boss_itebosi:{bpm:144,dr:'boss',enemy:true,lead:'bell',arpHi:true,arpG:.5,frozen:true,fore:true,
  ch:['Cm','Ab','Eb','G','Cm','Ab','Fm','G'],
  ld:[[[0,72,4],[4,75,4],[8,79,8]],[[0,77,6],[6,75,2],[8,74,8]],[[0,75,4],[4,79,4],[8,84,8]],[[0,83,12]],
      [[0,84,4],[4,82,4],[8,79,8]],[[0,80,4],[4,79,4],[8,77,8]],[[0,77,4],[4,75,4],[8,74,4],[12,72,4]],[[0,71,12]]]},
 // 裏面（KURO のボス）：theme_kuro をボス曲に。主旋律が逆回しのようにふくらんでぷつっと切れる（rev）、逆回しのシンバル。勝ったら win でもとにもどる
 boss_uramen:{bpm:150,dr:'boss',enemy:true,rev:true,glitchy:true,pass2:'double',
  ch:['Gm','Gm','Eb','D','Gm','Bb','Eb','D'],
  ld:[[[0,74,4],[4,70,4],[8,67,8]],[[0,68,6],[6,69,2],[8,72,8]],[[0,79,4],[4,74,4],[8,70,4],[12,67,4]],[[0,66,8],[8,74,8]],
      [[0,79,4],[4,82,4],[8,79,8]],[[0,70,4],[4,74,4],[8,77,8]],[[0,82,4],[4,79,4],[8,75,4],[12,74,4]],[[0,73,4],[4,74,12]]]},
 // 潮騒（MIO のボス）：theme_mio を A マイナーのボス曲に。後ろで波がよせて返し（waves）、強い小節と弱い小節がかわるがわる来る（tide）
 boss_shiosai:{bpm:140,dr:'boss',enemy:true,lead:'pulse',glide:true,ryu:true,waves:true,tide:true,
  ch:['Am','Am','F','E','Am','F','Dm','E'],
  ld:[[[0,69,4],[4,72,4],[8,76,8]],[[0,74,6],[6,72,2],[8,71,8]],[[0,72,4],[4,76,4],[8,77,4],[12,79,4]],[[0,83,8],[8,80,8]],
      [[0,81,4],[4,83,4],[8,84,8]],[[0,83,4],[4,79,4],[8,77,8]],[[0,76,4],[4,77,4],[8,79,4],[12,76,4]],[[0,76,16]]]},
});
Object.assign(BGM,{theme_kaede:{s:'theme_kaede'},theme_rin:{s:'theme_rin'},theme_luna:{s:'theme_luna'},theme_kuro:{s:'theme_kuro'},theme_mio:{s:'theme_mio'},
 boss_kagesen:{s:'boss_kagesen'},boss_ketsuban:{s:'boss_ketsuban'},boss_itebosi:{s:'boss_itebosi'},boss_uramen:{s:'boss_uramen'},boss_shiosai:{s:'boss_shiosai'}});
Object.assign(WHO,{kaede:-2,rin:-7,luna:10,kuro:1,mio:8});
// 波の音（潮騒・ROAD の港）：ゆっくりよせて返す。renderBar（waves）と AUDIO.ambient('wave') の両方で使う
function waveSwell(c,o,t,len,g,r){nz(c,o,t,{ft:'lowpass',f:350,f2:1600+r()*600,dur:len,g,a:len*.55,q:.4});nz(c,o,t+len*.45,{ft:'highpass',f:2500,f2:6000,dur:len*.6,g:g*.35,a:len*.15});}
function extraBar2(c,o,v,sg,i,ch,T,st,b,rt,fr){const at=s=>T+s*st,r=rng(b*131+3),bd=barDur(sg);
 if(sg.power&&!fr)for(let s=0;s<16;s+=2){const big=s===0||s===8;[0,7].forEach(d=>tone(c,o,at(s),{type:'sawtooth',f:mf(rt+12+d),dur:big?st*3:st*.9,g:big?.06:.045,lp:big?1800:900}));}
 if(sg.stab&&!fr){[0,3,6,8,11,14].forEach(s=>tone(c,o,at(s),{type:'triangle',f:mf(ch[(s/3|0)%3]+12),dur:.09,g:.07}));
  if(i%4===3){ch.forEach(x=>tone(c,o,at(12),{type:'sawtooth',f:mf(x+12),dur:.12,g:.06,lp:2400}));nz(c,o,at(12),{ft:'highpass',f:3000,dur:.04,g:.2});}}
 if(sg.ketsu){if(i%2===1)nz(c,o,at(8),{f:1800,f2:5000,dur:.16,g:.08,q:.9});if(r()<.6){const s=4+Math.floor(r()*10);tone(c,o,at(s),{type:'triangle',f:1300,dur:.04,g:.05});tone(c,o,at(s)+.035,{type:'triangle',f:900,dur:.05,g:.04});}}
 if(sg.frozen){if(fr){ch.forEach((x,k)=>tone(c,o,T+k*.05,{f:mf(x+24),dur:bd*1.4,g:.04,a:.02,hold:bd*.6}));nz(c,o,T,{ft:'highpass',f:6000,dur:bd,g:.03,a:bd*.4});}
  else tone(c,o,T,{f:mf(ch[2]+36),dur:bd,g:.012,a:bd*.3,hold:bd*.5});}
 if(sg.rev&&i%2===1)nz(c,o,at(4),{ft:'highpass',f:3000,f2:9000,dur:st*8,g:.12,a:st*7.8}); // 逆回しのシンバル（ふくらんで切れる）
 if(sg.glitchy){if(r()<.45){const s=Math.floor(r()*12),f=mf(ch[0]+24+Math.floor(r()*3)*3);for(let k=0;k<3;k++)tone(c,o,at(s)+k*st/2,{wave:.125,f,dur:st/2.3,g:.05});}
  if(i%8===7)tone(c,o,at(12),{wave:.25,f:mf(79),f2:mf(67),dur:st*4,g:.08,lin:true}); // 「ざーんねん♪」
  if(r()<.3)tone(c,o,at(Math.floor(r()*16)),{type:'square',f:300+r()*2500,dur:.02,g:.035});}
 if(sg.ryu&&!fr)for(let s=0;s<16;s++){const k=[0,1,2,3,4,3,2,1][s%8],oc=s>=8&&i%2?12:0;tone(c,o,at(s),{wave:.125,f:mf(60+RYU[k]+24+oc),dur:st*.8,g:.03});}
 if(sg.waves&&i%2===0)waveSwell(c,o,T,bd*2,.07,r);
 if(sg.horn||sg.cameo)extraBar30(c,o,sg,i,T,b);
 if(sg.tide&&i%2===1)for(let s=2;s<16;s+=4)tone(c,o,at(s),{f:110,f2:40,dur:.18,g:.45}); // 強い波の小節（キックがふえる）
}
SE.push(
// KAEDE：ツインターボ・ブレイカーを振った（タービンの「キューン」が上がって、重い風切り、ブローオフの「プシュッ」）
{id:'turbo_swing',name:'ツインターボ・ブレイカーを振った（KAEDE）',dur:.7,fn:(c,o,t)=>{[0,7].forEach(d=>tone(c,o,t,{f:1800+d*20,f2:6500+d*40,dur:.32,g:.06,a:.2}));
 nz(c,o,t+.18,{f:400,f2:1800,dur:.28,g:.45,a:.06,q:.8});tone(c,o,t+.24,{f:90,f2:45,dur:.2,g:.35});nz(c,o,t+.38,{ft:'highpass',f:3500,f2:7000,dur:.28,g:.18,a:.01});}},
// RIN：スピンドルボウ（弓）。引く＝糸がきしむ音が上がる、放つ＝弦の「ビン」と細い風切り
{id:'bow_draw',name:'弓を引いた（RIN）',dur:.55,fn:(c,o,t)=>{tone(c,o,t,{type:'sawtooth',f:80,f2:150,dur:.5,g:.06,a:.35,lp:700});nz(c,o,t,{f:900,f2:2400,dur:.5,g:.07,a:.4,q:3});
 for(let k=0;k<5;k++)nz(c,o,t+.06+k*.08,{f:1500+k*200,dur:.02,g:.06,q:4});}},
{id:'bow_shot',name:'弓を放った（RIN）',dur:.5,fn:(c,o,t)=>{tone(c,o,t,{type:'triangle',f:196,dur:.35,g:.3});tone(c,o,t,{f:392,dur:.2,g:.08});nz(c,o,t,{ft:'highpass',f:3000,dur:.03,g:.25});
 nz(c,o,t+.02,{f:2500,f2:6000,dur:.3,g:.18,a:.02,q:2});tone(c,o,t+.05,{f:mf(91),dur:.2,g:.03});}},
// 欠番：ページをめくる音／番号札の音（{miss:true} で抜けた番号＝こもった「コッ」）
{id:'page_flip',name:'ページをめくる（欠番）',dur:.35,fn:(c,o,t)=>{nz(c,o,t,{f:1500,f2:4500,dur:.13,g:.3,a:.04,q:.8});nz(c,o,t+.11,{f:3500,f2:1800,dur:.12,g:.22,a:.01,q:.8});nz(c,o,t+.2,{ft:'lowpass',f:700,dur:.06,g:.15});}},
{id:'num_tag',name:'番号札の音（欠番。{miss:true}＝抜けた番号・{step:0〜}＝順に並ぶ札（半音2つずつ上がる））',dur:.25,fn:(c,o,t,p)=>{if(p&&p.miss){tone(c,o,t,{type:'triangle',f:300,dur:.08,g:.25,lp:600});nz(c,o,t,{ft:'lowpass',f:500,dur:.05,g:.15});return;}
 const k=Math.pow(2,((p&&p.step)||0)*2/12);tone(c,o,t,{type:'triangle',f:1400*k,dur:.05,g:.18});tone(c,o,t+.06,{type:'triangle',f:950*k,dur:.08,g:.15});nz(c,o,t,{ft:'highpass',f:4000,dur:.015,g:.15});}},
// LUNA：ホライゾン・ペンデュラム（振り子）。ゆっくり左右に揺れる鈴「チーン…コーン」。流れ星（凍星に勝った）
{id:'pendulum',name:'振り子が揺れた（LUNA）',dur:1.7,fn:(c,o,t)=>{[[0,-.7,88],[.7,.7,83]].forEach(([d,pn,m])=>{let n=o;if(c.createStereoPanner){n=c.createStereoPanner();n.pan.value=pn;n.connect(o);}
 nz(c,n,t+Math.max(0,d-.2),{f:1200,f2:600,dur:.3,g:.04,a:.2,q:.6});tone(c,n,t+d,{f:mf(m),dur:.9,g:.12});tone(c,n,t+d,{f:mf(m)*2.76,dur:.35,g:.03});tone(c,n,t+d,{f:mf(m-24),dur:.5,g:.04});});}},
{id:'shooting_star',name:'流れ星（凍星に勝った・止まっていた星が動きだす）',dur:2,fn:(c,o,t)=>{for(let k=0;k<14;k++){const m=100-k*1.6;tone(c,o,t+k*.07,{f:mf(m),dur:.4,g:.06-k*.003});tone(c,o,t+k*.07,{f:mf(m)*2.76,dur:.15,g:.012});}
 nz(c,o,t,{ft:'highpass',f:7000,f2:2500,dur:1.2,g:.08,a:.1});[75,79,82,87].forEach((m,k)=>tone(c,o,t+1.0+k*.07,{f:mf(m+12),dur:.9,g:.05}));}},
// KURO：赤いグリッチ（join_kuro 1行目）。心拍（{hp:0〜1}。耐久が減るほど速く・強く。ゲームでは AUDIO.heart() で回す）
{id:'kuro_glitch',name:'赤いグリッチ（KURO）',dur:.8,fn:(c,o,t)=>{const r=rng(66);for(let k=0;k<9;k++){const d=r()*.55;tone(c,o,t+d,{type:'square',f:120+r()*3000,dur:.025+r()*.04,g:.07});if(r()<.5)nz(c,o,t+d,{f:500+r()*5000,dur:.03,g:.15,q:2});}
 tone(c,o,t,{type:'sawtooth',f:mf(55),f2:mf(43),dur:.5,g:.08,lp:900});[0,.05,.1].forEach(d=>tone(c,o,t+.6+d,{wave:.125,f:mf(91),dur:.03,g:.05}));}},
{id:'heartbeat',name:'心拍（KURO。{hp:0〜1}）',dur:.5,fn:(c,o,t,p)=>{const h=(p&&p.hp!=null)?p.hp:1,g=.5+(1-h)*.25;
 tone(c,o,t,{f:70,f2:45,dur:.16,g});tone(c,o,t+.14,{f:62,f2:42,dur:.18,g:g*.7});if(h<.3)nz(c,o,t,{ft:'lowpass',f:300,dur:.1,g:.12});}},
// 裏面に勝った：逆さのコースが「くるり」と裏返って、色がもどる（逆回しのふくらみ → 決めの音）
{id:'flip_back',name:'裏返ってもとにもどる（裏面に勝った）',dur:1.2,fn:(c,o,t)=>{nz(c,o,t,{ft:'highpass',f:2500,f2:9000,dur:.6,g:.2,a:.58});tone(c,o,t,{wave:.25,f:mf(67),f2:mf(79),dur:.6,g:.08,a:.5});
 tone(c,o,t+.6,{wave:.25,f:mf(79),dur:.08,g:.14});tone(c,o,t+.68,{wave:.25,f:mf(86),dur:.4,g:.12,hold:.1});nz(c,o,t+.6,{ft:'highpass',f:4000,dur:.05,g:.3});}},
// MIO：ベルトウィップ（ムチ）。ベルトが伸びる「ミョーン」→ はじける「パシッ」。みおの電子工作の音（エンディング 20行目。南の島の歌みたいな、やさしい音・短く）
{id:'belt_whip',name:'ベルトウィップを振った（MIO）',dur:.5,fn:(c,o,t)=>{tone(c,o,t,{type:'sawtooth',f:180,f2:620,dur:.24,g:.08,a:.05,lp:1400});tone(c,o,t,{f:360,f2:1240,dur:.24,g:.04,a:.05});
 nz(c,o,t+.24,{ft:'highpass',f:2500,dur:.05,g:.55});tone(c,o,t+.24,{type:'square',f:1800,dur:.02,g:.08});nz(c,o,t+.27,{f:3000,f2:1200,dur:.15,g:.1,q:.8});}},
{id:'mio_kit',name:'みおの電子工作の音（南の島の歌みたいな、やさしい音）',dur:4.2,fn:(c,o,t)=>{
 const N=[[0,72,2],[2,76,2],[4,77,2],[6,79,4],[10,83,2],[12,84,6],[18,83,2],[20,79,2],[22,77,2],[24,76,4],[28,72,8]],sp=.115;
 N.forEach(([s,m,l])=>{tone(c,o,t+s*sp,{type:'triangle',f:mf(m),dur:l*sp*.95,g:.16,hold:l*sp*.4});tone(c,o,t+s*sp,{wave:.5,f:mf(m+12),dur:.08,g:.03});});
 [[0,48],[8,53],[16,55],[24,48]].forEach(([s,m])=>tone(c,o,t+s*sp,{type:'triangle',f:mf(m),dur:sp*8,g:.08,hold:sp*4}));tone(c,o,t,{type:'square',f:2000,dur:.015,g:.04});}},
);
Object.assign(LV,{turbo_swing:.8,bow_draw:3.3,bow_shot:1.8,page_flip:1.9,num_tag:2.2,pendulum:2.5,shooting_star:2.4,kuro_glitch:2.5,heartbeat:.7,flip_back:.8,belt_whip:.5,mio_kit:.9});


// ---------- v0.13（2026-11-18）：design 11章の新しい仕組みの画面の音（カード改造・スキルツリー・ピットサイン・デッキ構築）。試作には画面ができたときに ----------
// 正本：revremit-audio-list.md 11章。今の UI の SE を使い回し、足すのは5本だけ（card_toss・card_mod・mod_switch・tree_cap・tree_reset）
SE.push(
// カードを捨てる・デッキから外す（ピットサインで捨てる／デッキ構築で外す）：下へ払う紙の「サッ」＋小さな「トン」
{id:'card_toss',name:'カードを捨てる・デッキから外す',dur:.25,fn:(c,o,t)=>{nz(c,o,t,{f:3200,f2:1100,dur:.11,g:.35,a:.01,q:1.1});tone(c,o,t+.07,{type:'triangle',f:330,f2:160,dur:.07,g:.18});}},
// カード改造（ログ・ずっと残る）：{lv:1}＝1段目（工具の「カチカチ」→ 上がる3音）／{lv:2,br:'A'|'B'}＝2段目の分かれ道（A は明るく上へ、B は深く別の色へ）
{id:'card_mod',name:'カードを改造した（{lv:1}／{lv:2,br:"A"|"B"}）',dur:1.1,fn:(c,o,t,p)=>{const lv=(p&&p.lv)||1,br=(p&&p.br)||'A';
 for(let k=0;k<3;k++){nz(c,o,t+k*.06,{ft:'highpass',f:3500,dur:.02,g:.3});tone(c,o,t+k*.06,{type:'square',f:1400+k*200,dur:.015,g:.05});}
 if(lv<2){[76,81,88].forEach((m,i)=>tone(c,o,t+.22+i*.07,{wave:.25,f:mf(m),dur:.14,g:.13}));tone(c,o,t+.43,{f:mf(100),dur:.45,g:.05});return;}
 const N=br==='B'?[74,77,81,86]:[76,80,83,88];N.forEach((m,i)=>tone(c,o,t+.22+i*.07,{wave:br==='B'?.5:.25,f:mf(m),dur:.15,g:br==='B'?.1:.12}));
 N.slice(1).forEach(m=>[-8,8].forEach(d=>tone(c,o,t+.5,{type:'sawtooth',f:mf(m-12),det:d,dur:.6,g:.035,a:.02,hold:.2,lp:br==='B'?1400:2600})));
 tone(c,o,t+.5,{f:mf(N[3]+12),dur:.5,g:.05});tone(c,o,t+.5,{f:mf(N[3]+12)*2.76,dur:.2,g:.012});}},
// 分かれ道を A ↔ B に変えた（ログ 20）：「カチャッ」＋2音が入れかわる
{id:'mod_switch',name:'改造の分かれ道を変えた（{to:"A"|"B"}）',dur:.4,fn:(c,o,t,p)=>{const b=(p&&p.to)==='B';click(c,o,t,.4);tone(c,o,t,{type:'triangle',f:900,f2:1300,dur:.05,g:.1});
 const a=b?[83,79]:[79,83];tone(c,o,t+.08,{wave:b?.5:.25,f:mf(a[0]),dur:.09,g:b?.09:.13});tone(c,o,t+.17,{wave:b?.5:.25,f:mf(a[1]),dur:.14,g:b?.09:.13});}},
// スキルツリーの4段目（型の決め）を取った：ドン＋上がる4音＋和音（1〜3段目は tune_up {lv:段} を使い回す）
{id:'tree_cap',name:'スキルツリーの4段目（型の決め）を取った',dur:1.3,fn:(c,o,t)=>{tone(c,o,t,{f:120,f2:45,dur:.3,g:.7});nz(c,o,t,{f:1800,dur:.2,g:.3,q:.7});
 [69,73,76,81].forEach((m,i)=>tone(c,o,t+.05+i*.07,{wave:.25,f:mf(m+12),dur:.14,g:.13}));
 [69,73,76].forEach(m=>[-8,8].forEach(d=>tone(c,o,t+.33,{type:'sawtooth',f:mf(m),det:d,dur:.9,g:.04,a:.02,hold:.35,lp:2600})));
 tone(c,o,t+.33,{wave:.25,f:mf(93),dur:.8,g:.1,hold:.25});tone(c,o,t+.45,{f:mf(100),dur:.6,g:.04});}},
// スキルツリーを振り直した（ポイントが全部もどる）：上から下りる「シュッ」＋下がる4音
{id:'tree_reset',name:'スキルツリーを振り直した',dur:.6,fn:(c,o,t)=>{nz(c,o,t,{f:5000,f2:900,dur:.3,g:.18,q:.8});[88,84,81,76].forEach((m,i)=>tone(c,o,t+.04+i*.06,{wave:.25,f:mf(m),dur:.1,g:.12}));tone(c,o,t+.3,{f:mf(64),dur:.25,g:.12});}},
);
Object.assign(LV,{card_toss:2,card_mod:1.3,mod_switch:2.5,tree_cap:1.8,tree_reset:2.6});


// ---------- v0.14（2026-11-19）：SORA 編を text 18章と照らして足した分（β のあと・試作ではまだ呼ばない） ----------
// エリアの入り口（18-4）：街＝信号の音（交差点の電子音に似せた「ピッ・ポー」。実在の音楽つきの信号の旋律は使わない）、峠＝タイヤの「キュッ」
SE.push(
{id:'amb_signal',name:'信号の音（SORA の街の入り口。電子音の「ピッ・ポー」をくり返す）',dur:2.6,fn:(c,o,t)=>{for(let k=0;k<4;k++){const d=k*.62;tone(c,o,t+d,{type:'square',f:2350,dur:.09,g:.05,hold:.05,lp:4000});tone(c,o,t+d+.2,{type:'square',f:1760,dur:.22,g:.045,hold:.14,lp:4000});}
 nz(c,o,t,{ft:'lowpass',f:500,dur:2.5,g:.02,a:.3,hold:1.8});}},
{id:'amb_tire',name:'タイヤが鳴る「キュッ」（SORA の峠の入り口）',dur:1.4,fn:(c,o,t)=>{[[0,1],[.55,.7]].forEach(([d,g])=>{tone(c,o,t+d,{type:'sawtooth',f:1250,f2:980,dur:.38,g:.05*g,a:.03,lp:3200});nz(c,o,t+d,{f:2600,f2:1900,dur:.4,g:.18*g,a:.03,q:6});nz(c,o,t+d,{ft:'lowpass',f:700,dur:.3,g:.08*g});});}},
);
Object.assign(LV,{amb_signal:2.7,amb_tire:3.7});

// ---------- v0.15（2026-11-19）：KAEDE〜MIO 編を text 19〜23章と照らして足した分（β のあと・試作ではまだ呼ばない） ----------
// 正本：revremit-audio-list.md 10-5。足すのは4本だけ。ほかは今の SE・quiet・bgmDuck・ambient の使い回し
SE.push(
// 遠い汽笛（RIN のエンディング 25行目「港の朝の汽笛」。港の倉庫街の入り口＝rin_area1・mio_area1 でも小さく）：低い2つの音の「ボーー」、遠くでこだま
{id:'amb_horn',name:'遠い汽笛（港の朝・港の倉庫街の入り口）',dur:3.6,fn:(c,o,t)=>{[[0,1],[1.25,.35]].forEach(([d,g])=>{[[mf(40),.09],[mf(47),.06]].forEach(([f,gg])=>{tone(c,o,t+d,{type:'sawtooth',f,dur:1.9,g:gg*g,a:.25,hold:1,lp:700});tone(c,o,t+d,{type:'sawtooth',f,det:9,dur:1.9,g:gg*.5*g,a:.25,hold:1,lp:500});});
 nz(c,o,t+d,{ft:'lowpass',f:400,dur:1.6,g:.04*g,a:.3,hold:.8});});nz(c,o,t,{f:900,dur:3.4,g:.012,a:.8,hold:2,q:.4});}},
// 星が止まっている（LUNA のサーキットの入り口・凍星の前の1行目）：ガラスのような高い音が鳴ったまま凍って伸びる。ゆらぎなし
{id:'star_freeze',name:'星が止まっている（LUNA。凍った高い音が伸びる）',dur:2.8,fn:(c,o,t)=>{[88,95,100,104].forEach((m,i)=>{tone(c,o,t+i*.05,{f:mf(m),dur:.12,g:.06});tone(c,o,t+.2+i*.05,{type:'triangle',f:mf(m),dur:2.4,g:.035,a:.15,hold:1.6});});
 nz(c,o,t+.2,{ft:'highpass',f:8000,dur:2.3,g:.03,a:.3,hold:1.5});tone(c,o,t+.2,{f:mf(64),dur:2.4,g:.04,a:.4,hold:1.4});}},
// 逆さに映る（KURO のサーキットの入り口・裏面の前の1行目）：逆回しのようにふくらむ音（flip_back の前半の逆向き）→ ぷつっと切れる
{id:'rev_swell',name:'逆回しのふくらみ（KURO。コースが逆さに映る）',dur:1.4,fn:(c,o,t)=>{nz(c,o,t,{ft:'highpass',f:9000,f2:2500,dur:1.1,g:.22,a:1.05});tone(c,o,t,{wave:.25,f:mf(79),f2:mf(62),dur:1.1,g:.09,a:1.05});
 tone(c,o,t,{type:'sawtooth',f:mf(43),f2:mf(55),dur:1.1,g:.06,a:1.05,lp:800});tone(c,o,t+1.1,{type:'square',f:mf(50),dur:.03,g:.08});}},
// カップを置く（MIO のエンディング 6行目「カフェオレを二つ、机に置いた」）：陶器の「コト、コト」
{id:'cup_set',name:'カップを二つ机に置く（MIO のエンディング）',dur:.7,fn:(c,o,t)=>{[[0,1],[.32,.8]].forEach(([d,g])=>{tone(c,o,t+d,{type:'triangle',f:2600,dur:.07,g:.07*g});tone(c,o,t+d,{f:3900,dur:.05,g:.03*g});nz(c,o,t+d,{ft:'lowpass',f:900,dur:.05,g:.2*g});tone(c,o,t+d,{f:180,f2:120,dur:.06,g:.12*g});});}},
);
Object.assign(LV,{amb_horn:1.1,star_freeze:1,rev_swell:.65,cup_set:1.5});

// ---------- v0.16（2026-11-19）：★虎雪 10:14「BGM のメロディを増やす」。β の範囲を新しいメロディに。正本：revremit-audio-list.md 12章 ----------
// 場面・キャラ・ボスごとに覚えられるちがうメロディ。使い回しは「わざとの変奏」だけ（その子のボス＝その子のテーマ、ガレージ・リザルト＝YUKI のテーマ、零号の後半＝シリーズのフレーズ）
Object.assign(CHD,{'F#m':[54,57,61],'C#':[56,61,65],'C#m':[56,61,64],Gb:[54,58,61],'F#':[54,58,61]});
Object.assign(ROOT,{'F#m':42,'C#':49,'C#m':49,Gb:42,'F#':42});
// 新しいリズム：shuffle（はねる・ブラシのスネア）／break（ブレイクビーツ）
function drum3(c,o,sg,s,t,st){const sw=s%4===2?st*.33:0;
 if(sg.dr==='shuffle'){if(s===0||s===10)tone(c,o,t,{f:105,f2:45,dur:.22,g:.55});if(s===4||s===12)nz(c,o,t,{ft:'bandpass',f:2600,dur:.16,g:.18,a:.01,q:.5});if(s%2===0)nz(c,o,t+sw,{ft:'highpass',f:8000,dur:.04,g:s%4===0?.07:.05});}
 if(sg.dr==='break'){if(s===0||s===7||s===10)tone(c,o,t,{f:125,f2:42,dur:.22,g:.85});if(s===4||s===12){nz(c,o,t,{f:1900,dur:.17,g:.45,q:.7});tone(c,o,t,{type:'triangle',f:200,f2:150,dur:.08,g:.2});}
  if(s===14||s===9)nz(c,o,t,{f:1900,dur:.06,g:.12,q:.7});if(s%2===0)nz(c,o,t,{ft:'highpass',f:9000,dur:s===6?.18:.03,g:s===6?.08:.07});}
}
const V16={"theme_yuki":{"bpm":140,"dr":"break","lead":"saw","rest":true,"pass2":"keyup","ch":["F#m","D","A","E","F#m","D","Bm","C#","D","E","C#m","F#m","F#m","D","Bm","C#"],"ld":[[[0,78,3],[3,81,3],[6,85,2],[8,83,4],[12,81,2],[14,80,2]],[[0,81,6],[6,78,2],[12,76,2],[14,78,2]],[[0,74,3],[3,78,3],[6,81,2],[8,80,4],[12,78,2],[14,76,2]],[[0,76,8],[12,73,2],[14,76,2]],[[0,78,3],[3,81,3],[6,85,2],[8,83,4],[12,81,2],[14,80,2]],[[0,81,6],[6,83,2],[10,85,2],[12,86,4]],[[0,83,3],[3,81,3],[6,78,2],[8,76,4],[12,74,2],[14,76,2]],[[0,78,12]],[[0,86,4],[4,85,4],[8,83,4],[12,81,4]],[[0,83,6],[6,85,2],[8,83,4],[12,80,4]],[[0,81,4],[4,83,2],[6,85,2],[10,88,6]],[[0,86,2],[2,85,2],[4,83,2],[6,81,2],[8,80,8]],[[0,78,3],[3,81,3],[6,85,2],[8,83,4],[12,81,2],[14,80,2]],[[0,81,6],[6,78,2],[12,76,2],[14,78,2]],[[0,83,3],[3,81,3],[6,78,2],[8,76,4],[12,74,2],[14,76,2]],[[0,78,8],[12,73,2],[14,77,2]]]},"garage":{"bpm":84,"dr":"half","soft":true,"lead":"soft","ep":true,"bells":true,"ch":["F#m","D","A","E","F#m","D","Bm","C#","D","E","C#m","F#m","F#m","D","Bm","C#"],"ld":[[[0,78,3],[3,81,3],[6,85,2],[8,83,4],[12,81,2],[14,80,2]],[[0,81,6],[6,78,2],[12,76,2],[14,78,2]],[[0,74,3],[3,78,3],[6,81,2],[8,80,4],[12,78,2],[14,76,2]],[[0,76,8],[12,73,2],[14,76,2]],[[0,78,3],[3,81,3],[6,85,2],[8,83,4],[12,81,2],[14,80,2]],[[0,81,6],[6,83,2],[10,85,2],[12,86,4]],[[0,83,3],[3,81,3],[6,78,2],[8,76,4],[12,74,2],[14,76,2]],[[0,78,12]],[[0,86,4],[4,85,4],[8,83,4],[12,81,4]],[[0,83,6],[6,85,2],[8,83,4],[12,80,4]],[[0,81,4],[4,83,2],[6,85,2],[10,88,6]],[[0,86,2],[2,85,2],[4,83,2],[6,81,2],[8,80,8]],[[0,78,3],[3,81,3],[6,85,2],[8,83,4],[12,81,2],[14,80,2]],[[0,81,6],[6,78,2],[12,76,2],[14,78,2]],[[0,83,3],[3,81,3],[6,78,2],[8,76,4],[12,74,2],[14,76,2]],[[0,78,8],[12,73,2],[14,77,2]]]},"result":{"bpm":88,"dr":"half","soft":true,"lead":"bell","bells":true,"ch":["D","A","Bm","E","D","A","Bm","A"],"ld":[[[0,78,3],[3,81,3],[6,85,2],[8,83,4],[12,81,2],[14,80,2]],[[0,81,6],[6,78,2],[12,76,2],[14,78,2]],[[0,74,3],[3,78,3],[6,81,2],[8,80,4],[12,78,2],[14,76,2]],[[0,76,8],[12,73,2],[14,76,2]],[[0,78,3],[3,81,3],[6,85,2],[8,83,4],[12,81,2],[14,80,2]],[[0,81,6],[6,83,2],[10,85,2],[12,86,4]],[[0,83,3],[3,81,3],[6,78,2],[8,76,4],[12,74,2],[14,76,2]],[[0,81,12]]]},"theme_hina":{"bpm":176,"dr":"drive","lead":"pulse","arpHi":true,"arpG":0.5,"ldG":0.8,"rest":true,"pass2":"keyup","ch":["D","G","D","A","D","G","D","D","Bm","G","G","A","D","G","A","D"],"ld":[[[0,81,2],[2,81,2],[4,86,2],[6,81,2],[8,83,2],[10,81,2],[12,78,4]],[[0,79,2],[2,79,2],[4,83,2],[6,79,2],[8,81,4]],[[0,78,2],[2,78,2],[4,81,2],[6,78,2],[8,76,2],[10,78,2],[12,74,4]],[[0,76,2],[2,78,2],[4,79,2],[6,81,2],[8,83,2],[10,85,2],[12,86,4]],[[0,81,2],[2,81,2],[4,86,2],[6,81,2],[8,83,2],[10,81,2],[12,78,4]],[[0,79,2],[2,79,2],[4,83,2],[6,79,2],[8,81,4]],[[0,78,2],[2,78,2],[4,81,2],[6,78,2],[8,76,2],[10,78,2],[12,74,4]],[[0,76,4],[4,85,4],[8,86,8]],[[0,83,4],[4,81,2],[6,83,2],[8,86,4],[12,83,4]],[[0,81,4],[4,79,2],[6,81,2],[8,83,8]],[[0,79,4],[4,78,2],[6,79,2],[8,81,4],[12,86,4]],[[0,85,2],[2,83,2],[4,81,2],[6,79,2],[8,76,8]],[[0,81,2],[2,81,2],[4,86,2],[6,81,2],[8,83,2],[10,81,2],[12,78,4]],[[0,79,2],[2,79,2],[4,83,2],[6,79,2],[8,81,4]],[[0,76,2],[2,78,2],[4,79,2],[6,81,2],[8,83,2],[10,85,2],[12,86,4]],[[0,76,4],[4,85,4],[8,86,8]]]},"boss_kuuten":{"bpm":180,"dr":"boss","enemy":true,"spin":true,"lead":"pulse","pass2":"double","ch":["Dm","Gm","Dm","A","Dm","Gm","Dm","Dm","Bb","Gm","Gm","A","Dm","Gm","A","Dm"],"ld":[[[0,81,2],[2,81,2],[4,86,2],[6,81,2],[8,82,2],[10,81,2],[12,77,4]],[[0,79,2],[2,79,2],[4,82,2],[6,79,2],[8,81,4]],[[0,77,2],[2,77,2],[4,81,2],[6,77,2],[8,76,2],[10,77,2],[12,74,4]],[[0,76,2],[2,77,2],[4,79,2],[6,81,2],[8,82,2],[10,84,2],[12,86,4]],[[0,81,2],[2,81,2],[4,86,2],[6,81,2],[8,82,2],[10,81,2],[12,77,4]],[[0,79,2],[2,79,2],[4,82,2],[6,79,2],[8,81,4]],[[0,77,2],[2,77,2],[4,81,2],[6,77,2],[8,76,2],[10,77,2],[12,74,4]],[[0,76,4],[4,84,4],[8,86,8]],[[0,82,4],[4,81,2],[6,82,2],[8,86,4],[12,82,4]],[[0,81,4],[4,79,2],[6,81,2],[8,82,8]],[[0,79,4],[4,77,2],[6,79,2],[8,81,4],[12,86,4]],[[0,84,2],[2,82,2],[4,81,2],[6,79,2],[8,76,8]],[[0,81,2],[2,81,2],[4,86,2],[6,81,2],[8,82,2],[10,81,2],[12,77,4]],[[0,79,2],[2,79,2],[4,82,2],[6,79,2],[8,81,4]],[[0,76,2],[2,77,2],[4,79,2],[6,81,2],[8,82,2],[10,84,2],[12,86,4]],[[0,76,4],[4,84,4],[8,86,8]]]},"theme_momo":{"bpm":120,"dr":"funk","lead":"organ","ep":true,"bells":true,"rest":true,"pass2":"keyup","ch":["F","Bb","Dm","C","F","Bb","C","F","Dm","Bb","C","A","F","Bb","C","F"],"ld":[[[0,84,6],[6,81,2],[8,77,4],[12,79,2],[14,81,2]],[[0,82,4],[4,81,2],[6,79,2],[10,77,2],[12,79,4]],[[0,81,6],[6,77,2],[8,74,4],[12,76,2],[14,77,2]],[[0,79,12]],[[0,84,6],[6,81,2],[8,77,4],[12,79,2],[14,81,2]],[[0,82,4],[4,86,2],[6,84,2],[10,82,2],[12,81,4]],[[0,79,4],[4,81,2],[6,82,2],[8,81,4],[12,79,2],[14,76,2]],[[0,77,12]],[[0,81,2],[2,82,2],[4,81,2],[6,77,2],[8,86,8]],[[0,84,2],[2,82,2],[4,81,2],[6,79,2],[8,82,8]],[[0,81,2],[2,79,2],[4,77,2],[6,76,2],[8,79,4],[12,84,4]],[[0,81,4],[4,85,4],[8,88,8]],[[0,84,6],[6,81,2],[8,77,4],[12,79,2],[14,81,2]],[[0,82,4],[4,81,2],[6,79,2],[10,77,2],[12,79,4]],[[0,79,4],[4,81,2],[6,82,2],[8,81,4],[12,79,2],[14,76,2]],[[0,77,12]]]},"boss_sanka":{"bpm":116,"dr":"boss","enemy":true,"ep":true,"bells":true,"lead":"organ","pass2":"break","ch":["Fm","Bbm","Db","C","Fm","Bbm","C","Fm","Db","Bbm","C","Db","Fm","Bbm","C","Fm"],"ld":[[[0,84,6],[6,80,2],[8,77,4],[12,79,2],[14,80,2]],[[0,82,4],[4,80,2],[6,79,2],[10,77,2],[12,79,4]],[[0,80,6],[6,77,2],[8,73,4],[12,75,2],[14,77,2]],[[0,79,12]],[[0,84,6],[6,80,2],[8,77,4],[12,79,2],[14,80,2]],[[0,82,4],[4,85,2],[6,84,2],[10,82,2],[12,80,4]],[[0,79,4],[4,80,2],[6,82,2],[8,80,4],[12,79,2],[14,75,2]],[[0,77,12]],[[0,80,2],[2,82,2],[4,80,2],[6,77,2],[8,85,8]],[[0,84,2],[2,82,2],[4,80,2],[6,79,2],[8,82,8]],[[0,80,2],[2,79,2],[4,77,2],[6,75,2],[8,79,4],[12,84,4]],[[0,80,4],[4,85,4],[8,87,8]],[[0,84,6],[6,80,2],[8,77,4],[12,79,2],[14,80,2]],[[0,82,4],[4,80,2],[6,79,2],[10,77,2],[12,79,4]],[[0,79,4],[4,80,2],[6,82,2],[8,80,4],[12,79,2],[14,75,2]],[[0,77,12]]]},"theme_nana":{"bpm":160,"dr":"drive","lead":"brass","arpHi":true,"arpG":0.7,"rest":true,"ch":["Cm","Bb","Ab","G","Cm","Bb","Ab","Cm","Eb","Bb","Ab","G","Cm","Bb","Ab","Cm"],"ld":[[[0,84,3],[3,86,1],[4,87,4],[8,79,4],[12,84,4]],[[0,82,3],[3,84,1],[4,86,4],[8,77,4],[12,82,4]],[[0,80,2],[2,79,2],[4,77,2],[6,75,2],[8,77,2],[10,79,2],[12,80,2],[14,83,2]],[[0,84,8],[8,79,8]],[[0,84,3],[3,86,1],[4,87,4],[8,91,4],[12,89,2],[14,87,2]],[[0,86,3],[3,87,1],[4,89,4],[8,82,4],[12,86,4]],[[0,87,2],[2,86,2],[4,84,2],[6,82,2],[8,80,2],[10,79,2],[12,77,2],[14,74,2]],[[0,72,8],[12,79,4]],[[0,79,4],[4,82,4],[8,87,8]],[[0,86,2],[2,84,2],[4,82,2],[6,84,2],[8,86,8]],[[0,87,2],[2,89,2],[4,91,4],[8,89,2],[10,87,2],[12,86,4]],[[0,84,2],[2,83,2],[4,84,2],[6,86,2],[8,79,8]],[[0,84,3],[3,86,1],[4,87,4],[8,79,4],[12,84,4]],[[0,82,3],[3,84,1],[4,86,4],[8,77,4],[12,82,4]],[[0,87,2],[2,86,2],[4,84,2],[6,82,2],[8,80,2],[10,79,2],[12,77,2],[14,74,2]],[[0,72,8],[12,79,4]]]},"boss_miketsu":{"bpm":164,"dr":"boss","enemy":true,"lead":"brass","arpHi":true,"clock":true,"freeze":true,"ch":["Fm","Eb","Db","C","Fm","Eb","Db","Fm","Ab","Eb","Db","C","Fm","Eb","Db","Fm"],"ld":[[[0,77,3],[3,79,1],[4,80,4],[8,72,4],[12,77,4]],[[0,75,3],[3,77,1],[4,79,4],[8,70,4],[12,75,4]],[[0,73,2],[2,72,2],[4,70,2],[6,68,2],[8,70,2],[10,72,2],[12,73,2],[14,76,2]],[[0,77,8],[8,72,8]],[[0,77,3],[3,79,1],[4,80,4],[8,84,4],[12,82,2],[14,80,2]],[[0,79,3],[3,80,1],[4,82,4],[8,75,4],[12,79,4]],[[0,80,2],[2,79,2],[4,77,2],[6,75,2],[8,73,2],[10,72,2],[12,70,2],[14,67,2]],[[0,65,8],[12,72,4]],[[0,72,4],[4,75,4],[8,80,8]],[[0,79,2],[2,77,2],[4,75,2],[6,77,2],[8,79,8]],[[0,80,2],[2,82,2],[4,84,4],[8,82,2],[10,80,2],[12,79,4]],[[0,77,2],[2,76,2],[4,77,2],[6,79,2],[8,72,8]],[[0,77,3],[3,79,1],[4,80,4],[8,72,4],[12,77,4]],[[0,75,3],[3,77,1],[4,79,4],[8,70,4],[12,75,4]],[[0,80,2],[2,79,2],[4,77,2],[6,75,2],[8,73,2],[10,72,2],[12,70,2],[14,67,2]],[[0,65,8],[12,72,4]]]},"battle_street":{"bpm":148,"dr":"four","lead":"pluck","ch":["Am","D","Am","D","Am","D","F","E","C","Am","F","G","Am","D","Am","D"],"ld":[[[0,81,2],[3,81,1],[4,84,2],[6,81,2],[8,86,3],[11,84,1],[12,81,4]],[[0,79,2],[3,79,1],[4,81,2],[6,79,2],[8,76,4],[12,74,4]],[[0,81,2],[3,81,1],[4,84,2],[6,81,2],[8,86,3],[11,88,1],[12,90,4]],[[0,88,4],[4,86,2],[6,84,2],[8,81,8]],[[0,81,2],[3,81,1],[4,84,2],[6,81,2],[8,86,3],[11,84,1],[12,81,4]],[[0,79,2],[3,79,1],[4,81,2],[6,79,2],[8,76,4],[12,74,4]],[[0,84,2],[2,83,2],[4,81,2],[6,79,2],[8,81,2],[10,83,2],[12,84,2],[14,86,2]],[[0,88,8],[12,76,4]],[[0,88,4],[4,86,4],[8,84,4],[12,79,4]],[[0,81,6],[6,79,2],[8,76,8]],[[0,77,2],[2,79,2],[4,81,2],[6,84,2],[8,86,4],[12,84,4]],[[0,83,4],[4,79,4],[8,86,8]],[[0,81,2],[3,81,1],[4,84,2],[6,81,2],[8,86,3],[11,84,1],[12,81,4]],[[0,79,2],[3,79,1],[4,81,2],[6,79,2],[8,76,4],[12,74,4]],[[0,81,2],[3,81,1],[4,84,2],[6,81,2],[8,86,3],[11,88,1],[12,90,4]],[[0,88,4],[4,86,2],[6,84,2],[8,81,8]]]},"battle_touge":{"bpm":168,"dr":"dnb","bells":true,"lead":"pulse","ch":["Em","C","G","D","Em","C","Am","Em","C","G","D","Em","Em","C","Am","Em"],"ld":[[[0,83,2],[2,81,2],[4,79,2],[6,76,2],[8,79,2],[10,81,2],[12,83,4]],[[0,86,2],[2,83,2],[4,81,2],[6,79,2],[8,81,8]],[[0,83,2],[2,81,2],[4,79,2],[6,76,2],[8,79,2],[10,81,2],[12,83,2],[14,86,2]],[[0,88,12],[12,86,2],[14,83,2]],[[0,83,2],[2,81,2],[4,79,2],[6,76,2],[8,79,2],[10,81,2],[12,83,4]],[[0,86,2],[2,88,2],[4,91,2],[6,88,2],[8,86,8]],[[0,88,2],[2,86,2],[4,83,2],[6,81,2],[8,79,2],[10,76,2],[12,74,2],[14,76,2]],[[0,76,16]],[[0,79,8],[8,81,8]],[[0,83,12],[12,79,4]],[[0,81,8],[8,83,4],[12,86,4]],[[0,88,16]],[[0,83,2],[2,81,2],[4,79,2],[6,76,2],[8,79,2],[10,81,2],[12,83,4]],[[0,86,2],[2,83,2],[4,81,2],[6,79,2],[8,81,8]],[[0,88,2],[2,86,2],[4,83,2],[6,81,2],[8,79,2],[10,76,2],[12,74,2],[14,76,2]],[[0,76,16]]]},"battle_circuit":{"bpm":164,"dr":"drive","brass":true,"ch":["Gm","F","Eb","D","Gm","F","F","Gm","Eb","F","D","Gm","Gm","F","F","Gm"],"ld":[[[0,79,4],[4,86,4],[8,84,2],[10,82,2],[12,81,2],[14,82,2]],[[0,84,4],[4,77,4],[8,77,2],[10,79,2],[12,81,4]],[[0,82,4],[4,79,4],[8,86,2],[10,87,2],[12,89,4]],[[0,86,12]],[[0,79,4],[4,86,4],[8,84,2],[10,82,2],[12,81,2],[14,82,2]],[[0,84,4],[4,89,4],[8,87,2],[10,86,2],[12,84,4]],[[0,82,2],[2,84,2],[4,86,2],[6,82,2],[8,81,2],[10,77,2],[12,79,4]],[[0,79,12]],[[0,87,4],[4,86,4],[8,84,4],[12,82,4]],[[0,84,4],[4,86,4],[8,89,8]],[[0,86,2],[2,90,2],[4,93,4],[8,90,4],[12,86,4]],[[0,91,16]],[[0,79,4],[4,86,4],[8,84,2],[10,82,2],[12,81,2],[14,82,2]],[[0,84,4],[4,77,4],[8,77,2],[10,79,2],[12,81,4]],[[0,82,2],[2,84,2],[4,86,2],[6,82,2],[8,81,2],[10,77,2],[12,79,4]],[[0,79,12]]],"pass2":"up"},"elite":{"bpm":138,"dr":"rock","lead":"organ","ch":["C#m","A","C#m","Ab","C#m","A","F#m","Ab"],"ld":[[[0,73,2],[2,73,2],[4,76,2],[6,73,2],[8,79,2],[10,78,2],[12,76,2],[14,73,2]],[[0,74,4],[4,73,4],[8,71,4],[12,73,4]],[[0,73,2],[2,73,2],[4,76,2],[6,73,2],[8,79,2],[10,78,2],[12,76,2],[14,73,2]],[[0,80,4],[4,78,2],[6,76,2],[8,75,8]],[[0,88,4],[4,87,2],[6,85,2],[8,80,8]],[[0,81,4],[4,80,2],[6,78,2],[8,76,8]],[[0,78,2],[2,80,2],[4,81,2],[6,83,2],[8,85,2],[10,86,2],[12,87,4]],[[0,80,12]]]},"map_street":{"bpm":92,"dr":"shuffle","swing":true,"soft":true,"lead":"pluck","ep":true,"ch":["Fmaj7","C7","Am7","Bbmaj7","Fmaj7","Eb","Gm7","FA"],"ld":[[[2,84,2],[4,81,2],[6,79,2],[8,81,6]],[[2,82,2],[4,81,2],[6,79,2],[8,76,8]],[[2,77,2],[4,79,2],[6,81,2],[8,84,4],[12,86,4]],[[0,84,12]],[[2,84,2],[4,81,2],[6,79,2],[8,81,4],[12,84,2],[14,86,2]],[[0,87,4],[4,86,2],[6,84,2],[8,82,8]],[[0,81,2],[2,79,2],[4,77,2],[6,74,2],[8,77,4],[12,79,4]],[[0,77,12]]]},"map_touge":{"bpm":84,"dr":"half","soft":true,"lead":"whistle","bells":true,"ch":["G","Em","C","D","G","Em","C","G"],"ld":[[[0,86,6],[6,83,2],[8,81,4],[12,79,4]],[[0,81,6],[6,83,2],[8,86,8]],[[0,88,6],[6,86,2],[8,83,4],[12,81,4]],[[0,83,16]],[[0,86,6],[6,83,2],[8,81,4],[12,79,4]],[[0,81,6],[6,79,2],[8,76,8]],[[0,79,6],[6,81,2],[8,83,4],[12,86,4]],[[0,79,16]]]},"map_circuit":{"bpm":108,"dr":"half","soft":true,"lead":"bell","arpHi":true,"arpG":0.8,"ch":["Bm","A","G","F#","Bm","A","G","F#"],"ld":[[[0,78,8],[8,83,8]],[[0,81,8],[8,76,8]],[[0,79,8],[8,86,8]],[[0,85,12]],[[0,78,4],[4,83,4],[8,86,4],[12,85,4]],[[0,81,4],[4,85,4],[8,88,8]],[[0,86,4],[4,85,4],[8,83,4],[12,79,4]],[[0,78,16]]]},"rest":{"bpm":78,"dr":"none","soft":true,"lead":"bell","ep":true,"bells":true,"ch":["Eb","Fm","Eb","Bb","Eb","Ab","Bb","Eb"],"ld":[[[0,82,6],[6,84,2],[8,82,4],[12,79,4]],[[0,80,6],[6,82,2],[8,80,4],[12,77,4]],[[0,79,4],[4,80,4],[8,82,4],[12,87,4]],[[0,86,12]],[[0,82,6],[6,84,2],[8,82,4],[12,79,4]],[[0,80,6],[6,84,2],[8,82,4],[12,80,4]],[[0,79,4],[4,77,4],[8,80,4],[12,74,4]],[[0,75,16]]]},"boss_zankou":{"bpm":164,"dr":"boss","enemy":true,"lead":"saw","pass2":"double","ch":["Bbm","Gb","Db","F","Bbm","Ab","F","Bbm","Gb","Ab","Bbm","F","Bbm","Gb","F","Bbm"],"ld":[[[0,77,4],[4,82,4],[8,85,4],[12,84,4]],[[0,82,6],[6,80,2],[8,77,8]],[[0,78,4],[4,80,4],[8,82,4],[12,85,4]],[[0,84,12]],[[0,77,4],[4,82,4],[8,85,4],[12,89,4]],[[0,87,6],[6,85,2],[8,84,8]],[[0,85,4],[4,84,4],[8,82,4],[12,81,4]],[[0,82,16]],[[0,82,2],[2,84,2],[4,85,2],[6,87,2],[8,89,4],[12,85,4]],[[0,87,2],[2,89,2],[4,90,2],[6,89,2],[8,87,4],[12,84,4]],[[0,85,2],[2,87,2],[4,89,2],[6,87,2],[8,85,4],[12,82,4]],[[0,84,2],[2,85,2],[4,84,2],[6,82,2],[8,81,8]],[[0,77,4],[4,82,4],[8,85,4],[12,84,4]],[[0,82,6],[6,80,2],[8,77,8]],[[0,85,4],[4,84,4],[8,82,4],[12,81,4]],[[0,82,16]]]},"boss_byakuya":{"bpm":178,"dr":"boss","enemy":true,"lead":"brass","bells":true,"arpHi":true,"arpG":0.5,"pass2":"up","ch":["Em","F","Em","Dm","Em","F","Dm","E"],"ld":[[[0,76,2],[2,77,2],[4,76,2],[6,83,4],[10,81,2],[12,79,2],[14,77,2]],[[0,76,2],[2,77,2],[4,79,2],[6,81,2],[8,83,4],[12,84,4]],[[0,83,2],[2,84,2],[4,83,2],[6,88,4],[10,86,2],[12,84,2],[14,83,2]],[[0,81,2],[2,83,2],[4,84,2],[6,86,2],[8,88,8]],[[0,88,2],[2,89,2],[4,88,2],[6,83,4],[10,81,2],[12,79,2],[14,77,2]],[[0,79,2],[2,81,2],[4,83,2],[6,84,2],[8,86,4],[12,84,4]],[[0,83,2],[2,81,2],[4,79,2],[6,77,2],[8,79,2],[10,77,2],[12,76,2],[14,74,2]],[[0,76,16]]]},"boss_zerogou":{"bpm":172,"dr":"boss","enemy":true,"lead":"saw","pass2":"double","ch":["Am","F","Am","E","Am","F","Dm","E","F","Gm","F","E","Am","F","Dm","E"],"ld":[[[0,81,2],[2,81,2],[4,80,2],[6,81,2],[8,84,2],[10,83,2],[12,81,2],[14,76,2]],[[0,77,2],[2,77,2],[4,76,2],[6,77,2],[8,81,2],[10,80,2],[12,77,2],[14,74,2]],[[0,81,2],[2,81,2],[4,80,2],[6,81,2],[8,84,2],[10,83,2],[12,81,2],[14,76,2]],[[0,76,2],[2,77,2],[4,80,2],[6,83,2],[8,86,4],[12,84,2],[14,83,2]],[[0,81,2],[2,81,2],[4,80,2],[6,81,2],[8,84,2],[10,83,2],[12,81,2],[14,76,2]],[[0,77,2],[2,77,2],[4,76,2],[6,77,2],[8,81,2],[10,80,2],[12,77,2],[14,74,2]],[[0,86,2],[2,84,2],[4,83,2],[6,81,2],[8,80,2],[10,77,2],[12,76,2],[14,74,2]],[[0,76,8],[8,80,8]],[[0,81,4],[4,84,4],[8,88,8]],[[0,86,6],[6,84,2],[8,82,8]],[[0,81,4],[4,84,4],[8,89,8]],[[0,88,12]],[[0,81,2],[2,81,2],[4,80,2],[6,81,2],[8,84,2],[10,83,2],[12,81,2],[14,76,2]],[[0,77,2],[2,77,2],[4,76,2],[6,77,2],[8,81,2],[10,80,2],[12,77,2],[14,74,2]],[[0,86,2],[2,84,2],[4,83,2],[6,81,2],[8,80,2],[10,77,2],[12,76,2],[14,74,2]],[[0,76,8],[8,80,8]]]}};
const V16_IDS=['battle_street','battle_touge','battle_circuit','elite','map_street','map_touge','map_circuit','boss_zankou','boss_byakuya','boss_zerogou','result','theme_hina','theme_momo','theme_nana','boss_kuuten','boss_sanka','boss_miketsu'];
V16_IDS.forEach(id=>{const o=BGM[id];if(!SONGS[o.s+'_v1'])SONGS[o.s+'_v1']=SONGS[o.s];BGM[id+'_v1']=Object.assign({},o,{s:o.s+'_v1'});}); // 前の曲（v0.15 まで）は _v1 で残す
Object.assign(SONGS,V16);
V16_IDS.concat(['theme_yuki','garage','rest']).forEach(id=>BGM[id]={s:id});
Object.assign(BGM.map_touge,{wind:true});Object.assign(BGM.map_circuit,{hum:true});Object.assign(BGM.boss_zerogou,{glitch:true});

// ---------- v0.17（2026-11-19）：BGM のメロディの続き（キャラ選び・裏道・みおのラボ）。正本：revremit-audio-list.md 12-5 ----------
Object.assign(CHD,{Caug:[56,60,64],Daug:[54,58,62]});Object.assign(ROOT,{Caug:48,Daug:50});
const V17={"select":{"bpm":116,"dr":"half","lead":"pulse","bells":true,"arpHi":true,"arpG":0.45,"ldG":0.85,"ch":["G","D","C","D","G","Am","D","D"],"ld":[[[0,74,2],[2,79,2],[4,83,2],[6,86,4],[10,83,2],[12,84,2],[14,83,2]],[[0,81,4],[4,78,2],[6,79,2],[8,81,8]],[[0,76,2],[2,79,2],[4,84,2],[6,88,4],[10,86,2],[12,84,2],[14,83,2]],[[0,81,12]],[[0,74,2],[2,79,2],[4,83,2],[6,86,4],[10,88,2],[12,90,2],[14,91,2]],[[0,88,4],[4,84,2],[6,81,2],[8,88,8]],[[0,86,2],[2,84,2],[4,83,2],[6,81,2],[8,79,2],[10,81,2],[12,83,2],[14,84,2]],[[0,86,8],[12,74,4]]],"soft":true},"hidden":{"bpm":132,"dr":"four","lead":"bell","mystic":true,"ch":["Caug","Daug","Caug","Daug","Caug","Daug","Caug","Daug"],"ld":[[[0,88,2],[2,84,2],[4,86,2],[6,88,2],[8,90,4],[12,86,4]],[[0,88,2],[2,84,2],[4,86,2],[6,88,2],[8,92,8]],[[0,82,2],[2,80,2],[4,78,2],[6,80,2],[8,82,4],[12,84,4]],[[0,86,12]],[[0,88,2],[2,84,2],[4,86,2],[6,88,2],[8,90,4],[12,92,4]],[[0,94,4],[4,92,2],[6,90,2],[8,88,8]],[[0,86,2],[2,88,2],[4,84,2],[6,86,2],[8,82,2],[10,84,2],[12,80,2],[14,82,2]],[[0,84,16]]]},"lab":{"bpm":100,"dr":"half","soft":true,"lead":"pluck","ep":true,"ch":["Ab","Db","Eb","Fm","Ab","Db","Eb","Ab"],"ld":[[[0,75,2],[2,80,2],[4,84,2],[6,80,2],[8,87,4],[12,84,4]],[[0,85,2],[2,84,2],[4,82,2],[6,80,2],[8,82,8]],[[0,84,2],[2,87,2],[4,92,2],[6,87,2],[8,91,4],[12,87,4]],[[0,89,12]],[[0,75,2],[2,80,2],[4,84,2],[6,80,2],[8,87,4],[12,89,4]],[[0,85,4],[4,84,2],[6,82,2],[8,80,4],[12,77,4]],[[0,79,2],[2,80,2],[4,82,2],[6,84,2],[8,85,2],[10,87,2],[12,89,2],[14,91,2]],[[0,92,8]]]}};
['select','hidden','lab'].forEach(id=>{const o=BGM[id];if(!SONGS[o.s+'_v1'])SONGS[o.s+'_v1']=SONGS[o.s];BGM[id+'_v1']=Object.assign({},o,{s:o.s+'_v1'});});
['select','hidden'].forEach(id=>{SONGS[id]=V17[id];});SONGS.lab=V17.lab;BGM.select={s:'select'};BGM.hidden={s:'hidden'};BGM.lab={s:'lab'};

// ---------- v0.18（2026-11-19）：KAEDE〜MIO の5人のテーマと話のボス（ボス＝その子のテーマの変奏・わざと）。曲の仕掛け（影・抜け・凍る・逆・波）は前のまま。正本：revremit-audio-list.md 12-6 ----------
const V18={"theme_kaede":{"ch":["Em","D","Em","A","Em","C","D","Em","C","D","Em","B","Em","D","D","Em"],"ld":[[[0,76,4],[4,76,2],[6,79,2],[8,81,2],[10,82,2],[12,83,4]],[[0,86,4],[4,83,2],[6,81,2],[8,79,4],[12,76,4]],[[0,76,4],[4,76,2],[6,79,2],[8,81,2],[10,82,2],[12,83,2],[14,88,2]],[[0,86,2],[2,88,2],[4,86,2],[6,83,2],[8,81,8]],[[0,76,4],[4,76,2],[6,79,2],[8,81,2],[10,82,2],[12,83,4]],[[0,91,4],[4,88,2],[6,86,2],[8,88,4],[12,83,4]],[[0,81,2],[2,83,2],[4,86,2],[6,88,2],[8,91,2],[10,93,2],[12,95,4]],[[0,88,12]],[[0,84,6],[6,83,2],[8,81,4],[12,79,4]],[[0,86,6],[6,84,2],[8,83,8]],[[0,88,2],[2,86,2],[4,83,2],[6,79,2],[8,81,4],[12,83,4]],[[0,90,4],[4,87,4],[8,83,8]],[[0,76,4],[4,76,2],[6,79,2],[8,81,2],[10,82,2],[12,83,4]],[[0,86,4],[4,83,2],[6,81,2],[8,79,4],[12,76,4]],[[0,81,2],[2,83,2],[4,86,2],[6,88,2],[8,91,2],[10,93,2],[12,95,4]],[[0,88,12]]]},"boss_kagesen":{"ch":["Em","C","Em","Am","Em","C","C","Em","C","C","Em","B","Em","C","C","Em"],"ld":[[[0,76,4],[4,76,2],[6,79,2],[8,81,2],[10,82,2],[12,83,4]],[[0,86,4],[4,83,2],[6,81,2],[8,79,4],[12,76,4]],[[0,76,4],[4,76,2],[6,79,2],[8,81,2],[10,82,2],[12,83,2],[14,88,2]],[[0,86,2],[2,88,2],[4,86,2],[6,83,2],[8,81,8]],[[0,76,4],[4,76,2],[6,79,2],[8,81,2],[10,82,2],[12,83,4]],[[0,91,4],[4,88,2],[6,86,2],[8,88,4],[12,83,4]],[[0,81,2],[2,83,2],[4,86,2],[6,88,2],[8,91,2],[10,93,2],[12,95,4]],[[0,88,12]],[[0,84,6],[6,83,2],[8,81,4],[12,79,4]],[[0,86,6],[6,84,2],[8,83,8]],[[0,88,2],[2,86,2],[4,83,2],[6,79,2],[8,81,4],[12,83,4]],[[0,90,4],[4,87,4],[8,83,8]],[[0,76,4],[4,76,2],[6,79,2],[8,81,2],[10,82,2],[12,83,4]],[[0,86,4],[4,83,2],[6,81,2],[8,79,4],[12,76,4]],[[0,81,2],[2,83,2],[4,86,2],[6,88,2],[8,91,2],[10,93,2],[12,95,4]],[[0,88,12]]]},"theme_rin":{"ch":["Gm","D","Gm","D","Cm","Gm","D","Gm"],"ld":[[[0,74,2],[2,79,2],[4,82,3],[7,81,1],[8,79,4]],[[0,78,2],[2,79,2],[4,81,2],[6,84,2],[8,82,4]],[[0,74,2],[2,79,2],[4,82,3],[7,81,1],[8,79,2],[10,86,2],[12,84,2],[14,82,2]],[[0,81,12]],[[0,87,2],[2,86,2],[4,84,2],[6,82,2],[8,84,4]],[[0,86,2],[2,84,2],[4,82,2],[6,81,2],[8,82,4]],[[0,84,2],[2,82,2],[4,81,2],[6,79,2],[8,78,2],[10,81,2],[12,86,4]],[[0,79,12]]],"swing":true},"boss_ketsuban":{"ch":["Gm","D","Gm","D","Cm","Gm","D","Gm"],"ld":[[[0,74,2],[2,79,2],[4,82,3],[7,81,1],[8,79,4]],[[0,78,2],[2,79,2],[4,81,2],[6,84,2],[8,82,4]],[[0,74,2],[2,79,2],[4,82,3],[7,81,1],[8,79,2],[10,86,2],[12,84,2],[14,82,2]],[[0,81,12]],[[0,87,2],[2,86,2],[4,84,2],[6,82,2],[8,84,4]],[[0,86,2],[2,84,2],[4,82,2],[6,81,2],[8,82,4]],[[0,84,2],[2,82,2],[4,81,2],[6,79,2],[8,78,2],[10,81,2],[12,86,4]],[[0,79,12]]],"swing":true},"theme_luna":{"ch":["Eb","Gm","Ab","Bb","Eb","Cm","Bb","Eb"],"ld":[[[0,82,4],[4,91,8],[12,89,4]],[[0,87,4],[4,86,4],[8,82,8]],[[0,84,4],[4,92,8],[12,91,4]],[[0,89,16]],[[0,82,4],[4,91,8],[12,94,4]],[[0,92,4],[4,91,4],[8,87,8]],[[0,89,4],[4,87,4],[8,86,4],[12,82,4]],[[0,87,16]]]},"boss_itebosi":{"ch":["Cm","Gm","Ab","G","Cm","Fm","G","Cm"],"ld":[[[0,82,4],[4,91,8],[12,89,4]],[[0,87,4],[4,86,4],[8,82,8]],[[0,84,4],[4,92,8],[12,91,4]],[[0,89,16]],[[0,82,4],[4,91,8],[12,94,4]],[[0,92,4],[4,91,4],[8,87,8]],[[0,89,4],[4,87,4],[8,86,4],[12,82,4]],[[0,87,16]]]},"theme_kuro":{"ch":["Gm","Cm","Gm","D","Gm","Cm","Eb","Gm"],"ld":[[[0,79,1],[2,79,1],[4,82,2],[6,86,2],[8,85,1],[9,86,3]],[[0,84,1],[2,84,1],[4,87,2],[6,79,2],[8,78,1],[9,79,3]],[[0,79,1],[2,79,1],[4,82,2],[6,86,2],[8,89,2],[10,88,2],[12,87,4]],[[0,86,2],[2,84,2],[4,82,2],[6,81,2],[8,78,8]],[[0,79,1],[2,79,1],[4,82,2],[6,86,2],[8,85,1],[9,86,3]],[[0,84,1],[2,84,1],[4,87,2],[6,79,2],[8,78,1],[9,79,3]],[[0,87,2],[2,86,2],[4,84,2],[6,82,2],[8,81,2],[10,82,2],[12,84,2],[14,85,2]],[[0,86,4],[8,79,4]]]},"boss_uramen":{"ch":["Gm","Eb","Cm","Gm","D","Gm","Cm","Gm"],"ld":[[[0,79,4],[8,86,4]],[[0,85,2],[2,84,2],[4,82,2],[6,81,2],[8,82,2],[10,84,2],[12,86,2],[14,87,2]],[[0,79,1],[2,78,1],[4,79,2],[6,87,2],[8,84,1],[9,84,3]],[[0,86,1],[2,85,1],[4,86,2],[6,82,2],[8,79,1],[9,79,3]],[[0,78,2],[2,81,2],[4,82,2],[6,84,2],[8,86,8]],[[0,87,1],[2,88,1],[4,89,2],[6,86,2],[8,82,2],[10,79,2],[12,79,4]],[[0,79,1],[2,78,1],[4,79,2],[6,87,2],[8,84,1],[9,84,3]],[[0,86,1],[2,85,1],[4,86,2],[6,82,2],[8,79,1],[9,79,3]]]},"theme_mio":{"ch":["C","F","G","C","Am","F","G","C"],"ld":[[[0,76,2],[2,77,2],[4,79,4],[8,83,4],[12,84,4]],[[0,83,2],[2,79,2],[4,77,4],[8,76,8]],[[0,84,2],[2,83,2],[4,79,4],[8,77,2],[10,79,2],[12,83,4]],[[0,84,12]],[[0,88,2],[2,84,2],[4,83,4],[8,79,4],[12,77,4]],[[0,76,2],[2,77,2],[4,79,2],[6,83,2],[8,84,8]],[[0,83,2],[2,84,2],[4,88,4],[8,89,2],[10,88,2],[12,84,4]],[[0,84,16]]]},"boss_shiosai":{"ch":["Am","F","G","Am","F","Dm","G","Am"],"ld":[[[0,76,2],[2,77,2],[4,79,4],[8,83,4],[12,84,4]],[[0,83,2],[2,79,2],[4,77,4],[8,76,8]],[[0,84,2],[2,83,2],[4,79,4],[8,77,2],[10,79,2],[12,83,4]],[[0,84,12]],[[0,88,2],[2,84,2],[4,83,4],[8,79,4],[12,77,4]],[[0,76,2],[2,77,2],[4,79,2],[6,83,2],[8,84,8]],[[0,83,2],[2,84,2],[4,88,4],[8,89,2],[10,88,2],[12,84,4]],[[0,84,16]]]}};
Object.keys(V18).forEach(id=>{const o=BGM[id];SONGS[id+'_v1']=SONGS[o.s];BGM[id+'_v1']={s:id+'_v1'};SONGS[id]=Object.assign({},SONGS[id+'_v1'],V18[id]);});

// ---------- v0.19（2026-11-19）：★虎雪 15:33 キャラごとの勝ち曲（その子のテーマの頭のメロディ → 決めの和音）。正本：revremit-audio-list.md 13章 ----------
function wLead(c,o,t,f,d,lt){
 if(lt==='saw'){tone(c,o,t,{type:'sawtooth',f,dur:d,g:.08,a:.01,hold:d*.6,lp:3200});tone(c,o,t,{type:'sawtooth',f,det:12,dur:d,g:.05,a:.01,hold:d*.6,lp:2400});}
 else if(lt==='organ')[[1,.09],[2,.055],[3,.03],[4,.015]].forEach(([h,g])=>tone(c,o,t,{f:f*h,dur:d,g,a:.008,hold:d*.7}));
 else if(lt==='brass'){tone(c,o,t,{type:'sawtooth',f,dur:d,g:.1,a:.02,hold:d*.6,lp:2600});tone(c,o,t,{wave:.25,f,det:6,dur:d,g:.08,hold:d*.6});}
 else tone(c,o,t,{wave:.25,f,dur:d,g:.17,hold:d*.6});}
// N＝[16分の位置, 音, 長さ]、st＝16分の長さ、ch＝決めの和音、top＝決めの高い音、kick＝キックの位置
function winJ(N,st,lt,ch,top,opt){opt=opt||{};return{dur:(N.reduce((a,[s,,l])=>Math.max(a,s+l),0))*st+2.1,fn:(c,o,t)=>{
 N.forEach(([s,m,l])=>{wLead(c,o,t+s*st,mf(m),Math.max(.06,l*st*.95),lt);if(opt.echo)tone(c,o,t+s*st+st*3,{wave:.25,f:mf(m),dur:l*st*.8,g:.035,hold:l*st*.3});});
 (opt.kick||[]).forEach(s=>tone(c,o,t+s*st,{f:125,f2:42,dur:.22,g:.8}));
 const e=t+N.reduce((a,[s,,l])=>Math.max(a,s+l),0)*st;tone(c,o,e,{f:130,f2:40,dur:.34,g:.9});nz(c,o,e,{ft:'highpass',f:4000,dur:1.3,g:.12,a:.01});nz(c,o,e,{f:1800,dur:.25,g:.4,q:.7});
 ch.forEach(m=>[-8,8].forEach(dt=>tone(c,o,e,{type:'sawtooth',f:mf(m),det:dt,dur:1.9,g:.045,a:.02,hold:.9,lp:2400})));
 wLead(c,o,e,mf(top),1.6,lt);tone(c,o,e+.15,{f:mf(top+12),dur:1.2,g:.05});tone(c,o,e+.15,{f:mf(top+12)*2.76,dur:.4,g:.012});
 if(opt.bells)[0,.09,.18,.27].forEach((d,i)=>tone(c,o,e+.3+d,{f:mf(top+12+[0,4,7,12][i]),dur:.8,g:.04}));
 if(opt.arp)for(let k=0;k<8;k++)tone(c,o,e+.05+k*.055,{wave:.125,f:mf(ch[k%3]+24),dur:.08,g:.05});}};}
Object.assign(JINGLES,{
 // YUKI：テーマの頭（F#m）→ 上がって F# の明るい和音で決める（短調の曲が長調で終わる）
 win_yuki:winJ([[0,66,3],[3,69,3],[6,73,2],[8,71,4],[12,69,2],[14,68,2],[16,69,2],[18,71,2],[20,73,4]],.1,'saw',[66,70,73],78,{kick:[0,8,16],echo:true}),
 // HINA：同じ音の連打で駆けこむ頭 → 16分で駆け上がって D で決める
 win_hina:winJ([[0,81,2],[2,81,2],[4,86,2],[6,81,2],[8,83,2],[10,81,2],[12,78,4],[16,76,1],[17,78,1],[18,79,1],[19,81,1],[20,83,1],[21,85,1],[22,86,2]],.085,'pulse',[62,66,69],86,{kick:[0,4,8,12,16,20],arp:true}),
 // MOMO：すべる頭とため息 → 上がって F で決める（オルガンと鈴）
 win_momo:winJ([[0,84,6],[6,81,2],[8,77,4],[12,79,2],[14,81,2],[16,82,2],[18,86,2],[20,84,2],[22,88,2]],.11,'organ',[65,69,72],89,{kick:[0,8,16],bells:true}),
 // NANA：付点のはねる頭（Cm）→ 和声的に上がって C の長調で決める（チェンバロのアルペジオ）
 win_nana:winJ([[0,84,3],[3,86,1],[4,87,4],[8,79,4],[12,84,4],[16,80,2],[18,83,2],[20,86,2],[22,89,2]],.094,'brass',[64,67,72],84,{kick:[0,4,8,12,16],arp:true}),
});
Object.assign(LVJ,{win_yuki:1,win_hina:1,win_momo:1,win_nana:1});
{const base=JINGLES.win.fn;JINGLES.win.fn=(c,o,t,p)=>{const j=p&&p.who&&JINGLES['win_'+String(p.who).toLowerCase()];if(j)j.fn(c,o,t,p);else base(c,o,t,p);};
 const otk=JINGLES.one_turn_kill.fn;JINGLES.one_turn_kill.fn=(c,o,t,p)=>{if(p&&p.who&&JINGLES['win_'+String(p.who).toLowerCase()]){[69,72,76,81,84,88,93].forEach((m,k)=>tone(c,o,t+k*.07,{wave:.25,f:mf(m),dur:.18,g:.14}));JINGLES['win_'+String(p.who).toLowerCase()].fn(c,o,t+.45,p);}else otk(c,o,t,p);};}

// ---------- v0.20（2026-11-19）：★虎雪 15:38 奥義カードの音（カットインの溜め → 決め・奥義の当たり）。正本：revremit-audio-list.md 13-3 ----------
// その子のテーマの頭の4音（motif）・リードの音色・決めの和音
const OUGI={yuki:{m:[66,69,73,71],lt:'saw',ch:[66,70,73],hi:78},hina:{m:[81,81,86,81],lt:'pulse',ch:[62,66,69],hi:86},
 momo:{m:[84,81,77,79],lt:'organ',ch:[65,69,72],hi:89},nana:{m:[84,86,87,79],lt:'brass',ch:[60,63,67],hi:84}};
const ougiOf=p=>{const k=String((p&&p.who)||'yuki').toLowerCase();const o=OUGI[k]||OUGI.yuki;const ty=Math.max(1,Math.min(3,(p&&p.type)||1));return Object.assign({},o,{tr:[0,2,5][ty-1]});};
SE.push(
// カットイン：溜め（低いうなり → 上がるノイズとこまかいクリックが速くなる）→ 決めの直前にテーマの頭の4音 → 決め（和音の一撃＋風切り）。len＝全体の秒数（デザイン班が決める。1.2〜4）
{id:'ougi_cutin',name:'奥義のカットイン（溜め → 決め。{who, len, type}）',dur:4.2,fn:(c,o,t,p)=>{const O=ougiOf(p),L=Math.max(.6,Math.min(4,(p&&p.len)||.8)),m4=Math.min(.36,L*.4),ch=Math.max(.12,L-m4-.08);
 tone(c,o,t,{type:'sawtooth',f:55,f2:220,dur:ch+.1,g:.12,a:ch*.8,lp:1200});tone(c,o,t,{f:110,f2:440,dur:ch+.1,g:.08,a:ch*.85});
 nz(c,o,t,{f:400,f2:7000,dur:ch+.1,g:.22,a:ch*.9,q:1.1});
 for(let x=0,k=0;x<ch;k++){const gap=Math.max(.035,.16*(1-x/ch));click(c,o,t+x,.12+.2*x/ch);x+=gap;}
 const tm=t+ch;O.m.forEach((n,i)=>wLead(c,o,tm+i*m4/4,mf(n+O.tr),Math.max(.06,m4/4*1.3),O.lt));
 const e=t+L;tone(c,o,e,{f:120,f2:38,dur:.4,g:.9});nz(c,o,e,{f:1500,f2:5000,dur:.35,g:.4,a:.01,q:.7});nz(c,o,e,{ft:'highpass',f:5000,dur:.9,g:.1});
 O.ch.forEach(n=>[-8,8].forEach(dt=>tone(c,o,e,{type:'sawtooth',f:mf(n+O.tr),det:dt,dur:.9,g:.05,a:.01,hold:.25,lp:2800})));wLead(c,o,e,mf(O.hi+O.tr),.7,O.lt);}},
// 当たり：重い一撃（低い「ドン」＋割れる音）→ テーマの頭の最後の音が高く鳴って、きらめきが散る
{id:'ougi_hit',name:'奥義の当たり（{who, type}）',dur:1.8,fn:(c,o,t,p)=>{const O=ougiOf(p);
 tone(c,o,t,{f:150,f2:30,dur:.6,g:1});tone(c,o,t,{type:'square',f:90,f2:35,dur:.3,g:.2,lp:800});nz(c,o,t,{ft:'lowpass',f:4000,f2:300,dur:.6,g:.8});click(c,o,t+.01,.5);
 const r=rng(7);for(let i=0;i<6;i++)tone(c,o,t+.03+r()*.2,{type:'triangle',f:1400+r()*2200,dur:.12,g:.06});
 wLead(c,o,t+.12,mf(O.m[3]+12+O.tr),.5,O.lt);wLead(c,o,t+.12,mf(O.hi+O.tr),.9,O.lt);
 for(let k=0;k<10;k++)tone(c,o,t+.25+k*.06,{f:mf(O.ch[k%3]+36+O.tr),dur:.3,g:.035-k*.002});nz(c,o,t+.2,{ft:'highpass',f:7000,f2:3000,dur:1.2,g:.08,a:.05});}},
);
Object.assign(LV,{ougi_cutin:.9,ougi_hit:1.4});

// ---------- v0.21（2026-11-19）：★虎雪 16:04 レッドゾーンに入る瞬間の音。ループは AUDIO.redLoop。正本：revremit-audio-list.md 14章 ----------
SE.push({id:'red_enter',name:'レッドゾーンに入った（グワッと上がる＋金属の「チッ」）',dur:.5,fn:(c,o,t)=>{tone(c,o,t,{type:'sawtooth',f:170,f2:430,dur:.28,g:.12,a:.02,lp:1800});
 tone(c,o,t,{type:'square',f:85,f2:215,dur:.26,g:.05,lp:700});nz(c,o,t,{f:900,f2:3200,dur:.25,g:.14,a:.03,q:1});click(c,o,t+.24,.35);tone(c,o,t+.25,{type:'square',f:2093,dur:.05,g:.06});}});
Object.assign(LV,{red_enter:1.2});

// ---------- v0.22（2026-11-19）：奥義ごとの効果音（design 10-15：共通の入り og_cutin＋奥義ごとに1つ）・「弱点！」（design 10-16-3）。正本：revremit-audio-list.md 14-4・14-5 ----------
// 奥義ごとの効果音＝ougi_hit（その子のテーマの音）に、型の色をひとつ重ねる
const SEFN=id=>(SE.find(x=>x.id===id)||{fn:()=>{}}).fn;
const OGX={
 yuki_fubuki:['yuki',1,(c,o,t)=>{SEFN('freeze')(c,o,t+.05);nz(c,o,t+.1,{ft:'highpass',f:6000,f2:2500,dur:1.4,g:.12,a:.2});}],   // 白魔：凍る音と吹雪
 yuki_shironeko:['yuki',2,(c,o,t)=>{SEFN('guard_block')(c,o,t);SEFN('card_skill')(c,o,t+.1);}],                                   // 白猫一閃：受けて返す
 yuki_kousetsu:['yuki',3,(c,o,t)=>{SEFN('red_enter')(c,o,t);SEFN('overrev')(c,o,t+.15);}],                                     // 緋雪閃：レッドまで
 hina_zenkai:['hina',1,(c,o,t)=>{for(let k=0;k<8;k++)tone(c,o,t+k*.04,{wave:.25,f:mf(74+k*2),dur:.06,g:.1});}],                     // 暁天突破：一気に駆け上がる
 hina_hibana:['hina',2,(c,o,t)=>{for(let k=0;k<6;k++)SEFN('hit_enemy')(c,o,t+.05+k*.07);}],                                     // 陽炎百連：連打の火花
 hina_memo:['hina',3,(c,o,t)=>{SEFN('card_guard')(c,o,t);SEFN('tune_up')(c,o,t+.2,{lv:5});}],                                    // 日向の盾：守って直す
 momo_mankai:['momo',1,(c,o,t)=>{[1,3,5,7,9,12].forEach((lv,k)=>SEFN('chain_up')(c,o,t+.05+k*.06,{lv}));}],                     // 百花繚乱：チェインが咲く
 momo_hanaiyashi:['momo',2,(c,o,t)=>{[84,88,91,96].forEach((m,k)=>tone(c,o,t+.1+k*.1,{f:mf(m),dur:.9,g:.06}));nz(c,o,t,{f:900,f2:1800,dur:1.2,g:.06,a:.4,q:.6});}], // 花霞：やわらかい守り
 momo_kaerizaki:['momo',3,(c,o,t)=>{SEFN('rev_swell')(c,o,t-.02);SEFN('chain_up')(c,o,t+.1,{lv:12});}],                          // 狂い咲き：逆回しから大逆転
 nana_houyoku:['nana',1,(c,o,t)=>{[0,.1,.2].forEach((d,k)=>SEFN('shift_good')(c,o,t+d));SEFN('shift_perfect')(c,o,t+.32);}],    // 千里鳳翔：シフトを重ねて上へ
 nana_oukyuu:['nana',2,(c,o,t)=>{SEFN('shift_perfect')(c,o,t);SEFN('guard_block')(c,o,t+.3);}],                                  // 紅玉の城：完璧
 nana_taikan:['nana',3,(c,o,t)=>{[72,76,79,84].forEach(m=>[-8,8].forEach(dt=>tone(c,o,t+.15,{type:'sawtooth',f:mf(m),det:dt,dur:1.3,g:.04,a:.02,hold:.5,lp:2800})));}], // 鳳凰戴天：ブラスの和音
};
Object.keys(OGX).forEach(k=>{const [who,type,fx]=OGX[k];SE.push({id:'ougi_'+k,name:'奥義の効果音：ougi_'+k,dur:2,fn:(c,o,t)=>{SEFN('ougi_hit')(c,o,t,{who,type});const g=c.createGain();g.gain.value=.6;g.connect(o);fx(c,g,t+.05);}});LV['ougi_'+k]=1.2;});
// 共通の入り：og_cutin＝ougi_cutin（{who} を渡せば、その子のテーマの頭の4音。len の初めは design の 0.8秒）
SE.push({id:'og_cutin',name:'奥義のカットインの入り（共通・0.8秒）',dur:1.2,fn:(c,o,t,p)=>SEFN('ougi_cutin')(c,o,t,Object.assign({len:.8},p||{}))});LV.og_cutin=.9;
// 「弱点！」：金属の「キン」＋上がる2音＋割れる光
SE.push({id:'weak_hit',name:'弱点！（弱点のギアで当てた）',dur:.8,fn:(c,o,t)=>{tone(c,o,t,{type:'triangle',f:2637,dur:.4,g:.12});tone(c,o,t,{f:3951,dur:.3,g:.06});nz(c,o,t,{ft:'highpass',f:5000,dur:.04,g:.4});
 tone(c,o,t+.06,{wave:.25,f:mf(88),dur:.08,g:.13});tone(c,o,t+.14,{wave:.25,f:mf(95),dur:.22,g:.14,hold:.06});tone(c,o,t+.14,{f:mf(107),dur:.4,g:.04});nz(c,o,t+.14,{ft:'highpass',f:7000,f2:3000,dur:.4,g:.1});}});
LV.weak_hit=2;

// ---------- v0.23（2026-11-20）：スキルツリーの画面の BGM と SE。正本：revremit-audio-list.md 15章 ----------
// その子のテーマを、ハーフタイム・やわらかい音色・ドラムなしに近い形で（わざとの変奏）。共通の tree は新しいメロディ
const V23={"tree":{"bpm":92,"dr":"half","soft":true,"lead":"pluck","ep":true,"ch":["Dm","G","Dm","Em","Dm","G","C","D"],"ld":[[[0,74,4],[4,77,4],[8,81,4],[12,79,4]],[[0,83,4],[4,81,4],[8,79,8]],[[0,74,4],[4,77,4],[8,81,4],[12,84,4]],[[0,83,12]],[[0,81,4],[4,84,4],[8,88,4],[12,86,4]],[[0,83,4],[4,86,4],[8,91,8]],[[0,88,4],[4,86,4],[8,84,4],[12,81,4]],[[0,78,12]]]}};SONGS.tree=V23.tree;BGM.tree={s:'tree'};
[['yuki','theme_yuki','pluck'],['hina','theme_hina','bell'],['momo','theme_momo','soft'],['nana','theme_nana','reed']].forEach(([w,th,lt])=>{const t=SONGS[th];
 SONGS['tree_'+w]={bpm:Math.round(t.bpm/2),dr:'half',soft:true,lead:lt,ep:true,bells:true,ch:t.ch.slice(0,8),ld:t.ld.slice(0,8)};BGM['tree_'+w]={s:'tree_'+w};});
// 段をとった（1〜3段目）：「カチッ」＋光がともる上がる音。段ごとに高く、その子の調で
const TREEKEY={yuki:66,hina:62,momo:65,nana:60};
SE.push({id:'tree_up',name:'スキルツリーの段をとった（{lv:1〜3, who}）',dur:.7,fn:(c,o,t,p)=>{const lv=Math.max(1,Math.min(3,(p&&p.lv)||1)),k=TREEKEY[String((p&&p.who)||'yuki').toLowerCase()]||66;
 click(c,o,t,.35);tone(c,o,t,{type:'triangle',f:1800,dur:.05,g:.1});const base=k+12+[0,4,7][lv-1];
 [0,7,12].forEach((d,i)=>tone(c,o,t+.05+i*.06,{wave:.25,f:mf(base+d),dur:.12,g:.12}));tone(c,o,t+.2,{f:mf(base+24),dur:.45,g:.05});tone(c,o,t+.2,{f:mf(base+24)*2.76,dur:.18,g:.012});}},
// 段を外した（いちばん上の段をもどす）：小さく下がる2音
{id:'tree_down',name:'スキルツリーの段を外した',dur:.3,fn:(c,o,t)=>{click(c,o,t,.25);tone(c,o,t+.02,{wave:.25,f:mf(83),dur:.07,g:.1});tone(c,o,t+.09,{wave:.25,f:mf(76),dur:.12,g:.1});}});
Object.assign(LV,{tree_up:2.2,tree_down:2.4});
// 4段目（型の決め）：{who} があれば、決めの前にその子のテーマの頭の4音（OUGI の motif）
{const capBase=SEFN('tree_cap');const capSE=SE.find(x=>x.id==='tree_cap');capSE.dur=1.7;capSE.fn=(c,o,t,p)=>{const w=p&&p.who&&OUGI[String(p.who).toLowerCase()];
 if(!w){capBase(c,o,t,p);return;}w.m.forEach((n,i)=>wLead(c,o,t+i*.08,mf(n),.1,w.lt));capBase(c,o,t+.34,p);};}

// ---------- v0.25（2026-11-20）：勝ち曲の残り6人・フルオート周回の曲。正本：revremit-audio-list.md 13-1・17章 ----------
Object.assign(JINGLES,{
 // SORA：テーマの頭＝起動音の旋律（A マイナー）→ そらが明るく続けた所 → C で決める。ベル
 win_sora:winJ([[0,69,4],[4,72,4],[8,76,4],[12,74,2],[14,72,2],[16,76,2],[18,79,2],[20,84,4]],.09,'pulse',[60,64,67],84,{kick:[0,8,16],bells:true}),
 // KAEDE：同じ音を2回踏んで b5 を通って駆けあがる（E のブルース）→ E の長調で押し切る
 win_kaede:winJ([[0,64,4],[4,64,2],[6,67,2],[8,69,2],[10,70,2],[12,71,2],[14,74,2],[16,76,4],[20,79,2],[22,83,2]],.085,'saw',[64,68,71],88,{kick:[0,4,8,12,16,20],echo:true}),
 // RIN：言いかけて止める頭（G マイナー・はねる）→ 間をおいて G の長調で静かに決める
 win_rin:winJ([[0,62,2],[2,67,2],[4,70,3],[7,69,1],[8,67,4],[16,71,2],[18,74,2],[20,79,4]],.1,'organ',[55,59,62],79,{kick:[0,16]}),
 // LUNA：6度の大きな跳躍と長い音 → Eb で星がまたたく
 win_luna:winJ([[0,70,4],[4,79,6],[10,77,2],[12,75,4],[16,82,4],[20,87,4]],.1,'pulse',[63,67,70],87,{bells:true,arp:true}),
 // KURO：はずむスタッカートと半音の「おっと」→ わざと一度はずして、G の長調で「なーんてね」
 win_kuro:winJ([[0,67,1],[2,67,1],[4,70,2],[6,74,2],[8,73,1],[9,74,3],[14,61,2],[16,74,2],[18,78,2],[20,79,4]],.09,'pulse',[55,59,62],79,{kick:[0,4,16,20],echo:true}),
 // MIO：琉球の音階で上がって正確に下りる → C で決める（すべる音）
 win_mio:winJ([[0,64,2],[2,65,2],[4,67,4],[8,71,4],[12,72,2],[14,76,2],[16,77,2],[18,79,2],[20,83,2],[22,84,2]],.1,'pulse',[60,64,67],84,{kick:[0,8,16],arp:true}),
});
Object.assign(LVJ,{win_sora:1,win_kaede:1,win_rin:1,win_luna:1,win_kuro:1,win_mio:1});
Object.assign(OUGI,{}); // 奥義の6人ぶんは β のあと
// フルオート周回：ゆったりした長いループ（新しいメロディ）
const V25={"farm":{"bpm":84,"dr":"half","soft":true,"lead":"soft","ep":true,"bells":true,"ch":["Bb","Gm","Eb","F","Bb","Gm","Cm","F","Eb","F","Dm","Gm","Eb","F","Bb","Bb"],"ld":[[[0,77,6],[6,74,2],[12,75,2],[14,77,2]],[[0,79,8]],[[0,82,6],[6,79,2],[12,77,2],[14,75,2]],[[0,72,12]],[[0,77,6],[6,74,2],[12,82,2],[14,84,2]],[[0,86,8]],[[0,87,4],[4,84,4],[8,82,4],[12,79,4]],[[0,81,12]],[[0,79,4],[4,82,4],[8,87,8]],[[0,89,6],[6,87,2],[8,84,8]],[[0,86,4],[4,89,4],[8,81,8]],[[0,82,12]],[[0,79,4],[4,82,4],[8,87,6],[14,86,2]],[[0,84,4],[4,81,4],[8,77,8]],[[0,74,6],[6,77,2],[8,82,8]],[[0,82,16]]]}};SONGS.farm=V25.farm;BGM.farm={s:'farm'};
let FARMON=false;

// ---------- v0.26（2026-11-24）：MT と AT の差（design 14-3）。正本：revremit-audio-list.md 18章 ----------
SE.push(
// MT のパーフェクト（画面が一瞬止まる所）：「パキッ」と割れる一撃＋低い「ドン」＋金属の短い鳴り。shift_perfect より強く・短く（0.35秒）。
// {n:連続の数}＝PERFECT ×n：2つ目から半音2つずつ高く、3つ目から高い重ね、4つ目から和音（最大 ×5）
{id:'perfect_kime',name:'MT のパーフェクト（画面が止まる「キメ」。{n:1〜5}＝連続で高く）',dur:.5,fn:(c,o,t,p)=>{const n=Math.max(1,Math.min(5,(p&&p.n)||1)),k=(n-1)*2,m=84+k;
 nz(c,o,t,{ft:'highpass',f:3500,dur:.035,g:.55});tone(c,o,t,{type:'square',f:mf(m+12),dur:.03,g:.12});
 tone(c,o,t,{f:150,f2:45,dur:.16,g:.85});nz(c,o,t,{ft:'lowpass',f:1800,dur:.06,g:.4});
 tone(c,o,t+.01,{type:'triangle',f:mf(m),dur:.32,g:.16});tone(c,o,t+.01,{f:mf(m)*2.76,dur:.14,g:.05});tone(c,o,t+.01,{wave:.25,f:mf(m+7),dur:.07,g:.1});
 if(n>=3)tone(c,o,t+.03,{f:mf(m+19),dur:.25,g:.05});
 if(n>=4)[0,4,7].forEach(d=>tone(c,o,t+.02,{wave:.25,f:mf(m+12+d),dur:.18,g:.05}));
 if(n>=5)nz(c,o,t+.02,{ft:'highpass',f:6000,f2:9000,dur:.3,g:.12});}},
// AT の自動シフト：小さく気持ちよい機械の「カチッ」（ラッチの2段）＋ギアが入る短い上がり音
{id:'at_shift',name:'AT の自動シフト（「カチッ」）',dur:.2,fn:(c,o,t)=>{nz(c,o,t,{ft:'highpass',f:5000,dur:.012,g:.35});tone(c,o,t,{type:'triangle',f:2400,dur:.02,g:.08});
 nz(c,o,t+.035,{ft:'bandpass',f:2600,q:2,dur:.02,g:.3});tone(c,o,t+.035,{type:'triangle',f:1700,dur:.03,g:.1});tone(c,o,t+.05,{wave:.25,f:mf(88),dur:.05,g:.06});}},
// AT の自動シフトダウン：低めの「カコン」＋回転が上がる短いうなり（パーキングより軽い）
{id:'at_down',name:'AT の自動シフトダウン（「カコン」）',dur:.35,fn:(c,o,t)=>{nz(c,o,t,{ft:'bandpass',f:1200,q:2,dur:.025,g:.35});tone(c,o,t,{type:'triangle',f:900,dur:.03,g:.1});
 nz(c,o,t+.05,{ft:'bandpass',f:800,q:2,dur:.03,g:.3});tone(c,o,t+.05,{type:'triangle',f:600,dur:.04,g:.1});tone(c,o,t+.06,{type:'sawtooth',f:90,f2:150,dur:.2,g:.1,a:.02,lp:900});}},
// ドライブモード：エコ＝やわらかく下りる2音と息を吐くような風（手数）／スポーツ＝低いうなりが上がって2音が上がる（火力）
{id:'drive_eco',name:'AT のドライブモード：エコ',dur:.45,fn:(c,o,t)=>{click(c,o,t,.25);tone(c,o,t+.03,{f:mf(84),dur:.18,g:.1});tone(c,o,t+.13,{f:mf(79),dur:.28,g:.1});nz(c,o,t+.05,{f:1800,f2:800,dur:.3,g:.06,a:.05,q:.6});}},
{id:'drive_sport',name:'AT のドライブモード：スポーツ',dur:.45,fn:(c,o,t)=>{click(c,o,t,.35);tone(c,o,t,{type:'sawtooth',f:80,f2:160,dur:.25,g:.12,a:.03,lp:1000});
 tone(c,o,t+.08,{wave:.25,f:mf(81),dur:.07,g:.13});tone(c,o,t+.15,{wave:.25,f:mf(88),dur:.18,g:.14,hold:.05});nz(c,o,t+.12,{ft:'highpass',f:4000,dur:.05,g:.15});}},
);
Object.assign(LV,{perfect_kime:1.3,at_shift:1.1,at_down:1.8,drive_eco:2.4,drive_sport:1.4});

// ---------- v0.27（2026-11-24）：パーフェクト連続が切れた（design 14-3）。正本：revremit-audio-list.md 18章 ----------
// perfect_kime と対：同じ金属の鳴り（同じ高さ）から2音でやわらかく下がり、息が抜けるように小さく消える。割れ音・ブザー・不協和音なし。
// {n:切れたときの連続の数}＝その数のキメの高さから下がる（×2 で切れた→キメ×2 の高さから）。0.4秒・キメより小さめ
SE.push({id:'perfect_break',name:'パーフェクト連続が切れた（「PERFECT ×n」の字が小さく消える所。{n}＝切れた連続の数）',dur:.55,fn:(c,o,t,p)=>{const n=Math.max(2,Math.min(5,(p&&p.n)||2)),m=84+(n-1)*2;
 tone(c,o,t,{type:'triangle',f:mf(m),dur:.12,g:.11});tone(c,o,t,{f:mf(m)*2.76,dur:.06,g:.025});
 tone(c,o,t+.1,{type:'triangle',f:mf(m-5),f2:mf(m-7),dur:.3,g:.09,a:.01});
 tone(c,o,t+.1,{f:mf(m-17),f2:mf(m-19),dur:.28,g:.05});
 nz(c,o,t+.08,{f:2400,f2:700,dur:.32,g:.05,a:.04,q:.7});}});
Object.assign(LV,{perfect_break:2.6});

// ---------- v0.28（2026-11-24）：★虎雪 15:13 SORA・RIN・LUNA・KURO の戦い方の作り直し（design 16・17・19・20章・21-4）。正本：revremit-audio-list.md 19章 ----------
// SORA＝音色のスタック（色ごとの高さ：赤 C5 → 青 E5 → 緑 G5 と上がる＝「上り」がそのまま上がる音・白＝休符の小さな「チッ」）
const SORA_C={r:72,b:76,g:79,w:84};
const soraNote=(c,o,t,col,g)=>{const m=SORA_C[col]||72;g=(g||1)*({r:1,b:2,g:1.4,w:1.5}[col]||1);
 if(col==='r'){tone(c,o,t,{wave:.25,f:mf(m),dur:.12,g:.16*g});tone(c,o,t,{f:150,f2:70,dur:.06,g:.3*g});nz(c,o,t,{ft:'highpass',f:4000,dur:.02,g:.15*g});}
 else if(col==='b'){tone(c,o,t,{f:mf(m),dur:.35,g:.12*g});tone(c,o,t,{f:mf(m)*2.76,dur:.12,g:.03*g});tone(c,o,t,{wave:.125,f:mf(m+12),dur:.05,g:.05*g});}
 else if(col==='g'){tone(c,o,t,{type:'triangle',f:mf(m),dur:.3,g:.16*g,a:.01});tone(c,o,t,{f:mf(m-12),dur:.2,g:.06*g});}
 else{click(c,o,t,.15*g);tone(c,o,t+.01,{f:mf(m),dur:.08,g:.05*g});}};
SE.push(
{id:'sora_note',name:'SORA：音符を置いた（{color:r|b|g|w}＝赤・青・緑・白）',dur:.4,fn:(c,o,t,p)=>soraNote(c,o,t,(p&&p.color)||'r')},
// 並びの札が出た：強音（同じ色が3つ）＝その色を3つ速く重ねてアクセント／上り（赤→青→緑）＝3音で上がって光る
{id:'sora_strong',name:'SORA：「強音」の札（{color}）',dur:.6,fn:(c,o,t,p)=>{const col=(p&&p.color)||'r',m=SORA_C[col];[0,.06,.12].forEach((d,i)=>soraNote(c,o,t+d,col,.8+i*.15));
 tone(c,o,t+.2,{f:120,f2:50,dur:.18,g:.6});[0,12].forEach(d=>tone(c,o,t+.2,{wave:.25,f:mf(m+d),dur:.25,g:.1,hold:.06}));nz(c,o,t+.2,{ft:'highpass',f:5000,dur:.15,g:.12});}},
{id:'sora_rise',name:'SORA：「上り」の札（赤→青→緑）',dur:.8,fn:(c,o,t)=>{['r','b','g'].forEach((col,i)=>soraNote(c,o,t+i*.08,col));
 nz(c,o,t+.1,{f:1200,f2:7000,dur:.3,g:.12,a:.25,q:.8});[84,88,91].forEach((m,i)=>tone(c,o,t+.3+i*.04,{f:mf(m),dur:.45,g:.06}));tone(c,o,t+.3,{wave:.25,f:mf(96),dur:.3,g:.08});}},
// 締め：ドロップ・ザ・ビート（赤）＝溜めて低い「ドン」と落ちるベース／サビ（青）＝明るい和音の連打（n 回）／和音（緑）＝澄んだ和音と貫く高い「キーン」／ブルー・シンフォニー（白）＝3つを重ねる。{n}＝使った音符の数
{id:'sora_drop',name:'SORA：締め「ドロップ・ザ・ビート」（{n}＝赤の数）',dur:1.6,fn:(c,o,t,p)=>{const n=Math.max(1,Math.min(8,(p&&p.n)||3));
 nz(c,o,t,{f:500,f2:6000,dur:.3,g:.2,a:.28,q:.9});for(let k=0;k<6;k++)tone(c,o,t+k*.045,{wave:.25,f:mf(72+k*2),dur:.04,g:.06});const e=t+.32;
 tone(c,o,e,{f:110,f2:32,dur:.7,g:1});tone(c,o,e,{type:'sawtooth',f:mf(33),f2:mf(28),dur:.9,g:.16,lp:400});nz(c,o,e,{ft:'lowpass',f:3000,f2:200,dur:.5,g:.6});
 [57,60,64].forEach(m=>[-10,10].forEach(dt=>tone(c,o,e,{type:'sawtooth',f:mf(m),det:dt,dur:.9,g:.04+n*.004,a:.01,hold:.3,lp:2000})));
 if(n>=3)tone(c,o,e,{wave:.25,f:mf(81),dur:.5,g:.1,hold:.1});if(n>=6)nz(c,o,e,{ft:'highpass',f:6000,dur:.8,g:.12});}},
{id:'sora_sabi',name:'SORA：締め「サビ」（{n}＝青の数＝連打の数）',dur:1.8,fn:(c,o,t,p)=>{const n=Math.max(1,Math.min(8,(p&&p.n)||3)),ch=[[64,69,72,76],[65,69,72,77],[67,72,76,79],[69,72,76,81]];
 for(let k=0;k<n;k++){const d=t+k*.09,cd=ch[Math.min(3,k>>1)];cd.forEach(m=>tone(c,o,d,{wave:.25,f:mf(m+12),dur:.08,g:.035}));tone(c,o,d,{f:mf(cd[3]+12),dur:.2,g:.05});nz(c,o,d,{ft:'highpass',f:6000,dur:.03,g:.12});}
 const e=t+n*.09;[69,72,76,81].forEach(m=>tone(c,o,e,{type:'sawtooth',f:mf(m),dur:.8,g:.04,a:.01,hold:.25,lp:3000}));tone(c,o,e,{f:mf(93),dur:.7,g:.06});tone(c,o,e,{f:130,f2:45,dur:.25,g:.6});}},
{id:'sora_waon',name:'SORA：締め「和音」（{n}＝緑の数・防御をこえる）',dur:1.6,fn:(c,o,t,p)=>{const n=Math.max(1,Math.min(8,(p&&p.n)||3)),N=[67,71,74,79,83,86,91,95].slice(0,Math.max(3,n));
 N.forEach((m,i)=>{tone(c,o,t+i*.025,{type:'triangle',f:mf(m),dur:1.1,g:.07,a:.01,hold:.3});tone(c,o,t+i*.025,{f:mf(m)*2.76,dur:.3,g:.015});});
 tone(c,o,t,{f:100,f2:45,dur:.3,g:.6});tone(c,o,t+.05,{f:mf(103),dur:.6,g:.035});nz(c,o,t+.05,{ft:'highpass',f:7000,f2:3500,dur:.25,g:.15,a:.01});tone(c,o,t+.05,{type:'square',f:mf(91),f2:mf(98),dur:.15,g:.03});}},
{id:'sora_blue',name:'SORA：ブルー・シンフォニー（3つの締めを重ねる）',dur:2.2,fn:(c,o,t)=>{SEFN('sora_drop')(c,o,t,{n:3});SEFN('sora_sabi')(c,o,t+.35,{n:3});SEFN('sora_waon')(c,o,t+.7,{n:3});
 [81,85,88,93].forEach((m,i)=>tone(c,o,t+.9+i*.06,{f:mf(m),dur:1,g:.05}));}},
);
// RIN＝弓と駒（G マイナー）。弓は間合いで音の長さが変わる（遠いほど長く高い風切り）。駒の昇格は段ごとに上がる
SE.push(
{id:'rin_bow',name:'RIN：弓を射た（{range:0〜3}＝間合い。遠いほど長い風切り）',dur:.8,fn:(c,o,t,p)=>{const r=Math.max(0,Math.min(3,(p&&p.range)!=null?p.range:2)),L=.12+r*.12;
 tone(c,o,t,{type:'triangle',f:196,dur:.25,g:.26});tone(c,o,t,{f:392,dur:.12,g:.06});nz(c,o,t,{ft:'highpass',f:3500,dur:.025,g:.25});
 nz(c,o,t+.02,{f:2000+r*600,f2:5000+r*800,dur:L,g:.16,a:.02,q:2.2});tone(c,o,t+.02,{f:mf(86+r),f2:mf(84+r),dur:L,g:.012+r*.006});
 nz(c,o,t+.02+L,{ft:'lowpass',f:1500,dur:.05,g:.3});tone(c,o,t+.02+L,{f:160,f2:90,dur:.06,g:.25});}},
{id:'rin_first',name:'RIN：先制の矢（間合い 3・戦闘の最初）',dur:1,fn:(c,o,t)=>{[74,79].forEach((m,i)=>tone(c,o,t+i*.09,{type:'sawtooth',f:mf(m),dur:.12,g:.06,lp:2400}));
 SEFN('rin_bow')(c,o,t+.2,{range:3});tone(c,o,t+.7,{f:mf(91),dur:.3,g:.04});}},
{id:'rin_leap',name:'RIN：ナイトの跳び矢（番のはじめ・先に刺さる）',dur:.9,fn:(c,o,t)=>{tone(c,o,t,{wave:.25,f:mf(67),f2:mf(79),dur:.12,g:.1,lin:true});tone(c,o,t+.12,{wave:.25,f:mf(83),dur:.06,g:.08});
 nz(c,o,t+.05,{ft:'lowpass',f:900,dur:.04,g:.25});SEFN('rin_bow')(c,o,t+.18,{range:2});}},
// 昇格：盤に駒を置く木の「コトッ」→ 段ごとに上がる音（ルーク2音・ビショップ3音・ナイト3音で跳ぶ・クイーンは和音ときらめき）
{id:'rin_promote',name:'RIN：駒が昇格した（{lv:1〜4}＝ルーク・ビショップ・ナイト・クイーン）',dur:1.3,fn:(c,o,t,p)=>{const lv=Math.max(1,Math.min(4,(p&&p.lv)||1));
 tone(c,o,t,{type:'triangle',f:900,dur:.04,g:.14});tone(c,o,t,{f:240,f2:160,dur:.07,g:.3});nz(c,o,t,{ft:'bandpass',f:1500,q:3,dur:.03,g:.2});
 const S=[[67,74],[67,71,74],[67,74,79],[67,71,74,79]][lv-1],k=[0,2,5,7][lv-1];
 S.forEach((m,i)=>tone(c,o,t+.08+i*.07,{type:'sawtooth',f:mf(m+k),dur:.14,g:.07,lp:2600}));const e=t+.08+S.length*.07;
 tone(c,o,e,{type:'sawtooth',f:mf(S[S.length-1]+k+12),dur:.35+lv*.08,g:.05,hold:.1,lp:3000});tone(c,o,e,{f:mf(S[S.length-1]+k+12),dur:.4,g:.05});
 if(lv===4){[67,71,74].forEach(m=>[-8,8].forEach(dt=>tone(c,o,e,{type:'sawtooth',f:mf(m+k),det:dt,dur:.8,g:.03,a:.01,hold:.3,lp:2600})));for(let i=0;i<5;i++)tone(c,o,e+.05+i*.05,{f:mf(91+k+[0,4,7,12,16][i]),dur:.4,g:.03});}}},
{id:'rin_demote',name:'RIN：駒の段が下がった・消えた',dur:.4,fn:(c,o,t)=>{tone(c,o,t,{type:'triangle',f:700,dur:.03,g:.1});tone(c,o,t+.05,{wave:.5,f:mf(74),dur:.08,g:.06});tone(c,o,t+.13,{wave:.5,f:mf(67),dur:.14,g:.06});}},
// クイーンズ・オーダー：号令のブラス → 駒の段だけ重なる（{lv:0〜4}）
{id:'rin_order',name:'RIN：クイーンズ・オーダー（{lv:0〜4}＝場の駒）',dur:1.8,fn:(c,o,t,p)=>{const lv=Math.max(0,Math.min(4,(p&&p.lv)||0));
 [[0,67],[.12,67],[.24,74],[.48,79]].forEach(([d,m],i)=>{tone(c,o,t+d,{type:'sawtooth',f:mf(m),dur:i===3?.5:.1,g:.09,a:.01,hold:i===3?.2:0,lp:2400});tone(c,o,t+d,{wave:.25,f:mf(m),det:6,dur:i===3?.5:.1,g:.06});});
 const e=t+.5;tone(c,o,e,{f:110,f2:40,dur:.4,g:.8});nz(c,o,e,{f:1500,dur:.3,g:.35,q:.6});
 [55,59,62,67,71].slice(0,1+lv).forEach(m=>[-8,8].forEach(dt=>tone(c,o,e,{type:'sawtooth',f:mf(m+12),det:dt,dur:1.1,g:.035,a:.02,hold:.4,lp:2600})));
 if(lv>=4)for(let i=0;i<8;i++)tone(c,o,e+.1+i*.05,{f:mf(91+[0,4,7,12][i%4]),dur:.35,g:.03});}},
);
// LUNA＝月の満ち欠け＋星座（Eb メジャー）。星はマスごとに高さ（上の段ほど高い）
const LUNA_SC=[75,77,79,82,84,87,89,91,94];
const lunaCell=n=>{n=Math.max(1,Math.min(9,n|0||5));const row=Math.floor((n-1)/3),col=(n-1)%3;return LUNA_SC[(2-row)*3+col];};
SE.push(
{id:'luna_moon',name:'LUNA：月が変わった（{phase:0〜3}＝新月・三日月・半月・満月）',dur:1.6,fn:(c,o,t,p)=>{const ph=Math.max(0,Math.min(3,(p&&p.phase)||0));
 if(ph===0){tone(c,o,t,{f:mf(51),dur:1.1,g:.12,a:.3,hold:.3});tone(c,o,t+.1,{type:'triangle',f:mf(70),f2:mf(63),dur:.6,g:.05,a:.05});nz(c,o,t,{ft:'lowpass',f:500,dur:.9,g:.06,a:.3});return;}
 const S=[[75,79],[75,79,82],[75,79,82,87]][ph-1];S.forEach((m,i)=>{tone(c,o,t+i*.09,{f:mf(m+12),dur:.7,g:.06});tone(c,o,t+i*.09,{f:mf(m+12)*2.76,dur:.2,g:.012});});
 if(ph===3){[63,67,70,75].forEach(m=>[-6,6].forEach(dt=>tone(c,o,t+.3,{type:'sawtooth',f:mf(m),det:dt,dur:1.2,g:.03,a:.35,hold:.4,lp:2200})));nz(c,o,t+.2,{ft:'highpass',f:5000,f2:9000,dur:1,g:.07,a:.4});tone(c,o,t+.4,{f:mf(99),dur:.9,g:.05});}}},
{id:'luna_star',name:'LUNA：星が灯った（{cell:1〜9}＝マス。上の段ほど高い）',dur:.6,fn:(c,o,t,p)=>{const m=lunaCell(p&&p.cell);tone(c,o,t,{f:mf(m+12),dur:.5,g:.1});tone(c,o,t,{f:mf(m+12)*2.76,dur:.18,g:.025});tone(c,o,t+.03,{f:mf(m+24),dur:.25,g:.025});nz(c,o,t,{ft:'highpass',f:8000,dur:.05,g:.06});}},
{id:'luna_line',name:'LUNA：直線がそろった＝流れ星（{full:true}＝満月）',dur:1.2,fn:(c,o,t,p)=>{const fm=p&&p.full;for(let k=0;k<9;k++){tone(c,o,t+k*.04,{f:mf(98-k*1.5),dur:.3,g:.05-k*.003});}
 nz(c,o,t,{ft:'highpass',f:7000,f2:2500,dur:.45,g:.1,a:.05});const e=t+.38;tone(c,o,e,{f:140,f2:50,dur:.2,g:.6});nz(c,o,e,{ft:'highpass',f:3000,dur:.04,g:.3});tone(c,o,e,{f:mf(87),dur:.6,g:.06});
 if(fm){tone(c,o,e,{f:mf(99),dur:.7,g:.05});[75,79,82].forEach(m=>tone(c,o,e,{type:'sawtooth',f:mf(m),dur:.6,g:.03,a:.01,hold:.15,lp:2400}));}}},
{id:'luna_tri',name:'LUNA：三角がそろった＝守り（{full:true}＝満月）',dur:1,fn:(c,o,t,p)=>{const fm=p&&p.full;[75,82,87].forEach((m,i)=>tone(c,o,t+i*.07,{type:'triangle',f:mf(m+12),dur:.5,g:.09}));
 tone(c,o,t+.22,{f:110,f2:60,dur:.25,g:.5});tone(c,o,t+.22,{type:'triangle',f:620,dur:.35,g:.1});tone(c,o,t+.22,{type:'triangle',f:930,dur:.3,g:.07});if(fm)tone(c,o,t+.25,{f:mf(99),dur:.6,g:.05});}},
{id:'luna_full',name:'LUNA：星座の完成（9つ。{full:true}＝満月）',dur:2.6,fn:(c,o,t,p)=>{const fm=p&&p.full;[1,2,3,6,9,8,7,4,5].forEach((n,i)=>{const m=lunaCell(n);tone(c,o,t+i*.06,{f:mf(m+12),dur:.6,g:.06});tone(c,o,t+i*.06,{f:mf(m+12)*2.76,dur:.15,g:.015});});
 const e=t+.6;tone(c,o,e,{f:120,f2:35,dur:.6,g:.95});nz(c,o,e,{ft:'lowpass',f:3500,f2:300,dur:.6,g:.6});nz(c,o,e,{ft:'highpass',f:5000,f2:9000,dur:1.6,g:.1,a:.05});
 [63,67,70,75,79].forEach(m=>[-8,8].forEach(dt=>tone(c,o,e,{type:'sawtooth',f:mf(m),det:dt,dur:1.8,g:.035,a:.02,hold:.7,lp:2600})));tone(c,o,e,{wave:.25,f:mf(87),dur:1.4,g:.12,hold:.5});
 for(let k=0;k<12;k++)tone(c,o,e+.15+k*.06,{f:mf(LUNA_SC[k%9]+24),dur:.4,g:.025});if(fm){tone(c,o,e,{f:mf(99),dur:1.4,g:.06});tone(c,o,e,{f:mf(51),dur:1.4,g:.15,a:.05,hold:.5});}}},
);
// KURO＝心拍とグリッチ（G マイナー）。心拍はエンジン音のかわり（AUDIO.kuroHeart(bpm) で回す・エンジンのつまみ）
SE.push(
{id:'kuro_beat',name:'KURO：心拍1つ（{bpm:60〜200}。速いほど強く、180 から危ない高い音）',dur:.5,fn:(c,o,t,p)=>{const b=Math.max(40,Math.min(220,(p&&p.bpm)||80)),k=Math.max(0,Math.min(1,(b-60)/140)),g=.45+k*.4;
 tone(c,o,t,{f:68+k*12,f2:42,dur:.15,g});tone(c,o,t+.12-k*.04,{f:60+k*10,f2:40,dur:.16,g:g*.7});if(k>.45)nz(c,o,t,{ft:'lowpass',f:300+k*500,dur:.08,g:.1*k});
 if(b>=180)tone(c,o,t,{f:1760,dur:.18,g:.02+(b-180)*.0015,hold:.08});}},
{id:'kuro_glitch_add',name:'KURO：グリッチが貯まった（{n:1〜10}＝今の数。上がるほど高く・10 で満タン）',dur:.5,fn:(c,o,t,p)=>{const n=Math.max(1,Math.min(15,(p&&p.n)||1)),r=rng(n*13+5),m=67+Math.min(n,10)*2;
 for(let k=0;k<3+Math.min(n,10)/2;k++){tone(c,o,t+k*.025,{type:'square',f:mf(m+[0,12,7,3][k%4])*(1+(r()-.5)*.04),dur:.02,g:.05});}
 nz(c,o,t,{f:2000+n*300,dur:.04,g:.15,q:2});tone(c,o,t+.08,{wave:.125,f:mf(m+12),dur:.08,g:.07});
 if(n>=10){[0,3,7,12].forEach((d,i)=>tone(c,o,t+.12+i*.04,{wave:.25,f:mf(79+d),dur:.25,g:.035}));nz(c,o,t+.12,{ft:'highpass',f:6000,dur:.25,g:.045});}}},
{id:'kuro_glitch_use',name:'KURO：グリッチを使った（{n}＝使った数）',dur:.8,fn:(c,o,t,p)=>{const n=Math.max(1,Math.min(15,(p&&p.n)||3)),r=rng(n*7+1);
 tone(c,o,t,{type:'square',f:mf(79+n),f2:mf(55),dur:.18+n*.02,g:.06,lin:true});for(let k=0;k<n;k++)nz(c,o,t+k*.025,{f:4000-k*250,dur:.02,g:.14,q:3});
 tone(c,o,t+.05,{f:130,f2:45,dur:.2,g:.4+n*.03});if(r()<1)tone(c,o,t+.02,{type:'sawtooth',f:mf(43),dur:.25,g:.06,lp:900});}},
// 転倒（ほかの子のブローにあたる・ランはつづく）：タイヤがすべる → 自転車が倒れる金属の音 → チェーンがからから → グリッチがくずれて消える
{id:'kuro_fall',name:'KURO：転倒（心拍が上限をこえた。グリッチが全部 0）',dur:1.8,fn:(c,o,t)=>{nz(c,o,t,{f:2600,f2:1600,dur:.3,g:.25,a:.02,q:5});tone(c,o,t,{type:'sawtooth',f:1100,f2:800,dur:.28,g:.03,lp:3000});
 const e=t+.3;tone(c,o,e,{f:120,f2:45,dur:.3,g:.8});nz(c,o,e,{ft:'lowpass',f:2500,dur:.15,g:.5});const r=rng(9);
 for(let k=0;k<7;k++)tone(c,o,e+.02+r()*.35,{type:'triangle',f:1200+r()*2600,dur:.1,g:.07});for(let k=0;k<10;k++)nz(c,o,e+.25+k*.05,{f:3000,q:6,dur:.02,g:.12-k*.01});
 [79,75,70,67,62,58].forEach((m,i)=>tone(c,o,e+.35+i*.06,{type:'square',f:mf(m),dur:.05,g:.05}));tone(c,o,e+.75,{type:'sawtooth',f:mf(43),f2:mf(31),dur:.6,g:.07,lp:600});}},
// グリッチ・トリック（固有）：グリッチが渦を巻いて止まる → 一撃 → ルールを書きかえる「カチカチ」と上がる和音（{rule:1〜4}＝書きかえで最後の音が変わる）
{id:'kuro_trick',name:'KURO：グリッチ・トリック（{rule:1〜4}＝書きかえ）',dur:2.4,fn:(c,o,t,p)=>{const ru=Math.max(1,Math.min(4,(p&&p.rule)||1)),r=rng(44);
 for(let k=0;k<18;k++){const d=k*.035;tone(c,o,t+d,{type:'square',f:mf(55+k*2)*(1+(r()-.5)*.06),dur:.025,g:.05});if(k%3===0)nz(c,o,t+d,{f:1000+k*300,dur:.02,g:.12,q:2});}
 tone(c,o,t,{type:'sawtooth',f:mf(43),f2:mf(67),dur:.62,g:.07,a:.5,lp:1500});const e=t+.66;
 tone(c,o,e,{f:150,f2:30,dur:.6,g:1});nz(c,o,e,{ft:'lowpass',f:4000,f2:300,dur:.5,g:.7});click(c,o,e,.5);
 for(let k=0;k<6;k++){click(c,o,e+.35+k*.06,.2);tone(c,o,e+.35+k*.06,{type:'square',f:mf(79+k*2),dur:.03,g:.05});}
 const top=[79,82,84,86][ru-1];[67,70,74].forEach(m=>[-8,8].forEach(dt=>tone(c,o,e+.75,{type:'sawtooth',f:mf(m+12),det:dt,dur:1,g:.035,a:.02,hold:.35,lp:2600})));
 tone(c,o,e+.75,{wave:.25,f:mf(top+12),dur:.8,g:.12,hold:.25});tone(c,o,e+.8,{f:mf(top+24),dur:.6,g:.04});}},
);
Object.assign(LV,{sora_note:2.4,sora_strong:.75,sora_rise:2.2,sora_drop:.75,sora_sabi:1.3,sora_waon:1.4,sora_blue:.8,rin_bow:1,rin_first:1,rin_leap:1,rin_promote:2.2,rin_demote:3.5,rin_order:.9,
 luna_moon:2.4,luna_star:5,luna_line:.9,luna_tri:1.2,luna_full:.8,kuro_beat:1,kuro_glitch_add:4.5,kuro_glitch_use:1,kuro_fall:.8,kuro_trick:.7});

// ---------- v0.29（2026-11-27）：β のあとの組みこみ（窓口 11-27 07:38）。正本：revremit-audio-list.md 20章 ----------
// ①SORA〜MIO の6人にも、奥義のカットイン・ツリーの4段目のテーマの頭（OUGI）・ツリーの段の調（TREEKEY）・ツリーの曲（tree_その子＝テーマの静かな変奏）
Object.assign(OUGI,{sora:{m:[69,72,76,74],lt:'pulse',ch:[60,64,67],hi:84},kaede:{m:[64,64,67,69],lt:'saw',ch:[64,68,71],hi:83},rin:{m:[62,67,70,69],lt:'organ',ch:[55,59,62],hi:79},
 luna:{m:[70,79,77,75],lt:'pulse',ch:[63,67,70],hi:87},kuro:{m:[67,67,70,74],lt:'pulse',ch:[55,59,62],hi:79},mio:{m:[64,65,67,71],lt:'pulse',ch:[60,64,67],hi:84}});
Object.assign(TREEKEY,{sora:60,kaede:64,rin:55,luna:63,kuro:55,mio:60});
[['sora','theme_sora','bell'],['kaede','theme_kaede','pluck'],['rin','theme_rin','reed'],['luna','theme_luna','bell'],['kuro','theme_kuro','pluck'],['mio','theme_mio','soft']].forEach(([w,th,lt])=>{const t=SONGS[th];if(!t)return;
 SONGS['tree_'+w]={bpm:Math.round(t.bpm/2),dr:'half',soft:true,lead:lt,ep:true,bells:true,ch:t.ch.slice(0,8),ld:t.ld.slice(0,8)};BGM['tree_'+w]={s:'tree_'+w};});
// ②ボスの key → 曲（試作の sound.js の表と同じ形。新しいボスを足した）。AUDIO.bossBgm(key)
const BOSSBGM={boss1:'boss_zankou',boss2:'boss_byakuya',boss3:'boss_zerogou',zankou:'boss_zankou',byakuya:'boss_byakuya',zerogou:'boss_zerogou',
 kuuten:'boss_kuuten',sanka:'boss_sanka',miketsu:'boss_miketsu',muon:'boss_muon',zankyou:'boss_zankyou',hw_boss:'boss_zankyou',futou:'boss_futou',hb_boss:'boss_futou',zero:'boss_zero',kagesen:'boss_kagesen',ketsuban:'boss_ketsuban',itebosi:'boss_itebosi',uramen:'boss_uramen',shiosai:'boss_shiosai'};
// ③会話の行の音（text の key と行の番号 0 から＝screens.js の s.i と同じ）。AUDIO.cue(key, i) を行を出すたびに呼ぶだけ。表にない行は何もしない。
// 中身：[秒ずらし, 種類, 名前, 引数]。種類＝se／jingle／bgm／stop（bgmStop）／fn（AUDIO の関数を引数の配列で）。「起動音。白い光。」の行は今の screens.js の正規表現で鳴るので入れていない
const S=(id,p,d)=>[d||0,'se',id,p||{}],F=(fn,a,d)=>[d||0,'fn',fn,a||[]];
const CUES={
 // SORA（audio-list 9-2）
 join_sora:{2:[S('gate_boot',{part:'start'})],3:[S('gate_boot',{part:'melody'})],8:[S('gate_boot')]},
 sora_op:{7:[S('rod_swing',{form:'three'})]},
 sora_area1:{0:[S('amb_signal')]},sora_area2:{0:[S('amb_tire')]},sora_area3:{0:[F('bgmDuck',[1.5])]},
 sora_boss_pre:{0:[F('quiet',[.15,1.5])],7:[F('quiet',[.4])],10:[F('quiet',[1,.3]),S('rod_swing',{form:'three'})]},
 sora_boss_post:{0:[S('rod_swing'),F('engineMuffle',[false],.2),F('engineBurst',[900,2600],.3)]},
 boss3_pre_sora:{5:[S('sora_hum'),F('bgmDuck',[2.2,.08])]},
 sora_ed:{8:[[0,'stop'],S('gate_boot',{part:'start'},.3),S('gate_boot',{part:'melody'},2.3),[4.6,'bgm','ending']],19:[[0,'bgm','garage_sora']]},
 // KAEDE（10-2・10-5）
 kaede_op:{7:[S('turbo_swing')]},kaede_area1:{1:[S('amb_signal',{vol:.7})]},kaede_area3:{1:[S('amb_tire')]},
 kaede_boss_post:{0:[F('engineGhost',[false])]},boss3_phase_kaede:{1:[S('turbo_swing')]},
 // RIN
 rin_op:{6:[S('bow_draw'),S('bow_shot',{},.45)]},rin_area1:{0:[S('amb_horn',{vol:.6})]},
 rin_area3:{0:[S('num_tag'),S('num_tag',{miss:true},.25),S('num_tag',{},.5),S('num_tag',{miss:true},.75)]},
 rin_boss_pre:{0:[S('page_flip')],1:[S('num_tag'),S('num_tag',{miss:true},.25)],8:[S('page_flip'),S('page_flip',{},.3)]},
 rin_boss_post:{0:[0,1,2,3,4,5].map(k=>S('num_tag',{step:k},k*.22))},boss3_phase_rin:{1:[S('bow_draw'),S('bow_shot',{},.45)]},
 rin_ed:{24:[S('amb_horn')]},
 // LUNA
 luna_op:{7:[S('pendulum')]},luna_area3:{0:[S('star_freeze'),F('bgmDuck',[2.6,.25])]},luna_boss_pre:{0:[S('star_freeze'),F('bgmDuck',[2.6,.25])]},
 luna_boss_post:{0:[S('pendulum')],2:[S('shooting_star')]},boss3_phase_luna:{1:[S('shooting_star'),S('shooting_star',{},.35)]},
 // KURO
 join_kuro:{0:[S('kuro_glitch')],12:[F('quiet',[.08,.5])],13:[F('quiet',[1,1.2])]},kuro_op:{2:[S('heartbeat',{hp:1})]},
 kuro_area3:{0:[S('rev_swell')],1:[F('bgmDuck',[2,.35])],2:[F('bgmDuck',[2,.35])]},kuro_boss_pre:{0:[S('rev_swell')]},kuro_boss_post:{0:[S('flip_back')]},
 boss3_phase_kuro:{1:[S('kuro_glitch')]},
 // MIO
 mio_op:{1:[S('comm_open')],6:[S('belt_whip')]},mio_area1:{0:[S('amb_horn',{vol:.6})]},mio_area3:{0:[F('ambient',['wave',.25])]},
 mio_boss_pre:{0:[F('ambientVol',[.8])]},mio_boss_post:{0:[F('ambientStop',[3])]},boss3_phase_mio:{1:[S('belt_whip'),S('chain_up',{lv:6},.1)]},
 mio_ed:{5:[S('cup_set')],19:[S('mio_kit')]},
};

// ---------- v0.30（2026-11-27）：design 25章（窓口 11-27 08:01）。奥義18・港・高速・最後の夜 ZERO。正本：revremit-audio-list.md 21章 ----------
// ①曲：高速（battle_highway・map_highway・boss_zankyou）／港（battle_harbor・map_harbor・boss_futou）。どれも新しいメロディ（今の全曲と並びをくらべた）
const V30={"battle_highway": {"bpm": 174, "dr": "four", "lead": "saw", "arpHi": true, "arpG": 0.6, "ch": ["Bm", "G", "D", "A", "Bm", "G", "Em", "F#", "G", "A", "F#m", "Bm", "G", "A", "F#", "F#"], "ld": [[[0, 83, 6], [6, 85, 2], [8, 86, 8]], [[0, 81, 4], [4, 78, 4], [8, 76, 8]], [[0, 83, 6], [6, 85, 2], [8, 86, 4], [12, 90, 4]], [[0, 88, 12], [12, 85, 4]], [[0, 83, 6], [6, 85, 2], [8, 86, 8]], [[0, 91, 4], [4, 90, 4], [8, 88, 4], [12, 86, 4]], [[0, 85, 4], [4, 86, 4], [8, 88, 4], [12, 91, 4]], [[0, 90, 16]], [[0, 86, 4], [4, 88, 4], [8, 90, 8]], [[0, 88, 4], [4, 90, 4], [8, 93, 8]], [[0, 90, 4], [4, 88, 4], [8, 85, 8]], [[0, 86, 12], [12, 83, 4]], [[0, 91, 6], [6, 90, 2], [8, 88, 8]], [[0, 93, 6], [6, 91, 2], [8, 90, 8]], [[0, 88, 4], [4, 86, 4], [8, 85, 4], [12, 81, 4]], [[0, 78, 16]]]}, "boss_zankyou": {"bpm": 166, "dr": "boss", "enemy": true, "lead": "saw", "pass2": "double", "ch": ["F#m", "D", "E", "C#", "F#m", "D", "Bm", "C#", "D", "E", "C#m", "F#m", "D", "E", "C#", "C#"], "ld": [[[0, 78, 2], [2, 81, 2], [4, 85, 4], [8, 85, 2], [12, 85, 2]], [[0, 83, 2], [2, 81, 2], [4, 80, 4], [8, 80, 2], [12, 80, 2]], [[0, 78, 2], [2, 81, 2], [4, 85, 2], [6, 88, 2], [8, 90, 4], [12, 90, 2]], [[0, 88, 8], [8, 85, 4]], [[0, 78, 2], [2, 81, 2], [4, 85, 4], [8, 85, 2], [12, 85, 2]], [[0, 86, 2], [2, 85, 2], [4, 83, 4], [8, 83, 2], [12, 83, 2]], [[0, 86, 2], [2, 85, 2], [4, 83, 2], [6, 81, 2], [8, 80, 4], [12, 80, 2]], [[0, 78, 12]], [[0, 81, 4], [4, 86, 4], [8, 90, 4], [12, 90, 2]], [[0, 92, 4], [4, 88, 4], [8, 83, 4], [12, 83, 2]], [[0, 85, 4], [4, 88, 4], [8, 92, 4], [12, 92, 2]], [[0, 93, 8], [8, 90, 8]], [[0, 90, 2], [2, 88, 2], [4, 86, 4], [8, 86, 2], [12, 86, 2]], [[0, 88, 2], [2, 86, 2], [4, 85, 4], [8, 85, 2], [12, 85, 2]], [[0, 86, 2], [2, 85, 2], [4, 83, 2], [6, 80, 2], [8, 77, 4], [12, 80, 4]], [[0, 78, 16]]]}, "battle_harbor": {"bpm": 134, "dr": "break", "lead": "whistle", "bells": true, "ch": ["Dm", "C", "Bb", "A", "Dm", "C", "Bb", "C", "F", "C", "Dm", "A", "Bb", "C", "A", "Dm"], "ld": [[[0, 81, 3], [3, 86, 1], [4, 86, 2], [6, 88, 2], [8, 89, 4], [12, 88, 4]], [[0, 86, 3], [3, 84, 1], [4, 81, 4], [8, 79, 4], [12, 81, 4]], [[0, 82, 4], [4, 81, 4], [8, 79, 2], [10, 81, 2], [12, 82, 4]], [[0, 81, 12]], [[0, 81, 3], [3, 86, 1], [4, 86, 2], [6, 88, 2], [8, 89, 4], [12, 91, 4]], [[0, 93, 4], [4, 91, 4], [8, 88, 8]], [[0, 86, 4], [4, 84, 4], [8, 82, 4], [12, 79, 4]], [[0, 81, 8], [12, 84, 4]], [[0, 89, 4], [4, 88, 2], [6, 86, 2], [8, 84, 4], [12, 81, 4]], [[0, 88, 4], [4, 91, 4], [8, 84, 8]], [[0, 86, 4], [4, 89, 4], [8, 93, 4], [12, 89, 4]], [[0, 88, 8], [8, 85, 8]], [[0, 86, 3], [3, 88, 1], [4, 89, 4], [8, 91, 4], [12, 89, 4]], [[0, 88, 2], [2, 86, 2], [4, 84, 4], [8, 88, 8]], [[0, 89, 4], [4, 88, 4], [8, 86, 4], [12, 85, 4]], [[0, 86, 16]]]}, "boss_futou": {"bpm": 150, "dr": "boss", "enemy": true, "lead": "brass", "waves": true, "horn": true, "pass2": "double", "ch": ["Dm", "Dm", "Bb", "A", "Dm", "Gm", "C", "A", "Bb", "C", "Dm", "A", "Gm", "Bb", "A", "A"], "ld": [[[0, 74, 8], [8, 81, 8]], [[0, 77, 4], [4, 76, 4], [8, 74, 8]], [[0, 82, 8], [8, 81, 4], [12, 79, 4]], [[0, 81, 16]], [[0, 86, 4], [4, 84, 4], [8, 81, 8]], [[0, 82, 4], [4, 81, 4], [8, 79, 8]], [[0, 79, 4], [4, 81, 4], [8, 82, 4], [12, 84, 4]], [[0, 81, 12]], [[0, 77, 4], [4, 82, 4], [8, 86, 8]], [[0, 88, 4], [4, 84, 4], [8, 79, 8]], [[0, 77, 4], [4, 81, 4], [8, 86, 4], [12, 89, 4]], [[0, 88, 12]], [[0, 86, 4], [4, 82, 4], [8, 79, 8]], [[0, 89, 4], [4, 86, 4], [8, 82, 8]], [[0, 85, 4], [4, 88, 4], [8, 93, 4], [12, 91, 4]], [[0, 93, 16]]]}, "map_highway": {"bpm": 100, "dr": "half", "soft": true, "lead": "soft", "arpHi": true, "arpG": 0.7, "ep": true, "ch": ["Db", "Ab", "Bbm", "Gb", "Db", "Ab", "Gb", "Ab"], "ld": [[[0, 77, 4], [4, 80, 4], [8, 85, 8]], [[0, 84, 4], [4, 82, 4], [8, 80, 8]], [[0, 82, 4], [4, 85, 4], [8, 89, 8]], [[0, 87, 12]], [[0, 77, 4], [4, 80, 4], [8, 85, 6], [14, 87, 2]], [[0, 89, 4], [4, 87, 4], [8, 85, 8]], [[0, 82, 4], [4, 80, 4], [8, 78, 4], [12, 75, 4]], [[0, 80, 16]]]}, "map_harbor": {"bpm": 88, "dr": "half", "soft": true, "lead": "bell", "waves": true, "ch": ["Fm", "Db", "Eb", "C", "Fm", "Db", "Bbm", "C"], "ld": [[[0, 84, 8], [8, 80, 8]], [[0, 82, 4], [4, 80, 4], [8, 79, 8]], [[0, 77, 8], [8, 80, 4], [12, 84, 4]], [[0, 82, 16]], [[0, 84, 8], [8, 85, 4], [12, 84, 4]], [[0, 80, 8], [8, 77, 8]], [[0, 79, 4], [4, 80, 4], [8, 82, 4], [12, 79, 4]], [[0, 77, 16]]]}};
Object.keys(V30).forEach(id=>{SONGS[id]=V30[id];BGM[id]={s:id};});
// ②最後の夜 ZERO（boss_zero）：零号の曲の変奏を3段（わざとの変奏）。AUDIO.bgmPhase(2)／(3) で形が変わるたびに次の段へ（次の小節から）
//   1段目＝零号の半音のリフのまま重く・グリッチ／2段目＝4度上・キック倍・10人のテーマの頭が少しずつ顔を出す／3段目＝夜明け：同じリフを A の長調にして、シリーズのフレーズで開く
{const Z=SONGS.boss_zerogou,maj=m=>{const p=((m%12)+12)%12;return [0,5,7].includes(p)?m+1:m;};
 const ld1=Z.ld.map(b=>b.map(x=>x.slice()));
 SONGS.zero1=Object.assign({},Z,{bpm:176,lead:'saw',pass2:null,ld:ld1});
 SONGS.zero2=Object.assign({},Z,{bpm:176,lead:'brass',pass2:'double',dr:'boss',ch:Z.ch.map(c=>({Am:'Dm',F:'Bb',E:'A',Dm:'Gm',Gm:'C',G:'C'}[c]||c)),
  ld:ld1.map(b=>b.map(([s,m,l])=>[s,m+5,l])),cameo:true});
 const SERIES=[[0,81,4],[4,84,4],[8,88,8]];
 SONGS.zero3=Object.assign({},Z,{bpm:176,dr:'drive',lead:'brass',bells:true,arpHi:true,arpG:.6,enemy:false,
  ch:Z.ch.map(c=>({Am:'A',F:'D',Dm:'D',E:'E',Gm:'E',G:'E'}[c]||c)),ld:ld1.map((b,i)=>i%8===7?SERIES:b.map(([s,m,l])=>[s,maj(m),l]))});
 BGM.boss_zero={s:'zero1',ph:['zero1','zero2','zero3'],glitch:true};}
// ZERO の2段目：4小節ごとに、10人のテーマの頭（OUGI の4音）を1人ずつ、遠く小さく
const CAMEO=['yuki','hina','momo','nana','sora','kaede','rin','luna','kuro','mio'];
// 埠頭：4小節ごとに霧笛（低い2音の「ボーー」）
function extraBar30(c,o,sg,i,T,b){if(sg.horn&&i%4===0){[[38,.07],[45,.05]].forEach(([m,g])=>tone(c,o,T,{type:'sawtooth',f:mf(m),dur:barDur(sg)*.8,g,a:.2,hold:barDur(sg)*.4,lp:600}));}
 if(sg.cameo&&i%4===2){const w=OUGI[CAMEO[Math.floor(b/4)%CAMEO.length]];if(w)w.m.forEach((n,k)=>tone(c,o,T+k*barDur(sg)/8,{f:mf(n+12),dur:.3,g:.035}));}}
// ③夜明けの勝ち（ZERO を倒した・1回目だけ）：低い響きから A の長調がゆっくり明るくひらき、遠い小鳥と鈴。そのまま ending へつなげる
Object.assign(JINGLES,{zero_dawn:{dur:7,fn:(c,o,t)=>{tone(c,o,t,{f:mf(33),dur:3,g:.3,a:1,hold:1});nz(c,o,t,{ft:'bandpass',f:500,f2:2000,dur:4,g:.08,a:2.5,q:.6});
 [[0,[57,61,64]],[1.6,[57,62,66]],[3.2,[57,61,64,69]]].forEach(([d,ch])=>ch.forEach(m=>[-7,7].forEach(dt=>tone(c,o,t+.6+d,{type:'sawtooth',f:mf(m),det:dt,dur:2.4,g:.035,a:.6,hold:.8,lp:2200}))));
 [[.6,69],[1.0,73],[1.4,76],[2.2,74],[2.6,73],[3.0,71],[3.8,76],[4.4,81]].forEach(([d,m],k)=>{tone(c,o,t+d,{wave:.25,f:mf(m+12),dur:k===7?2:.5,g:.12,hold:k===7?.6:.1});tone(c,o,t+d,{f:mf(m+24),dur:.8,g:.03});});
 const r=rng(5);for(let k=0;k<5;k++){const f=2600+r()*1400,d=3+r()*3;[0,.09,.2].forEach((x,i)=>tone(c,o,t+d+x,{f:f*(1+i*.06),f2:f*(1.15+i*.06),dur:.07,g:.04}));}
 for(let k=0;k<8;k++)tone(c,o,t+4.4+k*.12,{f:mf(93+[0,4,7,12][k%4]),dur:.8,g:.03});}}});
Object.assign(LVJ,{zero_dawn:1});
// ④港の環境音：波と遠い汽笛（ふつうのマス・AUDIO.weather(wx,{area:'harbor'})）／霧の港（埠頭の第2形態・港の霧のマス）
// ⑤奥義18（design 25-3）：ougi_hit（その子のテーマの音・type＝枝の順 1〜3）に枝の色を重ねる。守り・補助の奥義（余韻・道化・解析）は当たりの一撃なし
const OGX30={
 sora_kyouon:['sora',1,1,(c,o,t)=>{SEFN('sora_strong')(c,o,t,{color:'r'});SEFN('sora_drop')(c,o,t+.25,{n:6});}],
 sora_waon:['sora',2,1,(c,o,t)=>{SEFN('sora_rise')(c,o,t);SEFN('sora_waon')(c,o,t+.3,{n:7});}],
 sora_yoin:['sora',3,0,(c,o,t)=>{['w','w','w'].forEach((x,i)=>SEFN('sora_note')(c,o,t+i*.1,{color:x}));SEFN('card_guard')(c,o,t+.3);[79,84,88,91].forEach((m,i)=>tone(c,o,t+.35+i*.12,{f:mf(m),dur:1.4,g:.05,a:.05}));}],
 kaede_guren:['kaede',1,1,(c,o,t)=>{SEFN('red_enter')(c,o,t);SEFN('turbo_swing')(c,o,t+.15);}],
 kaede_haisui:['kaede',2,1,(c,o,t)=>{tone(c,o,t,{f:70,f2:35,dur:.5,g:.8});tone(c,o,t,{type:'sawtooth',f:mf(40),f2:mf(52),dur:.5,g:.1,lp:900});SEFN('turbo_swing')(c,o,t+.25);SEFN('card_attack_l')(c,o,t+.45);}],
 kaede_sotosen:['kaede',3,1,(c,o,t)=>{nz(c,o,t,{f:1500,f2:7000,dur:.25,g:.3,a:.02,q:1.5});SEFN('weak_hit')(c,o,t+.2);SEFN('turbo_swing')(c,o,t+.05);}],
 rin_yumi:['rin',1,1,(c,o,t)=>{[0,.14,.28].forEach((d,i)=>SEFN('rin_bow')(c,o,t+d,{range:3-i}));}],
 rin_koma:['rin',2,1,(c,o,t)=>{SEFN('rin_promote')(c,o,t,{lv:4});}],
 rin_kime:['rin',3,1,(c,o,t)=>{SEFN('rin_order')(c,o,t,{lv:4});}],
 luna_tsuki:['luna',1,1,(c,o,t)=>{SEFN('luna_moon')(c,o,t,{phase:3});}],
 luna_hoshi:['luna',2,1,(c,o,t)=>{[1,2,3,4,5,6,7,8,9].forEach((n,i)=>SEFN('luna_star')(c,o,t+i*.05,{cell:n}));}],
 luna_yozora:['luna',3,1,(c,o,t)=>{SEFN('luna_full')(c,o,t,{full:true});}],
 kuro_kodou:['kuro',1,1,(c,o,t)=>{[0,.32,.62].forEach(d=>SEFN('kuro_beat')(c,o,t+d,{bpm:190}));}],
 kuro_douke:['kuro',2,0,(c,o,t)=>{SEFN('kuro_trick')(c,o,t,{rule:4});}],
 kuro_denno:['kuro',3,1,(c,o,t)=>{SEFN('kuro_glitch_use')(c,o,t,{n:10});SEFN('guard_block')(c,o,t+.25);}],
 mio_saiteki:['mio',1,1,(c,o,t)=>{SEFN('belt_whip')(c,o,t);SEFN('chain_up')(c,o,t+.2,{lv:12});}],
 mio_kaiseki:['mio',2,0,(c,o,t)=>{SEFN('comm_open')(c,o,t);for(let k=0;k<8;k++)tone(c,o,t+.3+k*.06,{wave:.125,f:mf(84+[0,4,5,7,11][k%5]),dur:.05,g:.06});SEFN('card_guard')(c,o,t+.85);}],
 mio_kaigan:['mio',3,1,(c,o,t)=>{waveSwell(c,o,t,1.2,.25,rng(3));SEFN('belt_whip')(c,o,t+.3);SEFN('chain_up')(c,o,t+.5,{lv:9});}],
};
const OGCARD={s_og_kyouon:'sora_kyouon',s_og_waon:'sora_waon',s_og_yoin:'sora_yoin',k_og_guren:'kaede_guren',k_og_haisui:'kaede_haisui',k_og_sotosen:'kaede_sotosen',
 r_og_yumi:'rin_yumi',r_og_koma:'rin_koma',r_og_kime:'rin_kime',l_og_tsuki:'luna_tsuki',l_og_hoshi:'luna_hoshi',l_og_yozora:'luna_yozora',
 ku_og_kodou:'kuro_kodou',ku_og_douke:'kuro_douke',ku_og_denno:'kuro_denno',mi_og_saiteki:'mio_saiteki',mi_og_kaiseki:'mio_kaiseki',mi_og_kaigan:'mio_kaigan'};
Object.keys(OGX30).forEach(k=>{const [who,type,hit,fx]=OGX30[k];SE.push({id:'ougi_'+k,name:'奥義の効果音：ougi_'+k,dur:2.4,fn:(c,o,t)=>{if(hit)SEFN('ougi_hit')(c,o,t,{who,type});
 else{const O=OUGI[who];O.m.forEach((n,i)=>wLead(c,o,t+i*.07,mf(n+12),.12,O.lt));nz(c,o,t,{ft:'highpass',f:5000,f2:9000,dur:.8,g:.08,a:.05});}
 const g=c.createGain();g.gain.value=hit?.6:1;g.connect(o);fx(c,g,t+(hit?.05:.3));}});LV['ougi_'+k]=hit?1.2:1.1;});
Object.assign(LV,{ougi_sora_kyouon:.8,ougi_kaede_haisui:.9,ougi_luna_yozora:1,ougi_kuro_douke:.7,ougi_luna_hoshi:.9,ougi_kuro_kodou:.9,ougi_sora_waon:1});

// ---------- v0.31（2026-11-27）：港の話（text 38章）と最後の夜・ZERO の話（text 39章）の場面の音。正本：revremit-audio-list.md 22章（母艦 revremit_review\ にも） ----------
SE.push(
// 埠頭の第2形態「汽笛の霧」に変わった：大きな霧笛2つ（低い「ボーー」）＋白くかすむ風
{id:'futou_phase',name:'埠頭の第2形態「汽笛の霧」（霧笛が鳴って港が白くかすむ）',dur:3.6,fn:(c,o,t)=>{[[0,1],[1.4,.7]].forEach(([d,g])=>{[[mf(38),.14],[mf(45),.09],[mf(50),.04]].forEach(([f,gg])=>{tone(c,o,t+d,{type:'sawtooth',f,dur:1.6,g:gg*g,a:.15,hold:.9,lp:650});tone(c,o,t+d,{type:'sawtooth',f,det:8,dur:1.6,g:gg*.5*g,a:.15,hold:.9,lp:500});});});
 nz(c,o,t+.2,{ft:'bandpass',f:600,f2:2400,dur:2.8,g:.12,a:1.4,q:.5});nz(c,o,t+1,{ft:'highpass',f:5000,dur:2,g:.04,a:.8});}},
// 光が帰っていく（埠頭の後・ZERO のあと）：やわらかく上がるベルが遠ざかる
{id:'light_home',name:'光が帰っていく（記録が送り先へ）',dur:2.6,fn:(c,o,t,p)=>{const N=[76,79,83,86,88,91,95];N.forEach((m,i)=>{tone(c,o,t+i*.16,{f:mf(m),dur:1.1,g:.06-i*.005});tone(c,o,t+i*.16,{f:mf(m)*2.76,dur:.3,g:.012});});
 nz(c,o,t,{ft:'highpass',f:4000,f2:9000,dur:2.2,g:.05,a:.6});tone(c,o,t,{f:mf(52),dur:2,g:.06,a:.5,hold:.6});}},
// 最後の夜に初めて入る：筐体の枠が強く光る（低いうなりがふくらんで、高いきらめき）
{id:'frame_glow',name:'筐体の枠がいつもより強く光る（最後の夜のはじめ）',dur:2.4,fn:(c,o,t)=>{tone(c,o,t,{type:'sawtooth',f:mf(33),f2:mf(45),dur:1.6,g:.1,a:1.2,lp:900});nz(c,o,t,{ft:'bandpass',f:400,f2:4000,dur:1.6,g:.12,a:1.4,q:.7});
 [69,76,81,88].forEach((m,i)=>tone(c,o,t+1.4+i*.05,{f:mf(m+12),dur:.8,g:.05}));nz(c,o,t+1.4,{ft:'highpass',f:6000,dur:.6,g:.08});}},
// 光が集まってくる（零号のあと）：四方から細いきらめきが寄って、上がる風
{id:'light_gather',name:'帰り道のない光が集まってくる（零号のあと）',dur:2.6,fn:(c,o,t)=>{const r=rng(12);for(let k=0;k<18;k++){const d=k*.11,m=96-k*1.2;let n=o;if(c.createStereoPanner){n=c.createStereoPanner();n.pan.value=(k%2?1:-1)*(1-k/18);n.connect(o);}tone(c,n,t+d,{f:mf(m),dur:.35,g:.04});}
 nz(c,o,t,{f:3000,f2:600,dur:2.2,g:.14,a:1.8,q:.6});tone(c,o,t+.5,{type:'sawtooth',f:mf(40),dur:1.9,g:.06,a:1.4,lp:500});}},
// ZERO が立ち上がる：深い一撃と、剣・槍・盾のどれともつかないぶつかる和音
{id:'zero_rise',name:'ZERO の形が立ち上がる',dur:2.4,fn:(c,o,t)=>{tone(c,o,t,{f:80,f2:28,dur:1.2,g:1});nz(c,o,t,{ft:'lowpass',f:3000,f2:150,dur:1,g:.6});
 [45,46,52,57,58].forEach(m=>[-9,9].forEach(dt=>tone(c,o,t+.05,{type:'sawtooth',f:mf(m),det:dt,dur:1.9,g:.03,a:.1,hold:.8,lp:1800})));
 const r=rng(8);for(let k=0;k<8;k++)tone(c,o,t+.2+r()*1,{type:'square',f:200+r()*2600,dur:.03,g:.04});}},
// ZERO の形が変わる（ぐにゃりとゆがむ）：音程がうねって沈み、グリッチ
{id:'zero_morph',name:'ZERO の形が変わる（ぐにゃりとゆがむ）',dur:1.4,fn:(c,o,t)=>{const os=tone(c,o,t,{type:'sawtooth',f:mf(57),dur:1.1,g:.12,a:.05,hold:.6,lp:1600});os.frequency.linearRampToValueAtTime(mf(50),t+.35);os.frequency.linearRampToValueAtTime(mf(62),t+.7);os.frequency.linearRampToValueAtTime(mf(45),t+1.05);
 nz(c,o,t,{f:1500,f2:400,dur:1,g:.18,a:.2,q:1});const r=rng(21);for(let k=0;k<10;k++){const d=r()*1;nz(c,o,t+d,{f:1000+r()*4000,dur:.03,g:.14,q:2});}tone(c,o,t+1.05,{f:110,f2:40,dur:.3,g:.7});}},
// 借りた記録（{who}）：つかまえるグリッチ → その子のテーマの頭の4音を、ゆがめて（少し低く・こもって）

{id:'light_scatter',name:'ZERO がほどけ、光が四方へ散る',dur:2.6,fn:(c,o,t)=>{SEFN('enemy_down')(c,o,t);const K=['yuki','hina','momo','nana','sora','kaede','rin','luna','kuro','mio'];
 K.forEach((w,i)=>{const O=OUGI[w];let n=o;if(c.createStereoPanner){n=c.createStereoPanner();n.pan.value=Math.sin(i*1.3)*.9;n.connect(o);}tone(c,n,t+.3+i*.12,{f:mf(O.hi+12),dur:.8,g:.045});tone(c,n,t+.3+i*.12,{f:mf(O.hi+12)*2.76,dur:.2,g:.01});});
 nz(c,o,t+.3,{ft:'highpass',f:5000,f2:9000,dur:1.8,g:.06,a:.2});}},
// 空のふちが白くなりはじめる（ZERO の3つ目の形の前）
{id:'dawn_break',name:'空のふちが白くなりはじめる（夜明けの気配）',dur:2.6,fn:(c,o,t)=>{[57,64,69].forEach(m=>[-6,6].forEach(dt=>tone(c,o,t,{type:'sawtooth',f:mf(m),det:dt,dur:2.4,g:.025,a:1.4,hold:.4,lp:1800})));
 tone(c,o,t+1.2,{f:mf(93),dur:1.2,g:.04,a:.3});const f=3200;[0,.09,.2].forEach((x,i)=>tone(c,o,t+1.6+x,{f:f*(1+i*.06),f2:f*(1.15+i*.06),dur:.07,g:.04}));}},
);
Object.assign(LV,{futou_phase:1.8,light_home:2,frame_glow:2.2,light_gather:3,zero_rise:1.3,zero_morph:1.3,zero_borrow:2,light_scatter:3.5,dawn_break:3});
Object.assign(CUES,{
 // 港（text 38章）
 harbor_area:{0:[S('amb_horn',{vol:.6})]},
 harbor_boss_pre:{0:[F('quiet',[.6,1.2]),S('amb_horn',{vol:.5},.3)],1:[F('ambient',['harborfog',.3,2])],5:[F('quiet',[1,.4])]},
 harbor_boss_post:{0:[S('amb_horn')],1:[S('light_home'),F('ambientStop',[4],.6)]},
 // 最後の夜・ZERO（text 39章）
 night11_first:{0:[S('frame_glow')]},
 zero_link:{0:[S('rev_swell')],1:[S('light_gather')],3:[F('bgmDuck',[2.5,.15]),S('zero_rise')]},
 zero_phase2:{0:[S('zero_form',{n:2}),F('bgmPhase',[2])]},
 zero_phase3:{0:[S('dawn_break'),F('weather',['dawn',{boss:'zero'}])],2:[S('zero_form',{n:3}),F('bgmPhase',[3])]},
 zero_ed:{0:[[0,'stop'],S('light_scatter',{},.2)],1:[S('light_home')],3:[S('gate_boot',{part:'melody',rec:true})],6:[S('light_home')],7:[[0,'jingle','zero_dawn']],9:[[0,'bgm','ending']]},
});

// ---------- v0.32（2026-11-27）：design 26-1（窓口 09:15）。正本：revremit-audio-list.md 23章 ----------
SE.push(
// MIO：回転が帯の芯に入った（最適解の合図）。小さく澄んだ「キン」1つ
{id:'cvt_core',name:'MIO：回転が帯の芯に入った（CVT・最適解の合図）',dur:.5,fn:(c,o,t)=>{tone(c,o,t,{f:mf(96),dur:.4,g:.08});tone(c,o,t,{f:mf(96)*2.76,dur:.15,g:.02});tone(c,o,t,{type:'triangle',f:mf(84),dur:.08,g:.05});nz(c,o,t,{ft:'highpass',f:7000,dur:.03,g:.08});}},
// KAEDE：7500 以上で打った（焔紅葉の ×2 の合図）。ツインターボの「キューン」を高く・鋭く＋ブローオフ
{id:'turbine_hi',name:'KAEDE：タービン音の高い版（7500 以上・焔紅葉の ×2）',dur:.8,fn:(c,o,t)=>{[0,9].forEach(d=>tone(c,o,t,{f:3200+d*30,f2:11000+d*60,dur:.32,g:.05,a:.18}));
 tone(c,o,t,{type:'sawtooth',f:mf(64),f2:mf(76),dur:.3,g:.07,a:.15,lp:2600});nz(c,o,t+.3,{ft:'highpass',f:4500,f2:9000,dur:.3,g:.2,a:.01});tone(c,o,t+.32,{f:mf(100),dur:.3,g:.04});}},
);
Object.assign(LV,{cvt_core:4.5,turbine_hi:1.2});

// ---------- v0.33（2026-11-27）：design 26-5（窓口 11:40）。正本：revremit-audio-list.md 24章 ----------
SE.push(
// 嵐の夜：天候が変わった合図（風が巻いて、遠い雷が転がる。1.4秒）
{id:'storm_shift',name:'嵐の夜：天候が変わった（夜の顔）',dur:1.6,fn:(c,o,t)=>{nz(c,o,t,{ft:'bandpass',f:400,f2:1800,dur:.9,g:.3,a:.35,q:.7});nz(c,o,t+.2,{ft:'highpass',f:3000,f2:7000,dur:.6,g:.08,a:.2});
 tone(c,o,t+.45,{f:52,f2:36,dur:1.1,g:.4,a:.08});nz(c,o,t+.45,{ft:'lowpass',f:260,dur:1.1,g:.35,a:.1});tone(c,o,t+.05,{type:'triangle',f:mf(74),f2:mf(81),dur:.35,g:.05});}},
// ZERO の形が変わる：{n:1〜3}＝何番目の形か。ゆがむうねり → 一撃。形ごとに高さが上がる（2つ目 +5・3つ目 +10 半音。3つ目は明るい和音で開く）
{id:'zero_form',name:'ZERO の形が変わった（{n:1〜3}・形ごとに高く）',dur:1.6,fn:(c,o,t,p)=>{const n=Math.max(1,Math.min(3,(p&&p.n)||1)),k=(n-1)*5;
 const os=tone(c,o,t,{type:'sawtooth',f:mf(57+k),dur:1.1,g:.12,a:.05,hold:.6,lp:1600+n*400});os.frequency.linearRampToValueAtTime(mf(50+k),t+.35);os.frequency.linearRampToValueAtTime(mf(62+k),t+.7);os.frequency.linearRampToValueAtTime(mf(57+k),t+1.05);
 nz(c,o,t,{f:1500,f2:400,dur:1,g:.16,a:.2,q:1});const r=rng(21+n);if(n<3)for(let x=0;x<10;x++){nz(c,o,t+r(),{f:1000+r()*4000,dur:.03,g:.13,q:2});}
 tone(c,o,t+1.05,{f:110+n*15,f2:40,dur:.3,g:.7});const ch=n<3?[57,60,64]:[57,61,64,69];ch.forEach(m=>[-8,8].forEach(dt=>tone(c,o,t+1.05,{type:'sawtooth',f:mf(m+k),det:dt,dur:.6,g:.035,a:.01,hold:.2,lp:2600})));
 if(n===3)tone(c,o,t+1.1,{f:mf(93+k),dur:.6,g:.05});}},
// ZERO が記録を借りた（{who}）：つかまえるグリッチ 0.1秒 → その子の勝ち曲の頭1秒（design 26-5）。1秒で消える
{id:'zero_borrow',name:'ZERO が仲間の記録を借りた（{who}＝その子の勝ち曲の頭1秒）',dur:1.3,fn:(c,o,t,p)=>{const w=String((p&&p.who)||'yuki').toLowerCase(),J=JINGLES['win_'+w]||JINGLES.win_yuki;
 for(let k=0;k<5;k++)nz(c,o,t+k*.02,{f:4000-k*500,dur:.02,g:.14,q:3});const g=c.createGain();g.gain.setValueAtTime(1,t);g.gain.setValueAtTime(1,t+.95);g.gain.linearRampToValueAtTime(0,t+1.1);g.connect(o);J.fn(c,g,t+.1,{});}},
);
Object.assign(LV,{storm_shift:1.4,zero_form:1.3,zero_borrow:.8});

// ---------- v0.37（2026-11-27）：高速と ZERO の絵の前の音（窓口 14:30）。正本：revremit-audio-list.md 27章 ----------
SE.push(
// 高速の敵の攻撃：横をすれちがう風切り（ドップラーで高さが下がる）＋当たり
{id:'hw_attack',name:'高速の敵の攻撃（すれちがう風切り＋当たり）',dur:.6,fn:(c,o,t)=>{nz(c,o,t,{f:2600,f2:700,dur:.28,g:.32,a:.12,q:1.2});tone(c,o,t,{type:'sawtooth',f:260,f2:150,dur:.28,g:.07,a:.12,lp:1400});
 tone(c,o,t+.24,{f:150,f2:45,dur:.22,g:.8});nz(c,o,t+.24,{ft:'lowpass',f:2600,dur:.14,g:.5});}},
// 港の敵の攻撃：鉄のぶつかる「ガン」と鎖の「ジャラ」
{id:'hb_attack',name:'港の敵の攻撃（鉄の「ガン」と鎖）',dur:.6,fn:(c,o,t)=>{nz(c,o,t,{f:800,f2:2200,dur:.14,g:.25,a:.08});const e=t+.12;tone(c,o,e,{f:130,f2:45,dur:.24,g:.8});
 [520,780,1240].forEach((f,i)=>tone(c,o,e,{type:'triangle',f,dur:.35-i*.06,g:.07}));for(let k=0;k<5;k++)nz(c,o,e+.05+k*.035,{f:3200,q:6,dur:.02,g:.1});}},
// 残響（高速のボス）の攻撃：当たりが2回、小さく遠く返ってくる（こだま）
{id:'zankyou_atk',name:'残響の攻撃（当たりが2回こだまする）',dur:1.1,fn:(c,o,t)=>{SEFN('hw_attack')(c,o,t);[[.28,.45],[.56,.2]].forEach(([d,g])=>{const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1800-d*1500;const gg=c.createGain();gg.gain.value=g;lp.connect(gg).connect(o);
 tone(c,lp,t+.24+d,{f:150,f2:45,dur:.22,g:.8});nz(c,lp,t+.24+d,{ft:'lowpass',f:2600,dur:.14,g:.5});});}},
// 残響が出てくる：遠いクラクションの和音が、こだまして3回返ってくる → 低い風
{id:'zankyou_enter',name:'残響が出てくる（遠いクラクションのこだま）',dur:2.8,fn:(c,o,t)=>{[[0,1],[.5,.5],[1,.25]].forEach(([d,g])=>{[mf(66),mf(70),mf(73)].forEach(f=>{tone(c,o,t+d,{type:'sawtooth',f,dur:.5,g:.04*g,a:.03,hold:.25,lp:1600-d*700});});});
 nz(c,o,t+.2,{ft:'bandpass',f:500,f2:1500,dur:2.2,g:.1,a:1,q:.6});tone(c,o,t+1.4,{f:mf(42),dur:1.2,g:.2,a:.3});}},
// 残響の第2形態（スコール）：遠い雷 → 雨が一気に強まる → こだま
{id:'zankyou_phase',name:'残響の第2形態（スコールが来る）',dur:2.6,fn:(c,o,t)=>{tone(c,o,t,{f:48,f2:32,dur:1.4,g:.5,a:.08});nz(c,o,t,{ft:'lowpass',f:300,dur:1.5,g:.5,a:.06});
 nz(c,o,t+.4,{ft:'bandpass',f:2400,dur:1.8,g:.28,a:.9,q:.5});[[.9,.6],[1.4,.3]].forEach(([d,g])=>tone(c,o,t+d,{type:'sawtooth',f:mf(66),dur:.4,g:.05*g,a:.02,hold:.2,lp:1200}));}},
// ZERO の形ごとの攻撃（design：剣＝高い・槍＝中・盾＝低いの順）。{form:1＝剣・2＝槍・3＝盾}（名前「剣」「槍」「盾」でも）
{id:'zero_atk',name:'ZERO の攻撃（{form}：剣＝払う・槍＝突く・盾＝ぶつかる）',dur:.9,fn:(c,o,t,p)=>{const F=formNo(p&&p.form);
 if(F===1){nz(c,o,t,{f:3000,f2:8000,dur:.18,g:.3,a:.12,q:1.5});tone(c,o,t+.15,{type:'triangle',f:2400,dur:.45,g:.12});tone(c,o,t+.15,{f:3600,dur:.35,g:.06});tone(c,o,t+.16,{f:140,f2:50,dur:.2,g:.6});}
 else if(F===2){nz(c,o,t,{f:700,f2:3500,dur:.16,g:.35,a:.13,q:1});const e=t+.15;tone(c,o,e,{type:'square',f:mf(76),f2:mf(64),dur:.08,g:.08});tone(c,o,e,{f:180,f2:60,dur:.18,g:.75});nz(c,o,e,{ft:'highpass',f:3000,dur:.05,g:.35});tone(c,o,e+.02,{type:'triangle',f:1300,dur:.25,g:.07});}
 else{const g3=c.createGain();g3.gain.value=.7;g3.connect(o);o=g3;nz(c,o,t,{ft:'lowpass',f:600,dur:.2,g:.4,a:.15});const e=t+.17;tone(c,o,e,{f:90,f2:30,dur:.45,g:1});nz(c,o,e,{ft:'lowpass',f:1800,f2:200,dur:.35,g:.7});[310,460,690].forEach((f,i)=>tone(c,o,e,{type:'triangle',f,dur:.6-i*.1,g:.08}));}}},
);
function formNo(f){if(typeof f==='number')return Math.max(1,Math.min(3,f|0));f=String(f||'');return /槍|spear/.test(f)?2:/盾|shield/.test(f)?3:1;}
Object.assign(LV,{hw_attack:1,hb_attack:1.1,zankyou_atk:1.1,zankyou_enter:2,zankyou_phase:1.4,zero_atk:1});
// 敵の key → 攻撃の音（ふつうは今の enemy_attack）
let ENEMYATK=k=>{k=String(k||'');if(k==='hw_boss'||k==='zankyou')return'zankyou_atk';if(/^hw_/.test(k))return'hw_attack';if(/^hb_/.test(k))return'hb_attack';if(k==='zero'||k==='boss3'||k==='zerogou')return'zero_atk';return'enemy_attack';};

// ---------- v0.38（2026-11-27）：終わりの流れ（窓口 14:54）。正本：revremit-audio-list.md 28章 ----------
{const maj=m=>{const p=((m%12)+12)%12;return [0,5,7].includes(p)?m+1:m;},cp=b=>b.map(x=>x.slice());
 const T=SONGS.title,Y=SONGS.theme_yuki;
 // スタッフロール：タイトルのメイン旋律（シリーズのフレーズ・16小節）→ YUKI のテーマを A マイナーに（8小節）→ 同じフレーズを A の長調にして、ゆっくり開いて終わる（8小節）。88・ハーフ・鈴とエレピ
 const ldA=T.ld.map(cp),ldY=Y.ld.slice(0,8).map(b=>b.map(([s0,m,l])=>[s0,m+3,l])),ldZ=T.ld.slice(0,7).map(b=>b.map(([s0,m,l])=>[s0,maj(m),l])).concat([[[0,81,16]]]);
 const chY=Y.ch.slice(0,8).map(c=>({'F#m':'Am',D:'F',A:'C',E:'G',Bm:'Dm','C#':'E'}[c]||c));
 SONGS.credits={bpm:88,dr:'half',soft:true,lead:'pulse',bells:true,ep:true,ch:T.ch.concat(chY,['F','G','Em','A','F','G','E','A']),ld:ldA.concat(ldY,ldZ)};BGM.credits={s:'credits'};
 // 朝が来たあとのタイトル（ZERO を倒したあと・2周目）：同じタイトルを A の長調に＋鈴
 const TM={Am:'A',F:'D',C:'C#m',G:'E',Em:'E',E:'E'};SONGS.title_morning=Object.assign({},T,{bells:true,arpHi:true,arpG:.4,ch:T.ch.map(c=>TM[c]||c),ld:T.ld.map(b=>b.map(([s0,m,l])=>[s0,maj(m),l]))});BGM.title_morning={s:'title_morning'};
 // 10人のエンディング（その子の初めてのクリアの終わりの話）：その子のテーマを半分くらいの速さ・ベルとエレピ・2周目は全音上げ（わざとの変奏）。bgmFor('ending',子)
 [['yuki','theme_yuki','bell'],['hina','theme_hina','bell'],['momo','theme_momo','soft'],['nana','theme_nana','bell'],['sora','theme_sora','soft'],['kaede','theme_kaede','soft'],['rin','theme_rin','soft'],['luna','theme_luna','bell'],['kuro','theme_kuro','bell'],['mio','theme_mio','soft']].forEach(([w,th,lt])=>{const t=SONGS[th];if(!t)return;
  SONGS['ending_'+w]={bpm:Math.round(t.bpm*.55),dr:'half',soft:true,lead:lt,bells:true,ep:true,pass2:'keyup',ch:t.ch.slice(0,16),ld:t.ld.slice(0,16)};BGM['ending_'+w]={s:'ending_'+w};});}
BGM.ending_yuki={s:'ending'}; // YUKI は今のエンディング（話の主題）のまま（ガレージの曲＝YUKI のテーマのゆっくりの変奏と重なるため）
Object.assign(JINGLES,{credits_end:{dur:5,fn:(c,o,t)=>{[[0,69],[.3,72],[.6,76]].forEach(([d,m])=>{tone(c,o,t+d,{f:mf(m+12),dur:1.4,g:.07});tone(c,o,t+d,{f:mf(m+12)*2.76,dur:.4,g:.015});});
 [57,61,64,69].forEach(m=>[-7,7].forEach(dt=>tone(c,o,t+1,{type:'sawtooth',f:mf(m),det:dt,dur:3.6,g:.03,a:.5,hold:1.4,lp:2000})));tone(c,o,t+1,{wave:.25,f:mf(81),dur:3,g:.1,hold:1,a:.05});tone(c,o,t+1,{f:mf(45),dur:3.4,g:.15,a:.3,hold:1});
 for(let k=0;k<6;k++)tone(c,o,t+1.6+k*.2,{f:mf(93+[0,4,7,12,16,19][k]),dur:1.2,g:.025});}}});
Object.assign(LVJ,{credits_end:1.2});
// v0.40：曲の上で急に大きく聞こえたジングルを下げた（スタッフロールの終わり・夜を選んだ・次の仲間は……？。曲より +3〜5 LU に）
LVJ.credits_end*=.7;LVJ.night_select=(LVJ.night_select||1)*.7;LVJ.ally_next*=.7;

// ---------- v0.41（2026-11-27）：★虎雪 15:57 KURO のアナザーストーリー（窓口 16:33）。ボス曲（2形態）と解放のジングル。正本：revremit-audio-list.md 31章 ----------
// v0.43 でボスは「残夜」に決まった＝曲は boss_zanya（下の v0.43）。boss_another_kuro は同じ曲の別名として残す
{const K=SONGS.theme_kuro,cp=b=>b.map(x=>x.slice());
 // A＝KURO のテーマの頭8小節（わざとの変奏）／B＝心拍のモチーフ（「ドクン」＝短い音 → 長い音）が少しずつ上がる8小節
 const B=[[[0,74,1],[1,67,3],[8,74,1],[9,67,3]],[[0,75,1],[1,67,3],[8,75,1],[9,68,3]],[[0,77,1],[1,70,3],[8,77,1],[9,70,3]],[[0,79,1],[1,74,3],[8,78,1],[9,74,2],[12,73,1],[13,74,3]],
  [[0,82,1],[1,79,3],[8,82,1],[9,79,3]],[[0,84,1],[1,80,3],[8,84,1],[9,80,3]],[[0,86,1],[1,82,1],[2,79,2],[4,75,2],[6,74,2],[8,72,4]],[[0,74,8],[12,66,4]]];
 const ld=K.ld.slice(0,8).map(cp).concat(B),ch=['Gm','Eb','Cm','D','Gm','Eb','Cm','D','Gm','Gm','Eb','D','Cm','Cm','Eb','D'];
 // 第1形態：心拍は 75（2拍に1つの「ドクン」）・はねるリズム・半音のグリッチ
 SONGS.kano1={bpm:150,dr:'boss',enemy:true,lead:'pulse',glitchy:true,heart:1,ch,ld};
 // 第2形態：心拍が 150（毎拍）＋180 からの危ない高い音・キック倍・リードがのこぎり波に・主旋律を1オクターブ上で重ねる
 SONGS.kano2={bpm:150,dr:'boss',enemy:true,lead:'saw',glitchy:true,heart:2,pass2:'double',arpHi:true,arpG:.5,ch:ch.map(c=>({Eb:'Ab'}[c]||c)),ld:ld.map(b=>b.map(([s0,m,l])=>[s0,m,l]))};
 BGM.boss_another_kuro={s:'kano1',ph:['kano1','kano2']};
 Object.assign(BOSSBGM,{another_kuro:'boss_another_kuro',kuro_another:'boss_another_kuro'});}
// 心拍のモチーフ（kuro_beat と同じ「ドクン」を曲の中で）。extraBar2 に足す
{const eb2=extraBar2;extraBar2=function(c,o,v,sg,i,ch,T,st,b,rt,fr){eb2(c,o,v,sg,i,ch,T,st,b,rt,fr);if(!sg.heart)return;const at=s=>T+s*st;
 const beat=(t,g)=>{tone(c,o,t,{f:66,f2:42,dur:.15,g:.5*g});tone(c,o,t+st*1.2,{f:58,f2:40,dur:.17,g:.35*g});};
 if(sg.heart===1){[0,8].forEach(s=>beat(at(s),sg.heartG||1));}
 else{[0,4,8,12].forEach(s=>beat(at(s),1.15));if(i%2===1)tone(c,o,at(0),{f:1760,dur:st*3,g:.012,hold:st*1.5});}}}
// 解放のジングル：タイトルに「ANOTHER：KURO」の札が初めて出るとき。心拍が2つ → 一瞬止まる（ピーー）→ 赤いグリッチが走って、KURO のテーマの頭が低く・ゆっくり → G マイナー（add9）がふくらんで鈴
Object.assign(JINGLES,{another_kuro:{dur:4.6,fn:(c,o,t)=>{[0,.55].forEach(d=>{tone(c,o,t+d,{f:68,f2:42,dur:.16,g:.6});tone(c,o,t+d+.16,{f:60,f2:40,dur:.18,g:.42});});
 tone(c,o,t+1.1,{f:1760,dur:.55,g:.04,hold:.4});const r=rng(19);for(let k=0;k<9;k++){const d=1.7+k*.03;tone(c,o,t+d,{type:'square',f:200+r()*2600,dur:.025,g:.05});nz(c,o,t+d,{f:1500+r()*4000,dur:.02,g:.12,q:2});}
 [[0,67],[.2,67],[.4,70],[.6,74]].forEach(([d,m])=>{tone(c,o,t+1.95+d,{wave:.25,f:mf(m),dur:.22,g:.14,hold:.08});tone(c,o,t+1.95+d+.6,{wave:.25,f:mf(m),dur:.18,g:.035});});
 const e=t+2.75;tone(c,o,e,{f:120,f2:38,dur:.4,g:.8});[55,58,62,69].forEach(m=>[-8,8].forEach(dt=>tone(c,o,e,{type:'sawtooth',f:mf(m),det:dt,dur:1.8,g:.035,a:.05,hold:.7,lp:2200})));
 tone(c,o,e,{wave:.25,f:mf(79),dur:1.6,g:.12,hold:.5});[86,91,93,98].forEach((m,k)=>tone(c,o,e+.2+k*.1,{f:mf(m),dur:.9,g:.035}));tone(c,o,e+.9,{f:66,f2:42,dur:.15,g:.35});}}});
Object.assign(LVJ,{another_kuro:1});

// ---------- v0.43（2026-11-30）：★虎雪 11-30 KURO アナザーは案1「3行目」・ボス「残夜」。v0.41 の曲を残夜に合わせて直した。正本：revremit-audio-list.md 34章 ----------
// 残夜＝星の夜空のマント・フードの奥の赤い目・三日月の大鎌／第2形態は夜明けの金の光を赤いグリッチでぬりもどす。KURO の曲の変奏のまま
{const K1=SONGS.kano1,K2=SONGS.kano2;
 // 第1形態「残る夜」：KURO のテーマの頭＋心拍のモチーフは前のまま。マントの星（高い鈴がまたたく）・4小節ごとに大鎌のひと振り・リードをベルと重ねて冷たく
 SONGS.zanya1=Object.assign({},K1,{stars:1,scythe:1,lead:'pulse',bells:true});
 // 第2形態「ぬりもどす夜明け」：小節の頭で夜明けの金の和音（長調）が差す → 小節のまん中で赤いグリッチがそれをぬりもどして短調にもどる。心拍 150・危ない高い音・キック倍は前のまま
 SONGS.zanya2=Object.assign({},K2,{stars:1,scythe:1,dawnBack:1});
 BGM.boss_zanya={s:'zanya1',ph:['zanya1','zanya2']};BGM.boss_another_kuro=BGM.boss_zanya;
 Object.assign(BOSSBGM,{zanya:'boss_zanya',a_boss:'boss_zanya',another_kuro:'boss_zanya',kuro_another:'boss_zanya'});}
{const eb3=extraBar2;extraBar2=function(c,o,v,sg,i,ch,T,st,b,rt,fr){eb3(c,o,v,sg,i,ch,T,st,b,rt,fr);const at=s=>T+s*st,r=rng(b*71+11);
 if(sg.stars){const P=[79,82,84,86,89,91,94];for(let s=1;s<16;s+=3)if(r()<.55){const m=P[Math.floor(r()*P.length)];tone(c,o,at(s),{f:mf(m+12),dur:.35,g:.018});tone(c,o,at(s),{f:mf(m+12)*2.76,dur:.12,g:.005});}}
 if(sg.scythe&&i%4===3){nz(c,o,at(11),{f:3200,f2:380,dur:st*3,g:.16,a:st*1.4,q:1.1});tone(c,o,at(14),{f:120,f2:40,dur:.25,g:.55});tone(c,o,at(14),{type:'triangle',f:1760,f2:1660,dur:.5,g:.03});}
 if(sg.dawnBack&&!fr){const mj=[ch[0],ch[1]+(((ch[1]-ch[0])%12)===3?1:0),ch[2]].map(x=>x+24);
  mj.forEach((m,k)=>tone(c,o,at(0)+k*.03,{f:mf(m),dur:st*6,g:.03,a:st*1.5,hold:st*2}));nz(c,o,at(0),{ft:'highpass',f:6000,dur:st*6,g:.025,a:st*2});
  for(let k=0;k<6;k++){tone(c,o,at(6)+k*st/3,{type:'square',f:mf(mj[2]-k*2)*(1+(r()-.5)*.05),dur:st/3.5,g:.04});if(k%2===0)nz(c,o,at(6)+k*st/3,{f:3000-k*300,dur:.03,g:.1,q:2});}
  tone(c,o,at(8),{type:'sawtooth',f:mf(ch[0]+12),dur:.18,g:.04,lp:1800});}}}
SE.push(
// 第2形態に入るときの変わり目：大鎌のひと振り → 夜明けの金の光がふくらむ（A の長調）→ 赤いグリッチがぬりもどす → 低い一撃。そのあと bgmPhase(2)
{id:'zanya_phase',name:'残夜の第2形態（夜明けの光を赤いグリッチでぬりもどす）',dur:3.2,fn:(c,o,t)=>{nz(c,o,t,{f:3500,f2:350,dur:.45,g:.3,a:.15,q:1.1});tone(c,o,t+.42,{type:'triangle',f:1760,f2:1600,dur:.6,g:.05});
 [57,61,64,69,73].forEach((m,k)=>tone(c,o,t+.5+k*.08,{f:mf(m+12),dur:1.2,g:.05,a:.3,hold:.3}));nz(c,o,t+.5,{ft:'highpass',f:4000,f2:9000,dur:1.1,g:.08,a:.6});
 const r=rng(43);for(let k=0;k<16;k++){const d=1.45+k*.045;tone(c,o,t+d,{type:'square',f:mf(85-k*1.5)*(1+(r()-.5)*.06),dur:.035,g:.06});if(k%2===0)nz(c,o,t+d,{f:4000-k*180,dur:.025,g:.15,q:2.5});}
 const e=t+2.2;tone(c,o,e,{f:110,f2:32,dur:.6,g:1});nz(c,o,e,{ft:'lowpass',f:2500,f2:200,dur:.5,g:.6});[55,58,62].forEach(m=>[-8,8].forEach(dt=>tone(c,o,e,{type:'sawtooth',f:mf(m),det:dt,dur:.9,g:.04,a:.01,hold:.25,lp:1800})));
 // v0.46：心拍2つを、2.4秒で入る第2形態の拍（2.48・2.88秒＝150 の拍）にそろえた
 [0,.4].forEach(d=>{tone(c,o,e+.28+d,{f:68,f2:42,dur:.15,g:.45});tone(c,o,e+.44+d,{f:60,f2:40,dur:.16,g:.32});});}},
// 残夜の攻撃：三日月の大鎌が弧をえがいて振り下ろされる（高い金属の鳴り＋重い当たり）
{id:'zanya_atk',name:'残夜の攻撃（三日月の大鎌）',dur:.9,fn:(c,o,t)=>{nz(c,o,t,{f:4200,f2:500,dur:.32,g:.3,a:.14,q:1.2});tone(c,o,t+.05,{type:'triangle',f:2200,f2:1700,dur:.3,g:.05});
 const e=t+.3;tone(c,o,e,{f:140,f2:40,dur:.3,g:.85});nz(c,o,e,{ft:'lowpass',f:2600,dur:.18,g:.5});tone(c,o,e,{type:'triangle',f:1568,dur:.5,g:.06});tone(c,o,e,{f:2349,dur:.35,g:.03});}},
);
Object.assign(LV,{zanya_phase:1.3,zanya_atk:1});
{const EA=ENEMYATK;ENEMYATK=k=>(k==='zanya'||k==='a_boss')?'zanya_atk':EA(k);}

// ---------- v0.44（2026-11-30）：KURO アナザーの終わりのジングル（シナリオ班 text 60-8・60-9・窓口 12:09）。正本：revremit-audio-list.md 36章 ----------
// 「さみしさから、少し笑って終わる」：ゆっくりの心拍と、KURO のテーマの頭を短調でひとりで → いたずらの「おっと」の半音 → G の長調で明るく開いて、高い3音（くひひっ）。{short:true}＝2回目からの短い終わり用（後半だけ）
Object.assign(JINGLES,{another_end:{dur:6.6,fn:(c,o,t,p)=>{const sh=p&&p.short;let t0=t;
 if(!sh){[55,58,62].forEach(m=>tone(c,o,t,{type:'sawtooth',f:mf(m),dur:2.8,g:.025,a:.8,hold:1,lp:1200}));
  [0,1].forEach(k=>{tone(c,o,t+.2+k,{f:62,f2:42,dur:.15,g:.35});tone(c,o,t+.38+k,{f:56,f2:40,dur:.16,g:.25});});
  [[0,67],[.45,67],[.9,70],[1.5,74],[2.1,72]].forEach(([d,m],k)=>{tone(c,o,t+.3+d,{f:mf(m+12),dur:.9,g:.07});tone(c,o,t+.3+d,{f:mf(m+12)*2.76,dur:.25,g:.015});});
  t0=t+2.7;}
 [[0,74],[.12,73],[.24,74],[.48,79],[.6,83]].forEach(([d,m])=>tone(c,o,t0+d,{wave:.25,f:mf(m),dur:.1,g:.13}));
 const e=t0+.8;tone(c,o,e,{f:120,f2:40,dur:.3,g:.7});nz(c,o,e,{f:1800,dur:.2,g:.3,q:.7});
 [55,59,62,67].forEach(m=>[-8,8].forEach(dt=>tone(c,o,e,{type:'sawtooth',f:mf(m),det:dt,dur:2.4,g:.035,a:.04,hold:1,lp:2400})));
 tone(c,o,e,{wave:.25,f:mf(86),dur:1.8,g:.12,hold:.6});[91,95,98,103].forEach((m,k)=>tone(c,o,e+.15+k*.09,{f:mf(m),dur:.9,g:.035}));
 [[1.2,98],[1.32,95],[1.44,91]].forEach(([d,m])=>tone(c,o,e+d,{wave:.125,f:mf(m),dur:.06,g:.06}));tone(c,o,e+1.9,{f:66,f2:42,dur:.12,g:.2});}}});
Object.assign(LVJ,{another_end:1});
// 会話の行（key は仮。text の場面の id が来たら合わせる）：60-8 の5行目＝朝の光と長い影／60-9 の8行目＝ガレージの朝 → 終わりのジングル → 終わりの曲（仮に ending_kuro・虎雪の答え待ち）／短い終わり＝短いジングル
Object.assign(CUES,{another_boss_post:{4:[S('dawn_break')]},another_ed:{7:[[0,'stop'],[.4,'jingle','another_end'],[7,'bgm','ending_kuro']]},another_ed_short:{0:[[0,'stop'],[.3,'jingle','another_end',{short:true}]]}});

// ---------- v0.45（2026-11-30）：★虎雪 12:18「アナザーの曲は、アナザー専用で作る」。リザルトと終わりの場面の曲。正本：revremit-audio-list.md 37章 ----------
{const mj=m=>{const p=((m%12)+12)%12;return p===10||p===3||p===5?m+1:m;},cp=b=>b.map(x=>x.slice());
 const K=SONGS.theme_kuro,Z=SONGS.zanya1,MJ={Gm:'G',Cm:'C',Eb:'Em',D:'D',Bb:'Bm',Ab:'C',F:'D'};
 // ★虎雪 12:19「KUROっぽい曲」：どちらも KURO のテーマ（はずむリズム・半音の「おっと」・心拍・グリッチ）を芯に
 // 終わりの場面「裏の道の朝」：KURO のテーマの頭と残夜の曲の心拍のモチーフを、夜明けの G の長調に（わざとの変奏）。はずむリズム（KURO と同じ bounce）を軽く・小さな心拍・ときどきのグリッチと「ざーんねん♪」。2周目は全音上げ
 SONGS.ending_another_kuro={bpm:92,dr:'bounce',soft:true,lead:'bell',bells:true,ep:true,glitchy:true,heart:1,heartG:.35,pass2:'keyup',
  ch:K.ch.slice(0,8).concat(Z.ch.slice(8,16)).map(c=>MJ[c]||c),ld:K.ld.slice(0,8).concat(Z.ld.slice(8,16)).map(b=>b.map(([s0,m,l])=>[s0,mj(m),l]))};
 // アナザーのリザルト「夜の数えなおし」：KURO のテーマの頭（はずむ音と半音の「おっと」）で始めて、心拍の「ドクン」（短い → 長い）でゆっくり数える。G マイナー → Bb の長調へ少し明るく、ループの最後は D。はずむリズム・小さな心拍・グリッチ
 SONGS.result_another_kuro={bpm:100,dr:'bounce',soft:true,lead:'pluck',bells:true,ep:true,glitchy:true,heart:1,heartG:.35,
  ch:['Gm','Eb','Gm','D','Bb','F','Cm','D'],
  ld:[K.ld[0].map(x=>x.slice()),[[0,75,1],[1,74,3],[8,72,1],[9,70,5]],K.ld[2].map(x=>x.slice()),[[0,78,1],[1,74,3],[8,73,1],[9,74,3],[14,66,2]],
      [[0,77,1],[1,74,3],[8,77,1],[9,82,3],[12,81,4]],[[0,81,1],[2,81,1],[4,84,2],[6,81,2],[8,80,1],[9,81,3]],[[0,75,2],[2,74,2],[4,75,2],[6,79,2],[8,82,4],[12,79,4]],[[0,78,4],[8,74,1],[9,69,3]]]};
 BGM.ending_another_kuro={s:'ending_another_kuro'};BGM.result_another_kuro={s:'result_another_kuro'};}
// 終わりの場面の cue（v0.44 の仮の ending_kuro → アナザー専用の曲に）
CUES.another_ed[7]=[[0,'stop'],[.4,'jingle','another_end'],[7,'bgm','ending_another_kuro']];

// ---------- v0.47（2026-11-30）：KURO アナザーの会話の場面の音（text-add v0.22.86 60章・窓口 15:12）。正本：revremit-audio-list.md 39章 ----------
SE.push(
// 夜のままの細い線（60-1 3行目）：細く高い音が一本のび、端で小さな赤いグリッチ
{id:'night_seam',name:'空の端に夜のままの細い線（ANOTHER のはじめ）',dur:2.6,fn:(c,o,t)=>{tone(c,o,t,{f:mf(98),dur:2.2,g:.02,a:.6,hold:1});tone(c,o,t,{f:mf(86),dur:2.2,g:.015,a:.8,hold:.9});
 nz(c,o,t,{ft:'highpass',f:7000,dur:2,g:.02,a:.8});const r=rng(5);for(let k=0;k<4;k++)tone(c,o,t+1.8+k*.05,{type:'square',f:mf(91-k*3)*(1+(r()-.5)*.05),dur:.03,g:.035});}},
// 星が一つもない夜（60-3 1行目）：低くうつろな響き、上の音がない
{id:'starless',name:'星が一つもない空（ANOTHER の2つ目の夜）',dur:3,fn:(c,o,t)=>{[43,50].forEach(m=>tone(c,o,t,{f:mf(m),dur:2.8,g:.06,a:1,hold:.8}));nz(c,o,t,{ft:'lowpass',f:500,f2:250,dur:2.8,g:.06,a:1.2,q:.6});
 tone(c,o,t+.4,{f:mf(74),f2:mf(62),dur:1.6,g:.012,a:.4});}},
// 重なる声（60-5 2行目「まだ、朝にしないで」）：声は使わない（★ボイスなし）。人の声の帯の音がいくつも遠く重なる
{id:'night_whisper',name:'いくつもの声が重なっている（声ではなく、声の帯の音）',dur:3,fn:(c,o,t)=>{const r=rng(31);for(let k=0;k<6;k++){const d=k*.32,f=500+r()*700;
 nz(c,o,t+d,{ft:'bandpass',f,f2:f*.8,dur:1.4,g:.05,a:.5,q:6});nz(c,o,t+d+.05,{ft:'bandpass',f:f*2.4,dur:1.2,g:.025,a:.5,q:8});}tone(c,o,t,{f:mf(55),dur:2.8,g:.03,a:1,hold:.8});}},
// 残夜が姿をあらわす（60-6 1行目）：低くふくらむ夜・マントの星がまたたく・大鎌の刃が小さく光る
{id:'zanya_enter',name:'残夜があらわれる（夜がひとかたまりになる）',dur:3.2,fn:(c,o,t)=>{tone(c,o,t,{type:'sawtooth',f:mf(31),f2:mf(43),dur:2.2,g:.08,a:1.6,lp:700});nz(c,o,t,{ft:'lowpass',f:300,f2:900,dur:2.2,g:.1,a:1.6,q:.7});
 const r=rng(14);for(let k=0;k<9;k++){const m=[79,82,86,89,91,94][Math.floor(r()*6)];tone(c,o,t+.3+r()*1.8,{f:mf(m+12),dur:.4,g:.025});}
 tone(c,o,t+2.2,{type:'triangle',f:1760,f2:1660,dur:.8,g:.05});nz(c,o,t+2.2,{ft:'highpass',f:6000,dur:.05,g:.15});tone(c,o,t+2.25,{f:100,f2:40,dur:.4,g:.5});}},
// ルールの行を読む（60-4 7行目）：静かな鈴の和音 → うしろの半分が黒塗り（音が途中でぷつっと切れて、小さなグリッチ）。起動音・シリーズのフレーズとはつなげない
{id:'rule_line',name:'黒塗りの看板の3行目を読む（前半だけ読めて、うしろは黒い）',dur:2.6,fn:(c,o,t)=>{[[0,74],[.2,79],[.4,82]].forEach(([d,m])=>{tone(c,o,t+d,{f:mf(m+12),dur:1.6,g:.06});tone(c,o,t+d,{f:mf(m+12)*2.76,dur:.3,g:.012});});
 [55,62,67].forEach(m=>tone(c,o,t+.4,{type:'sawtooth',f:mf(m),dur:1,g:.025,a:.2,lp:1600}));
 const r=rng(9);for(let k=0;k<6;k++){tone(c,o,t+1.3+k*.035,{type:'square',f:200+r()*1800,dur:.025,g:.04});}nz(c,o,t+1.3,{ft:'lowpass',f:400,dur:.6,g:.08,a:.01});}},
);
Object.assign(LV,{night_seam:4,starless:1.6,night_whisper:4,zanya_enter:1.4,rule_line:3.2});
Object.assign(CUES,{
 // 60-1 A1 のはじめ（14行）
 another_a1_first:{1:[S('frame_glow',{vol:.6})],2:[S('night_seam',{},.3)],9:[F('bgmDuck',[3.5,.3])]},
 // 60-2 A1 の終わり（5行）
 another_a1_end:{0:[F('ambient',['wind',.15,2])],4:[F('ambientStop',[2]),S('roadlog_open')]},
 // 60-3 A2 のはじめ（5行）
 another_a2_first:{0:[S('starless'),F('bgmDuck',[3,.3])]},
 // 60-4 A2 の終わり（9行・一枚絵②）
 another_a2_end:{0:[S('kuro_glitch',{vol:.5})],1:[S('kuro_beat',{bpm:90}),S('kuro_beat',{bpm:90},.67)],2:[F('quiet',[.5,1])],4:[F('quiet',[1,.6])],6:[F('bgmDuck',[3,.15]),S('rule_line')],7:[S('kuro_glitch_use',{n:1})],8:[S('starless',{vol:.6}),S('roadlog_open',{},1)]},
 // 60-5 A3 のはじめ（7行）
 another_a3_first:{0:[F('quiet',[.6,1.2])],1:[S('night_whisper')],2:[F('quiet',[1,.6])]},
 // 60-6 残夜の前（7行）
 another_boss_pre:{0:[F('quiet',[.6,1]),S('zanya_enter')],3:[F('bgmDuck',[2.5,.2])],5:[F('quiet',[1,.4])],6:[S('kuro_glitch_add',{n:10})]},
 // 60-7 形が変わる（4行・体力 50%）：会話を出すときは、ここで変わり目（①の 2.4秒の形と同じ）。会話を出さない形なら①の phaseSnd で同じものを呼ぶ（どちらか一方）
 another_boss_phase2:{0:[S('dawn_break')],2:[S('zanya_phase'),F('bgmDuck',[2.4,.15]),F('bgmPhase',[2,{cut:true}],2.4)]},
 // 60-8 残夜のあと（6行）
 another_boss_post:{0:[[0,'stop'],S('flip_back')],2:[S('light_scatter')],3:[S('light_home')],4:[S('dawn_break')],5:[S('roadlog_open')]},
});
// 60-9 終わり（15行）：2行目でこゆきの通信が入る・8行目から終わりのジングル → ending_another_kuro（v0.45 のまま）
// v0.48：通信の音は①の会話の画面が鳴らす（12-01）ので、cue からは外した

// ---------- ここから AUDIO ----------
const ALIAS={ui_error:'card_cant',shop_cant:'card_cant'};['yuki_fubuki','yuki_shironeko','yuki_kousetsu','hina_zenkai','hina_hibana','hina_memo','momo_mankai','momo_hanaiyashi','momo_kaerizaki','nana_houyoku','nana_oukyuu','nana_taikan'].forEach(k=>ALIAS['og_ougi_'+k]='ougi_'+k);
Object.keys(OGCARD).forEach(k=>{ALIAS[k]='ougi_'+OGCARD[k];ALIAS['og_ougi_'+OGCARD[k]]='ougi_'+OGCARD[k];});
Object.assign(ALIAS,{se_turbine_hi:'turbine_hi',se_cvt_core:'cvt_core',se_storm_shift:'storm_shift',se_zero_form:'zero_form'});
const BYID=Object.fromEntries(SE.map(s=>[s.id,s]));
let C=null,M=null,BUS={},vol={master:.8,se:.9,engine:.38,bgm:.55,amb:.4},muted=false,engType='real',car=Object.assign({},YUKI);
let bgmIn=null,hp=null,trem=null,tremLfo=null,DUCK=null,BDK=null,ENGLP=null,engMuf=1;
const live={};
function ctx(){
 if(C)return C;
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
 C=new AC();M=C.createGain();const lim=C.createDynamicsCompressor();lim.threshold.value=-6;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.002;lim.release.value=.1;
 DUCK=C.createGain();M.connect(DUCK).connect(lim).connect(C.destination); // v0.14：AUDIO.quiet（場面ぜんぶをしぼる）
 ['se','engine','bgm','amb'].forEach(k=>{BUS[k]=C.createGain();BUS[k].connect(M);}); // v0.24：amb＝天候・環境音（設定のスライダー）
 ENGLP=C.createBiquadFilter();ENGLP.type='lowpass';ENGLP.frequency.value=20000;BUS.engine.disconnect();BUS.engine.connect(ENGLP).connect(M); // v0.14：AUDIO.engineMuffle
 // BGM の入口：コンプ → ハイパス（レッドのとき）→ ゆれ → BGM の音量
 const comp=C.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;
 hp=C.createBiquadFilter();hp.type='highpass';hp.frequency.value=20;trem=C.createGain();trem.gain.value=1;
 tremLfo=C.createOscillator();tremLfo.frequency.value=7;const td=C.createGain();td.gain.value=0;tremLfo.connect(td).connect(trem.gain);tremLfo.start();trem._d=td;
 BDK=C.createGain();comp.connect(hp).connect(trem).connect(BDK).connect(BUS.bgm);bgmIn=comp; // BDK：AUDIO.bgmDuck
 applyVol();
 document.addEventListener('visibilitychange',()=>{if(!C)return;if(document.hidden)C.suspend();else C.resume();});
 return C;
}
function applyVol(){if(!C)return;M.gain.value=muted?0:vol.master*.6;Object.keys(BUS).forEach(k=>BUS[k].gain.value=vol[k]*(k==='engine'?engMuf:1)*(k==='se'&&FARMON?.3:1)*(k==='engine'&&FARMON?0:1));}
function ok(){const c=ctx();if(!c)return null;if(c.state==='suspended')c.resume();return c;}
let LASTRPM=0; // v0.51：いちばん新しい engineBurst の回転（焔紅葉の turbine_hi のため）
function playSE(id,o){
 id=ALIAS[id]||id;if(id==='ougi_kaede_guren'&&LASTRPM>=7500&&!(o&&o._noTurb))setTimeout(()=>playSE('turbine_hi'),60); // v0.51：焔紅葉を 7500 以上で打った＝×2 の合図（design 26-1・試作で呼ばれていなかった）
 const s=BYID[id];if(!s){console.warn('AUDIO: SE がない',id);return;}
 const c=ok();if(!c)return;const n=(live[id]||0);if(n>=(id==='text_blip'||id==='comm_blip'?8:id==='chain_up'?6:3))return;live[id]=n+1;setTimeout(()=>live[id]--,(s.dur+.1)*1000);
 const g=c.createGain();g.gain.value=(LV[id]||1)*((o&&o.vol!=null)?o.vol:1);g.connect(BUS.se);s.fn(c,g,c.currentTime+.01,o||{});
}

// エンジン：回転が変わったときだけ約2秒（★虎雪 08:20）。続けて呼んだら前の音を切って新しい音に（重ねない）
let cur=null,warnT=[];
let ghost=false,cur2=null; // v0.12：影線（KAEDE のボス）の間だけ、影のエンジンがもう1台、少し先の回転で重なる（AUDIO.engineGhost）
function engineStopNow(){warnT.forEach(clearTimeout);warnT=[];if(cur&&C){cur.stop(C.currentTime);}cur=null;if(cur2&&C){cur2.stop(C.currentTime);}cur2=null;}
// 影のエンジン：同じ回転の動きを、0.12秒先に・250回転上で・小さく・こもらせて
function ghostBurst(c,o,t,from,to,dur){const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1800;const g=c.createGain();g.gain.value=.4;lp.connect(g).connect(o);return burst(c,lp,t,from+250,to+250,'real',{dur,car});}
function engineBurst(from,to,opt){LASTRPM=to||0;
 if(FARMON)return;const c=ok();if(!c)return;opt=opt||{};engineStopNow();
 const dur=opt.dur||(to<from?1.6:2.0);
 cur=burst(c,BUS.engine,c.currentTime+(ghost?.13:.01),from,to,engType,{dur,car,limiter:opt.limiter});
 if(engType==='cvt'){const cl=car.coreLo!=null?car.coreLo:car.bandLo+(car.bandHi-car.bandLo)*.3,ch=car.coreHi!=null?car.coreHi:car.bandLo+(car.bandHi-car.bandLo)*.7,inC=r=>r>=cl&&r<=ch;
  if(inC(to)&&!inC(from))warnT.push(setTimeout(()=>playSE('cvt_core'),to>from?620:700));} // 帯の芯に入ったときだけ「キン」
 if(ghost)cur2=ghostBurst(c,BUS.engine,c.currentTime+.01,from,to,dur); // v0.35：v0.32 で「//」のうしろに入って鳴っていなかった（影線の2台目のエンジン）
 // レッドの警告は SE として別に（2秒の間に2〜3回。リミットに近いほど速く）
 if(to>=car.red&&!opt.limiter){const k=Math.min(1,(to-car.red)/Math.max(1,car.limit-car.red)),gap=opt.top?160:420-260*k,n=opt.top?5:3;
  // {top:true}＝いちばん上のギア（ブローがある）：警告を速く・少し大きく
  for(let i=0;i<n;i++){const d=300+i*gap;if(d<dur*1000-200)warnT.push(setTimeout(()=>playSE('redzone_warn',{vol:opt.top?.75:.5}),d));}}
}

// BGM（ループは小節ごとに先読みで並べる）
let KH={t:null,b:null};let P=null,hbT=null,hbHP=1,AMB=null,LAYERS='DBHMX',RL=null,REDLV=1;
// v0.21：何速でどのパートか（デザイン班が決める。setGearLayers で上書き）。仮：1〜2速＝ドラム＋ベース、3〜4速＋和音と飾り、5〜6速＋メロディ、7〜8速＋リード（L は全部入り 'DBHMX' のときは鳴らない）
let GEARMAP={1:'DB',2:'DB',3:'DBHX',4:'DBHX',5:'DBHXM',6:'DBHXM',7:'DBHXML',8:'DBHXML'};
function setLayers(ls,fade,beat){const PM={p1:'DBX',p2:'M',p3:'H',p4:'L'};LAYERS=Array.isArray(ls)?ls.map(x=>PM[x]||x).join(''):String(ls||'DBHMX').replace(/p[1-4]/g,m=>PM[m]);if(!P||!P.parts||!C)return;let t=C.currentTime;
 if(beat){const bt=P.bd/4;t=t+((P.t-t)%bt+bt)%bt;} // v0.22：次の拍から（design 10-18-3：0.5秒で入り、1秒で抜ける）
 Object.keys(P.parts).forEach(k=>{const g=P.parts[k].gain,on=LAYERS.includes(k),f=fade==null?(beat?(on?.5:1):.25):fade;hold(g,C.currentTime);if(t>C.currentTime)g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(on?1:0,t+f);});}
// design 10-18：4パート＝①リズム＋ベース（＋飾り）はいつも／②メロディは中のギアから／③和音は高いギアから／④リードは最大ギア。段の数 max から：中＝半分（切り上げ）、高い＝max−1、最大＝max（6速なら 3・5・6）
function gearParts(n,max){const mid=Math.ceil(max/2),hi=Math.max(mid+1,max-1);return 'DBX'+(n>=mid?'M':'')+(n>=hi?'H':'')+(n>=max?'L':'');}
// v0.22：天候の「床」＝止まらずに流れるノイズ（つなぎ目なし）。この上に AMBGEN の粒やうねりを重ねる
const AMBBED={snow:[['highpass',6500,.7,.05],['lowpass',350,.7,.06]],rain:[['bandpass',2600,.5,.13],['lowpass',700,.7,.07]],downpour:[['bandpass',2000,.5,.22],['lowpass',600,.7,.14]],
 blizzard:[['bandpass',700,.6,.14],['highpass',4500,.7,.05]],wind:[['bandpass',450,.7,.06]],fog:[['bandpass',1100,.6,.07]],dawn:[['bandpass',600,.6,.08]],petals:[['bandpass',800,.6,.08]]};
function ambBed(c,g,id,t){return (AMBBED[id]||[]).map(([ft,f,q,gg])=>{const s=c.createBufferSource();s.buffer=noiseBuf(c);s.loop=true;const fl=c.createBiquadFilter();fl.type=ft;fl.frequency.value=f;fl.Q.value=q;
 const gn=c.createGain();gn.gain.value=0;gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(gg,t+1);s.connect(fl).connect(gn).connect(g);s.start(t,Math.random()*1.5);return s;});}
// 天候の環境音（v0.21）：A.t から先を少しずつ並べる（v0.22：床があるものは粒とうねりだけ）
const AMBGEN={
 wave:(c,g,t,r)=>{const len=3.5+r()*2.5;waveSwell(c,g,t,len,.3,r);return len*.7;},
 wind:(c,g,t,r)=>{const len=3+r()*3;nz(c,g,t,{ft:'bandpass',f:300+r()*200,f2:700+r()*500,dur:len,g:.5,a:len*.5,q:.7});nz(c,g,t+len*.3,{ft:'lowpass',f:500,dur:len*.7,g:.28,a:len*.3});return len*.6;},
 blizzard:(c,g,t,r)=>{const len=2+r()*2.5;nz(c,g,t,{ft:'bandpass',f:500+r()*400,f2:1400+r()*800,dur:len,g:.38,a:len*.4,q:.8});nz(c,g,t,{ft:'highpass',f:4000,dur:len,g:.12,a:len*.3});
  if(r()<.5)tone(c,g,t+len*.2,{f:600+r()*300,f2:900+r()*400,dur:len*.7,g:.025,a:len*.3});return len*.55;},
 snow:(c,g,t,r)=>{const len=2.5;nz(c,g,t+r(),{ft:'lowpass',f:500,dur:2.5,g:.03,a:1.2,q:.5});
  for(let k=0;k<3;k++)if(r()<.5)tone(c,g,t+r()*len,{f:3000+r()*3000,dur:.25,g:.012});return len;},
 rain:(c,g,t,r)=>{const len=2;
  for(let k=0;k<14;k++)nz(c,g,t+r()*len,{f:2000+r()*5000,q:4,dur:.02,g:.08+r()*.08});return len;},
 downpour:(c,g,t,r)=>{const len=2;for(let k=0;k<26;k++)nz(c,g,t+r()*len,{f:1500+r()*5000,q:4,dur:.02,g:.1+r()*.1});
  if(r()<.18){const d=r()*len;tone(c,g,t+d,{f:48,f2:34,dur:2.6,g:.12,a:.25});nz(c,g,t+d,{ft:'lowpass',f:220,dur:2.8,g:.22,a:.3});}return len;}, // 夕立：強い雨＋ときどき遠い雷
 dawn:(c,g,t,r)=>{const len=3;if(r()<.7){const f=2600+r()*1400,d=r()*len;[0,.09,.2].forEach((x,i)=>tone(c,g,t+d+x,{f:f*(1+i*.06),f2:f*(1.15+i*.06),dur:.07,g:.06}));}
  nz(c,g,t,{ft:'bandpass',f:500,f2:800,dur:len+1,g:.12,a:1.5,q:.6});return len;}, // 夜明け：冷たい朝の風＋遠い小鳥
 petals:(c,g,t,r)=>{const len=3;nz(c,g,t,{ft:'bandpass',f:600+r()*300,f2:1200,dur:len+1,g:.25,a:1.5,q:.7});for(let k=0;k<4;k++)tone(c,g,t+r()*len,{f:mf(88+[0,2,4,7,9][Math.floor(r()*5)]),dur:.5,g:.03});return len;}, // 花吹雪：うずまく風と花びらのきらめき
 fog:(c,g,t,r)=>{const len=6;[43,50].forEach((m,k)=>tone(c,g,t,{f:mf(m),dur:len+1,g:.05,a:2,hold:len-2}));nz(c,g,t,{ft:'bandpass',f:900+r()*500,q:.6,dur:len+1,g:.06,a:2.5,hold:len-3});
  if(r()<.6)tone(c,g,t+2+r()*2,{f:mf(74+Math.floor(r()*4)*2),dur:2.5,g:.012,a:.8});return len;},
};
// v0.30：港の環境音（21章）
Object.assign(AMBBED,{highway:[['bandpass',380,.6,.085],['highpass',3500,.7,.028]],futoufog:[['bandpass',1000,.6,.08],['lowpass',380,.7,.06]],harbor:[['lowpass',400,.7,.05]],harborfog:[['bandpass',1000,.6,.07],['lowpass',380,.7,.05]]});
Object.assign(AMBGEN,{harbor:(c,g,t,r)=>{const len=4+r()*2;waveSwell(c,g,t,len,.22,r);if(r()<.18)SEFN('amb_horn')(c,g,t+r()*2);return len*.7;},
 highway:(c,g,t,r)=>{const len=2.5+r()*3;if(r()<.6){const up=r()<.5,d=r()*1;let n=g;if(c.createStereoPanner){n=c.createStereoPanner();n.pan.setValueAtTime(up?-.8:.8,t+d);n.pan.linearRampToValueAtTime(up?.8:-.8,t+d+1.4);n.connect(g);}
  nz(c,n,t+d,{f:1400,f2:500,dur:1.4,g:.12,a:.6,q:.8});tone(c,n,t+d,{type:'sawtooth',f:120+r()*40,f2:80,dur:1.4,g:.025,a:.6,lp:600});}return len;},
 futoufog:(c,g,t,r)=>{const len=7;waveSwell(c,g,t,len,.18,r);[43,50].forEach(m=>tone(c,g,t,{f:mf(m),dur:len+1,g:.05,a:2,hold:len-2}));SEFN('amb_horn')(c,g,t+.5+r()*2);nz(c,g,t+.5,{ft:'bandpass',f:700,f2:2000,dur:3,g:.06,a:1.5,q:.5});return len;},
 harborfog:(c,g,t,r)=>{const len=5;waveSwell(c,g,t,len,.18,r);[43,50].forEach(m=>tone(c,g,t,{f:mf(m),dur:len+1,g:.04,a:2,hold:len-2}));if(r()<.35)SEFN('amb_horn')(c,g,t+r()*2.5);return len*.8;}});
function ambStop(f){if(!AMB||!C){AMB=null;return;}const A=AMB;AMB=null;clearInterval(A.timer);(A.beds||[]).forEach(s=>{try{s.stop(C.currentTime+f+.1)}catch(x){}});const t=C.currentTime;hold(A.g.gain,t);A.g.gain.linearRampToValueAtTime(0,t+f);setTimeout(()=>A.g.disconnect(),(f+7)*1000);}
// v0.40：曲ごとの大きさをそろえる（E の仕上げ・ラウドネスを同じ種類の曲の目安に±1 LU）。bgm() の入口の大きさに掛ける。正本：revremit-audio-list.md 30章
const BGMVOL={"ending_another_kuro":.85,"result_another_kuro":.85,"map_street":1.16,"map_touge":0.84,"map_circuit":1.14,"shop":0.85,"result":1.19,"theme_momo":1.24,"boss_kuuten":0.86,"theme_sora":1.24,"theme_rin":1.36,"theme_luna":1.4,"theme_kuro":1.16,"boss_itebosi":1.22,"theme_yuki":1.17,"rest":1.45,"tree_yuki":1.19,"tree_hina":1.15,"tree_sora":1.19,"tree_kaede":1.15,"tree_luna":1.2,"tree_kuro":1.16,"map_highway":0.85,"map_harbor":1.17,"ending_nana":1.15,"ending_kaede":0.87,"ending_luna":1.19,"ending_kuro":1.15,"ending_mio":0.88};
let KEEPPH=false;
function bgm(id){if(FARMON&&id!=='farm')return;const c=ok();if(!c)return;if(!(P&&P.id===id)&&!KEEPPH)PHASE=1;KEEPPH=false;if(!BGM[id]){console.warn('AUDIO: BGM がない',id);return;}
 if(P&&P.id===id)return;bgmStop(.4);
 const g=c.createGain();g.gain.value=0;g.gain.setValueAtTime(0,c.currentTime);g.gain.linearRampToValueAtTime(.7*(BGMVOL[id]||1),c.currentTime+.3);g.connect(bgmIn);
 const sg=SONGS[BGM[id].s];P={id,g,b:0,t:c.currentTime+.08,bd:barDur(sg)};
 const parts={};'DBHMXL'.split('').forEach(k=>{parts[k]=c.createGain();parts[k].gain.value=LAYERS.includes(k)?1:0;parts[k].connect(g);});P.parts=parts;
 const me=P;const tick=()=>{if(P!==me)return;while(me.t+me.bd<C.currentTime){me.t+=me.bd;me.b++;} /* v0.34：遅れた小節は飛ばす（まとめて鳴らない） */while(me.t<C.currentTime+1.0){renderBar(C,me.parts,id,me.b,me.t);me.t+=me.bd;me.b++;}};
 tick();me.timer=setInterval(tick,100);
}
function bgmStop(fade){if(!P||!C){P=null;return;}const p=P;P=null;clearInterval(p.timer);const t=C.currentTime,f=fade==null?.5:fade;
 hold(p.g.gain,t);p.g.gain.linearRampToValueAtTime(0,t+f);setTimeout(()=>p.g.disconnect(),(f+(p.bd||2)+.5)*1000);}
function redFilter(on){if(!C)return;const t=C.currentTime;hp.frequency.setTargetAtTime(on?650:20,t,.15);trem._d.gain.setTargetAtTime(on?.12:0,t,.15);}
function jingle(id,opt){if(FARMON)return;const c=ok();if(!c)return;const j=JINGLES[id];if(!j){console.warn('AUDIO: ジングルがない',id);return;}bgmStop(.15);
 const g=c.createGain();g.gain.value=LVJ[id]||1;g.connect(bgmIn);j.fn(c,g,c.currentTime+.05,opt||{});}

// ---------- v0.39（2026-11-27）：高速・港・最後の夜・ZERO の12場面の会話の音（text-add v0.22.74 51章・窓口 15:19）。正本：revremit-audio-list.md 29章 ----------
SE.push(
{id:'hw_lights',name:'高架の灯りが流れる（高速の入口。等間隔のオレンジの灯り＋風）',dur:3.2,fn:(c,o,t)=>{nz(c,o,t,{ft:'bandpass',f:500,f2:900,dur:3,g:.14,a:1,q:.6});
  for(let k=0;k<6;k++){const d=k*.42;nz(c,o,t+d,{f:2200,f2:900,dur:.32,g:.05*(1-k*.1),a:.1,q:1.4});tone(c,o,t+d,{f:mf(86),dur:.18,g:.008});}}},
{id:'exhaust_stack',name:'重なった排気音（残響の前。何台ぶんもの排気音が少しずつずれて重なる）',dur:3.4,fn:(c,o,t)=>{[[0,88,1],[.35,104,.8],[.7,79,.7],[1.05,118,.55],[1.4,96,.45]].forEach(([d,f,g])=>{
  tone(c,o,t+d,{type:'sawtooth',f,f2:f*1.35,dur:1.6,g:.05*g,a:.25,lp:700});nz(c,o,t+d,{ft:'lowpass',f:420,dur:1.5,g:.1*g,a:.2,q:.6});});
  nz(c,o,t+1.6,{ft:'bandpass',f:700,f2:300,dur:1.8,g:.06,a:.2,q:.8});}},
{id:'echo_unravel',name:'重なった音がひとつずつほどける（残響のあと）',dur:3,fn:(c,o,t)=>{[66,70,73,78].forEach((m,i)=>{const s=i*.45;
  tone(c,o,t,{f:mf(m-12),dur:.6+s,g:.04,a:.05,hold:s});tone(c,o,t+.6+s,{f:mf(m+12),dur:.6,g:.025});});}},
{id:'tunnel_exit',name:'最後の音がトンネルの出口へ走っていって、聞こえなくなる',dur:3.6,fn:(c,o,t)=>{let n=o;if(c.createStereoPanner){n=c.createStereoPanner();n.pan.setValueAtTime(-.5,t);n.pan.linearRampToValueAtTime(.7,t+3);n.connect(o);}
  tone(c,n,t,{type:'sawtooth',f:150,f2:96,dur:3.2,g:.05,a:.1,lp:900});nz(c,n,t,{f:1500,f2:400,dur:3.2,g:.12,a:.15,q:.9});tone(c,o,t+2.6,{f:mf(78),dur:1,g:.012,a:.2});}},
{id:'roadlog_open',name:'ROAD LOG が開く（記録の紙がめくれる＋読みこみの小さな音。どの ROAD LOG も同じ）',dur:1.2,fn:(c,o,t)=>{nz(c,o,t,{f:3000,f2:1200,dur:.18,g:.14,a:.01,q:.7});
  [0,.08,.16].forEach((d,i)=>tone(c,o,t+.25+d,{type:'square',f:mf(84+i*3),dur:.05,g:.02,lp:3000}));tone(c,o,t+.55,{f:mf(91),dur:.5,g:.02});}},
{id:'roadlog_close',name:'ROAD LOG を閉じる',dur:.6,fn:(c,o,t)=>{nz(c,o,t,{f:2400,f2:900,dur:.15,g:.1,a:.01,q:.7});tone(c,o,t+.08,{f:mf(79),dur:.35,g:.018});}},
{id:'crane_creak',name:'港のクレーンのきしみ（遠く・低い）',dur:2,fn:(c,o,t)=>{tone(c,o,t,{type:'sawtooth',f:170,f2:150,dur:1.2,g:.02,a:.3,lp:500});tone(c,o,t+.4,{type:'triangle',f:240,f2:205,dur:.9,g:.015,a:.2});nz(c,o,t+1,{ft:'lowpass',f:200,dur:.6,g:.08,a:.05});}},
{id:'fog_light',name:'霧の中のヘッドライト（にじむ低い光の音）',dur:3,fn:(c,o,t)=>{[38,45].forEach(m=>tone(c,o,t,{f:mf(m),dur:2.8,g:.06,a:1.2}));nz(c,o,t,{ft:'bandpass',f:1200,f2:700,dur:2.8,g:.04,a:1.2,q:.5});tone(c,o,t+.8,{f:mf(81),dur:1.8,g:.01,a:.6});}},
{id:'shutter_light',name:'ガレージのシャッターのすきまから朝の光（シャッターが少し上がる＋小鳥）',dur:3.4,fn:(c,o,t)=>{for(let k=0;k<7;k++)nz(c,o,t+k*.11,{f:900+k*40,dur:.09,g:.07,a:.005,q:2});
  nz(c,o,t+.85,{ft:'lowpass',f:300,dur:.25,g:.12,a:.005});[[1.3,96],[1.42,99],[2.1,96],[2.2,101]].forEach(([d,m])=>tone(c,o,t+d,{f:mf(m),f2:mf(m+2),dur:.08,g:.012}));
  [69,73,76].forEach((m,i)=>tone(c,o,t+1+i*.1,{f:mf(m+12),dur:2,g:.012,a:.5}));}});
SE.slice(-9).forEach(s=>{BYID[s.id]=s;}); // BYID はもう作ってあるので足す
Object.assign(LV,{hw_lights:2.2,exhaust_stack:2.6,echo_unravel:1.1,tunnel_exit:2.2,roadlog_open:2.5,roadlog_close:2.5,crane_creak:3.5,fog_light:1,shutter_light:3.2});
// ROAD LOG はどれも同じ形：1行目で開く・最後の行で閉じる（PROJECT ZERO の行に小さなノイズ）。roadlogCue(行の数, PROJECT ZERO の行)
const roadlogCue=(n,z)=>{const r={0:[F('bgmDuck',[3,.4]),S('roadlog_open')]};if(z!=null)r[z]=[S('noise',{vol:.25})];r[n-1]=(r[n-1]||[]).concat([S('roadlog_close',{},2.4)]);return r;};
Object.assign(CUES,{
 highway_area:{0:[S('hw_lights')]},
 highway_boss_pre:{0:[F('quiet',[.6,1.2]),S('exhaust_stack')],1:[F('ambient',['highway',.25,2])],2:[S('zankyou_enter')],4:[F('quiet',[1,.4])]},
 highway_boss_post:{0:[S('echo_unravel')],1:[S('tunnel_exit'),F('ambientStop',[4],1.2)],2:[S('light_home')]},
 roadlog_highway:roadlogCue(5,3),
 roadlog_harbor:roadlogCue(5,3),
});
CUES.harbor_area[0]=CUES.harbor_area[0].concat([S('crane_creak',{},1.2)]);
CUES.harbor_boss_pre[1]=CUES.harbor_boss_pre[1].concat([S('fog_light',{},.4)]);
CUES.zero_ed[9]=[S('shutter_light'),[1.6,'bgm','ending']];
// v0.42：①の試作（v0.22.202）では高速のボスの前後の場面の key が hw_boss_pre／hw_boss_post（港も hb_boss_pre／hb_boss_post）。text の key と同じ表を引けるように
Object.assign(CUES,{hw_boss_pre:CUES.highway_boss_pre,hw_boss_post:CUES.highway_boss_post,hb_boss_pre:CUES.harbor_boss_pre,hb_boss_post:CUES.harbor_boss_post});

// v0.47：KURO アナザーの ROAD LOG No.011〜013（text 60-10・5行・4行目＝PROJECT ZERO／No.012 は黒塗りの行に小さなノイズ）。roadlogCue のあとに置く
Object.assign(CUES,{roadlog_another_1:roadlogCue(5,3),roadlog_another_2:roadlogCue(5,3),roadlog_another_3:roadlogCue(5,3)});
// v0.48：①の会話の画面が通信の行で comm_open／comm_close／comm_glitch／comm_blip を鳴らす（12-01 ①の答え）→ cue の通信の音を外した（MIO の op 2行目も）
// v0.49：KURO アナザーのエリアのボスの色かえ（③ 12-01：データの key＝もとの key＋_ak）。曲・攻撃の音・第2形態の天候は、_ak を外したもとのボスのまま。残夜のデータの key は zan_ya
const akBase=k=>String(k==null?'':k).replace(/_ak$/,'');
Object.assign(BOSSBGM,{zan_ya:'boss_zanya'});
{const EA=ENEMYATK;ENEMYATK=k=>{k=akBase(k);return k==='zan_ya'?'zanya_atk':EA(k);};}
// v0.50：①の答え（12-01 09:07）：①の画面が通信の音を鳴らすのは、MIO がその場にいない場面の MIO の通信の行だけ。MIO 以外（こゆき・アナザーのガレージの子）の通信の行は cue で鳴らす（その場面で最初の通信の行に comm_open）
CUES.another_ed[1]=[S('comm_open')];                    // 60-9 2行目：こゆきの通信
CUES.another_a1_end[2]=[S('comm_open')];                // 60-2 3行目：りんの通信
CUES.another_a2_first[1]=[S('comm_open')];              // 60-3 2行目：るなの通信
CUES.another_a3_first[2]=CUES.another_a3_first[2].concat([S('comm_open',{},.2)]); // 60-5 3行目：そらの通信
// v0.51：アナザーの終わり（60-9）の1〜7行目（こゆきの通信・まだ裏の道）に、うすい夜明けの環境音。8行目のガレージで止める
CUES.another_ed[0]=[F('ambient',['dawn',.25,2])];CUES.another_ed[7]=[F('ambientStop',[1.5])].concat(CUES.another_ed[7]);
// v0.52：MIO のオープニング（mio_op）2行目のこゆきの通信は、①の画面が通信の行として鳴らす（design 26-54・v0.22.286・行に印 comm を付ける＝①への頼み）→ cue の comm_open は外す（二重にしない）
delete CUES.mio_op[1];
window.AUDIO={
 VERSION:'0.52',SE_IDS:SE.map(s=>s.id).concat(Object.keys(ALIAS)),BGM_IDS:Object.keys(BGM),JINGLE_IDS:Object.keys(JINGLES),
 unlock(){const c=ok();if(c){const b=c.createBuffer(1,1,22050),s=c.createBufferSource();s.buffer=b;s.connect(c.destination);s.start(0);}return !!c;},
 se:playSE,
 attack(dmg){playSE(dmg>=20?'card_attack_l':dmg>=10?'card_attack_m':'card_attack_s');},
 setCar(cr){car=Object.assign({},YUKI,cr||{});if(cr&&cr.cvt!=null)engType=cr.cvt?'cvt':'real';}, // v0.32：{cvt:true}＝MIO の CVT（coreLo・coreHi＝帯の芯。なければ帯のまん中 40%）
 engineBurst,
 overrev(){engineBurst(car.limit-400,car.limit,{limiter:true,dur:1.4});playSE('overrev');},
 blow(){engineStopNow();playSE('engine_blow');bgmStop(.05);},
 engineStop:engineStopNow,
 setEngineType(t){engType=t==='cvt'?'cvt':'real';}, // v0.32：'cvt'＝MIO の CVT（engine_cvt）。'real'（ほかの子）にもどす
 bgm,bgmStop,redFilter,jingle,
 // v0.25：フルオート周回。true＝farm の曲だけにして、ランの中の bgm()・jingle()・エンジン音を止め、SE を 0.3 倍に。false＝もどす（次に呼ばれた bgm から）
 farmMode(on){FARMON=!!on;if(FARMON){engineStopNow();if(RL){const R=RL;RL=null;try{R.e.stop(C.currentTime)}catch(x){}}bgmStop(.6);setTimeout(()=>{if(FARMON)bgm('farm');},650);applyVol();}
  else{bgmStop(.6);applyVol();}},
 bgmFor(kind,who){const id=kind+'_'+String(who||'').toLowerCase();bgm(BGM[id]?id:kind);}, // v0.23：その子の版があればそれ、なければ共通（例：bgmFor('tree','HINA')）
 bgmPhase(n,opt){PHASE=n||1;if(opt&&opt.cut&&P&&C){const id=P.id;bgmStop(.12);KEEPPH=true;bgm(id);}}, // v0.11：曲の後半へ（次の小節から・先読みのぶん 1〜2小節あと）。bgm() で別の曲にすると 1 にもどる。
 // v0.46：{cut:true}＝今すぐ次の形の頭から鳴らす（先に並べた小節を 0.12秒で消して、同じ曲をその形の1小節目から。演出の長さに合わせたいとき）
 // v0.12（β のあと）：影線の2台目のエンジン（勝ったら false で1台にもどす）／KURO の心拍（耐久の割合 0〜1。null で止める）／場面の環境音（今は 'wave'＝潮騒の波）
 engineGhost(on){ghost=!!on;if(!on&&cur2&&C){cur2.fade?cur2.fade(C.currentTime,.4):0;}},
 // v0.28：KURO の心拍（エンジン音のかわり。エンジンのつまみで大きさが変わる）。bpm を渡すとその速さで鳴りつづけ、呼ぶたびに速さが変わる。null で止める
 // v0.29：会話の行の音（key＝text の key・i＝行の番号 0 から）。表にない行は何もしない
 // v0.37：敵の攻撃の音（敵の key・{form}）。今の SND.se("enemy_attack") のかわりに呼ぶ
 enemyAtk(key,opt){const id=ENEMYATK(key);playSE(id,opt||{});return id;},
 cue(key,i){const L=CUES[key]&&CUES[key][i];if(!L)return false;L.forEach(([d,k,n,p])=>setTimeout(()=>{try{if(k==='se')playSE(n,p);else if(k==='jingle')jingle(n,p);else if(k==='bgm')bgm(n);else if(k==='stop')bgmStop(.4);else if(k==='fn'&&typeof window.AUDIO[n]==='function')window.AUDIO[n](...p);}catch(e){console.warn('AUDIO.cue',key,i,e)}},d*1000));return true;},
 cueKeys(){return Object.keys(CUES);},
 bossBgm(key){return BOSSBGM[key]||BOSSBGM[akBase(key)]||null;}, // v0.49：アナザーの色かえ（key の終わりの _ak）は、もとのボスの曲
 kuroHeart(bpm){if(bpm==null){clearInterval(KH.t);KH.t=null;KH.b=null;return;}KH.b=Math.max(40,Math.min(220,bpm));if(FARMON)return;const c=ok();if(!c)return;
  // v0.34：心拍を音の時計で予約する（setTimeout のゆれ・裏のタブで間が空くのをなくす）。速さが変わったら次の拍から
  if(KH.t)return;KH.n=c.currentTime+.02;KH.t=setInterval(()=>{if(KH.b==null||!C){clearInterval(KH.t);KH.t=null;return;}if(KH.n<C.currentTime-.2)KH.n=C.currentTime+.02;
   while(KH.n<C.currentTime+.35){const s=BYID.kuro_beat,g=C.createGain();g.gain.value=(LV.kuro_beat||1);g.connect(BUS.engine);s.fn(C,g,KH.n,{bpm:KH.b});const n0=KH.n;setTimeout(()=>g.disconnect(),Math.max(0,(n0-C.currentTime)*1000)+900);KH.n+=60/KH.b;}},90);}, heart(hp){clearTimeout(hbT);hbT=null;if(hp==null)return;hbHP=Math.max(0,Math.min(1,hp));const go=()=>{playSE('heartbeat',{hp:hbHP});hbT=setTimeout(go,60000/(70+(1-hbHP)*90));};go();},
 ambient(id,v,fade){ambStop(.3);const c=ok();if(!c||!AMBGEN[id])return;const g=c.createGain();g.gain.value=0;g.gain.setValueAtTime(0,c.currentTime);g.gain.linearRampToValueAtTime(v==null?.6:v,c.currentTime+(fade==null?2:fade));g.connect(BUS.amb);
  const r=rng(17),A={g,t:c.currentTime+.05,id,beds:ambBed(c,g,id,c.currentTime+.05)};const gen=AMBGEN[id];A.timer=setInterval(()=>{if(A.t<C.currentTime-1)A.t=C.currentTime+.05;while(A.t<C.currentTime+2)A.t+=gen(C,g,A.t,r);},250);AMB=A;},
 ambientVol(v,fade){if(AMB&&C){const t=C.currentTime;hold(AMB.g.gain,t);AMB.g.gain.linearRampToValueAtTime(v,t+(fade==null?1:fade));}},
 ambientStop(fade){ambStop(fade==null?3:fade);},
 // v0.22：天候（design 10-16 の id）→ 環境音。ふつうのマスは小さく、ボスの第2形態（{boss}）はそのボスの版で少し大きく。dry（ドライ）は止める
 weather(wx,opt){const B={zankyou:'downpour',hw_boss:'downpour',futou:'futoufog',hb_boss:'futoufog',zankou:'downpour',byakuya:'blizzard',zerogou:'fog',kuuten:'rain',sanka:'petals',miketsu:'dawn',boss1:'downpour',boss2:'blizzard',boss3:'fog'};
  const W={rain:'rain',snow:'snow',fog:'fog',dawn:'dawn'};const b=opt&&opt.boss&&akBase(opt.boss),hb=opt&&opt.area==='harbor',hw=opt&&opt.area==='highway';let id=b?(B[b]||W[wx]):W[wx];if(!b&&hb)id=wx==='fog'?'harborfog':(id||'harbor');if(!b&&hw&&(!id||id==='dawn'))id='highway';if(!id){ambStop(2);return;}
  if(AMB&&AMB.id===id){this.ambientVol(b?.45:.35,1);return;}this.ambient(id,b?.45:.35,b?1:2);},
 // v0.14（β のあと・SORA 編の無音）：場面ぜんぶ（BGM・SE・エンジン）を level（0〜1）までしぼる。quiet() か quiet(1) でもどす
 quiet(level,fade){const c=ok();if(!c)return;const t=c.currentTime,v=level==null?1:Math.max(0,Math.min(1,level));hold(DUCK.gain,t);DUCK.gain.linearRampToValueAtTime(v,t+(fade==null?1:fade));},
 // BGM だけを一瞬下げる（sec 秒。サーキットの「音が消えている所」・零号の形が止まる所）
 bgmDuck(sec,level){const c=ok();if(!c)return;const t=c.currentTime,l=level==null?.12:level,h=sec==null?1:sec;hold(BDK.gain,t);BDK.gain.linearRampToValueAtTime(l,t+.08);BDK.gain.setValueAtTime(l,t+.08+h);BDK.gain.linearRampToValueAtTime(1,t+.5+h);},
 // エンジン音を小さく・こもらせる（無音の戦闘の間。false でもどす）
 engineMuffle(on){const c=ok();if(!c)return;engMuf=on?.45:1;const t=c.currentTime;ENGLP.frequency.setTargetAtTime(on?900:20000,t,.2);BUS.engine.gain.setTargetAtTime(vol.engine*engMuf,t,.2);},
 // v0.21：ギアで重なる BGM。bgmLayers(['D','B','H','M','X'] か 'DBH')／bgmGear(速)／setGearLayers({1:'DB',…})。bgm() で曲が変わっても今のパートのまま
 bgmLayers(ls,fade){setLayers(ls,fade);},bgmGear(n,opt){if(opt&&opt.max)setLayers(gearParts(n|0,opt.max|0),null,true);else setLayers(GEARMAP[Math.max(1,Math.min(8,n|0))]||'DBHMX');},setGearLayers(m){Object.assign(GEARMAP,m||{});},
 // v0.21：レッドゾーンのエンジン音。true＝入る瞬間の red_enter ＋ 高い回転のループ（小さく・こもらせて BGM のじゃまをしない）／false＝0.4秒で消える
 redLevel(v){REDLV=Math.max(0,Math.min(1,v));if(RL&&RL.lg&&C)RL.lg.gain.setTargetAtTime(REDLV,C.currentTime,.1);}, // v0.22：設定「ふつう＝1／弱め＝.5／切＝0」
 redLoop(on,opt){const c=ok();if(!c)return;const t=c.currentTime;if(opt&&opt.level!=null)REDLV=Math.max(0,Math.min(1,opt.level));
  if(on&&!RL&&REDLV>0){playSE('red_enter',{vol:Math.max(.4,REDLV)});const lg=c.createGain();lg.gain.value=REDLV;lg.connect(BUS.engine);const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2400;lp.connect(lg);
   const e=makeEngine(c,lp,'real',car),rp=Math.round((car.red+car.limit)/2);e.start(t+.03,.13);e.set(rp,t+.03,0);RL={e,lg};}
  else if(!on&&RL){const R=RL;RL=null;R.e.fade(t,.4);setTimeout(()=>{try{R.e.stop(C.currentTime)}catch(x){}},450);}},
 setVolume(k,v){if(k in vol){vol[k]=Math.max(0,Math.min(1,v));applyVol();}},
 mute(m){muted=!!m;applyVol();},
 get state(){return C?C.state:'none';},
 // 試聴ページ・書き出し用（ゲームからは使わない）
 _lab:{get phase(){return PHASE;},BGMVOL,makeEngine,AMBGEN,ambBed,gearParts,LVJ,SE,LV,burst,ghostBurst,waveSwell,rng,renderBar,SONGS,BGM,JINGLES,barDur,YUKI,setPhase(n){PHASE=n||1;}}
};
})();
