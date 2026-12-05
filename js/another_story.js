"use strict";
/* ===== ★v0.22.303 AN-3 KURO アナザーの話と演出（design 27-7・text-add 60章・82-4・audio v0.52 の cue） =====
   場面は TEXT.scenes の key（60章）で引く。文がまだない場面は何も出さずに先へ（showScene は場面がなければ done を呼ぶ）。
   - ランのはじめ：初回 another_a{n}_first／2回目から another_a{n}_first_short（82-4）。本編の KURO の op・run_start は出さない。
   - エリアの入り口：本編の会話（こゆきの通信など）は出さず、見出しだけ。
   - エリアのボスの前後：色かえのボス（_ak）は会話なし。残夜の前は初回だけ another_boss_pre（2回目からは SE zanya_enter だけ）。
   - 残夜の第2形態（体力 50%）：音は①がいつも鳴らす（dawn_break → zanya_phase・bgmDuck(2.4,.15)・2.4秒で bgmPhase(2,{cut:true}）＝ cue と同じ並び）。
     会話 another_boss_phase2 は初回だけ戦闘の小窓の行（零号の形が変わるときと同じ出し方）で出す（cue は呼ばない＝音は二重にならない）。
   - 夜の終わり：A1＝another_a1_end（初回）・A2＝another_a2_end（初回）・A3＝another_boss_post（初回）→ another_ed（初回）／another_ed_short（2回目から）→ リザルト。
   - 全クリアで一枚絵 cgN を図鑑に（RR2.mark）・「一枚絵が図鑑に入った：{name}」（82-3）。ROAD LOG は 60-10 の key（AN_LOG）がそろったら同じ形で。 */
(function(){
const W=(name,fn)=>{const f=window[name];if(typeof f!=="function")return;window[name]=fn(f)};
const T=k=>(window.anT?anT(k):k);
const AN=()=>typeof G!=="undefined"&&G&&G.another||null;
const nNo=A=>+String(A).slice(1);
const seen=k=>!!(seenGet()||{})[k];
const has=k=>!!(TEXT.scenes&&TEXT.scenes[k]);
const AN_CG={A1:"another_cg1",A2:"another_cg2",A3:"another_cg3"};
const AN_CGN={A1:"another_cg1_name",A2:"another_cg2_name",A3:"another_cg3_name"};
const AN_CGT={another_cg1_name:"夜のままの道",another_cg2_name:"黒塗りの3行目",another_cg3_name:"裏の道の朝",unlock_another_cg:"一枚絵が図鑑に入った：{name}"};/* 82-2・82-3 */
const TT=k=>(TEXT.ui&&TEXT.ui[k])||AN_CGT[k]||"";
/* 60-10 の ROAD LOG（夜ごとに1本・初めての全クリアで） */
const AN_LOG={A1:"roadlog_another_1",A2:"roadlog_another_2",A3:"roadlog_another_3"};
/* ★v0.22.303 text-add 60章（シナリオ班の AN-3 の文 12-05・text-add v0.22.110 83章）。行＝[話す人, 文, 表情]・c＝通信の行（印だけ・MIO 以外は音なし）・h＝MIO がその場にいる行（通信にしない）。bgs＝[行, 絵]（null＝今のエリアの絵） */
const AN_SC={
 another_a1_first:{bg:"opening",bgs:[[2, "another_cg1"], [4, "opening"]],lines:[
  {l:[null, "朝が来た夜から、いくつか日がたった。<br>.50 CAL のガレージ。"]},
  {l:[null, "筐体の画面のすみで、ROAD の枠が<br>朝の色で光っている。"]},
  {l:[null, "その空のいちばん端に、細い線が一本。<br>そこだけ、夜のままだった。"]},
  {l:["KURO", "……やっぱり、あった。", "normal"]},
  {l:["MIO", "黒羽ちゃん？　それ、マップの外です。<br>道……なんでしょうか。", "normal"],h:1},
  {l:["KURO", "裏の道だよ、みおみお。<br>朝になっても、消えなかったとこ。", "normal"]},
  {l:["YUKI", "……行く気？", "normal"]},
  {l:["KURO", "くひひっ♪　見つけちゃったら、<br>行くしかないじゃん？", "normal"]},
  {l:["YUKI", "……ひとりで行かないで。", "normal"]},
  {l:["KURO", "……ごめんね、こゆきちゃん。<br>ひとりで読まなきゃいけない行なの。", "serious"]},
  {l:["NANA", "「行」……？　クロ、あなた、<br>まさか、あのルールの――", "normal"]},
  {l:["KURO", "3行目。<br>……ナナ様、勘がいいね〜。", "normal"]},
  {l:["MIO", "……通信は、みおが切りません。<br>みんなも、ここにいます。", "normal"],h:1},
  {l:["KURO", "うん。それなら、迷子にならないね♪", "normal"]}]},
 another_a1_end:{bg:null,bgs:[],lines:[
  {l:[null, "裏の道は、走るほど暗くなった。<br>朝の街の、すぐ裏側。"]},
  {l:["KURO", "朝の街って、裏から見ると<br>こんな感じなんだ〜。", "normal"]},
  {l:["RIN", "クロちゃん、地図に印をつけたわ。<br>道は、奥へ一本だけね。", "normal"],c:1},
  {l:["KURO", "りんりん、ありがと。<br>一本なら、まちがえようがないね。", "normal"]},
  {l:[null, "ポケットの中で、何かが光った。<br>――ROAD LOG No.011"]}]},
 another_a2_first:{bg:null,bgs:[],lines:[
  {l:[null, "二つ目の夜。<br>裏の道に、星が一つもない。"]},
  {l:["LUNA", "くろ。……その空、星がないの。<br>止まっているんじゃなくて、ないの。", "normal"],c:1},
  {l:["KURO", "ルナ姉が言うと、<br>ほんとにこわいんだよね〜。", "normal"]},
  {l:["HINA", "クロっち、ちゃんと帰ってきてね！<br>ひな、ここで待ってるから！", "normal"],c:1},
  {l:["KURO", "ひなっちの声、よく聞こえるよ。<br>……うん。帰るよ。", "normal"]}]},
 another_a2_end:{bg:"another_cg2",bgs:[],lines:[
  {l:[null, "道のまん中に、看板が一枚立っていた。<br>字は、ほとんど黒く塗られている。"]},
  {l:["KURO", "……あった。3行目。", "normal"]},
  {l:["KURO_IN", "〈1行目は、前に見つけた。<br>2行目は、ROAD が開いてから〉"]},
  {l:["KURO_IN", "〈3行目は……<br>朝が来ないと、読めなかったんだ〉"]},
  {l:["MIO", "読めますか……？<br>黒羽ちゃん。", "normal"],c:1},
  {l:["KURO", "前のほうだけ。", "serious"]},
  {l:["KURO", "「朝が来たあとも、道は残る。」", "serious"]},
  {l:["KURO", "……そのあとは、まだ黒いまま。", "serious"]},
  {l:[null, "看板の向こうで、夜が濃くなった。<br>――ROAD LOG No.012"]}]},
 another_a3_first:{bg:null,bgs:[],lines:[
  {l:[null, "三つ目の夜。<br>裏の道の奥から、だれかの声がする。"]},
  {l:[null, "「まだ、朝にしないで」<br>いくつもの声が、重なっている。"]},
  {l:["SORA", "……音が、ぜんぶ夜の音だ。<br>朝の音が、一個もない。", "normal"],c:1},
  {l:["KAEDE", "クロ。奥におるやつ、<br>帰りたないって顔しとるで。", "normal"],c:1},
  {l:["KURO", "わかるよ、かえでん。<br>……クロも、夜のほうが好きだもん。", "normal"]},
  {l:["MOMO", "クロちゃん。帰ってきたら、<br>みんなで朝ごはんにしようね。", "normal"],c:1},
  {l:["KURO", "もも姉の朝ごはんなら、<br>ちょっとだけ朝も好きになれるかも♪", "normal"]}]},
 another_boss_pre:{bg:"fx:boss_intro",bgs:[],lines:[
  {l:[null, "裏の道の、いちばん奥。<br>夜が、ひとかたまりになっていた。"]},
  {l:["MIO", "名前は……「残夜《ざんや》」。<br>朝を迎えたくなかった夜の、記録です。", "normal"],c:1},
  {l:["MIO", "楽しかった夜とか、<br>帰りたくなかった夜が……たくさん。", "normal"],c:1},
  {l:["GHOST:残夜", "……まだ、朝にしないで。"]},
  {l:["KURO", "うん。わかる。<br>クロも、夜が終わるのはさみしい。", "normal"]},
  {l:["KURO", "……でも、朝が来ないと<br>読めない行も、あったんだよ。", "normal"]},
  {l:["KURO", "だから、送るね。<br>くひひっ♪　いたずらは、ここまで。", "normal"]}]},
 another_boss_phase2:{bg:null,bgs:[],lines:[
  {l:[null, "裏の道の空のふちが、白くなりかける。"]},
  {l:["GHOST:残夜", "……夜を、かえして。"]},
  {l:[null, "赤いグリッチが走って、<br>空が、夜の色にぬりもどされていく。"]},
  {l:["KURO", "それ、クロのいたずらとおんなじ。<br>……じゃあ、やり返し方も知ってるよ。", "normal"]}]},
 another_boss_post:{bg:null,bgs:[[4, "another_cg3"]],lines:[
  {l:[null, "ぬりもどされた夜が、はがれていく。"]},
  {l:["GHOST:残夜", "……ああ。朝って、こんな色。"]},
  {l:[null, "夜のかたまりがほどけて、<br>光は、それぞれの「帰りたくなかった夜」へ。"]},
  {l:["MIO", "届きました……。<br>楽しかった夜の、持ち主のところへ。", "normal"],c:1},
  {l:[null, "裏の道に、朝の光がさしこむ。<br>クロの影が、長くのびた。"]},
  {l:[null, "――ROAD LOG No.013"]}]},
 another_ed:{bg:null,bgs:[[7, "ending_garage"]],lines:[
  {l:[null, "朝の裏の道を、クロはゆっくり漕いだ。"]},
  {l:["YUKI", "……クロ。", "normal"],c:1},
  {l:["KURO", "わ、こゆきちゃん？<br>通信、こゆきちゃんに変わってる。", "normal"]},
  {l:["YUKI", "……迎えに来た。<br>道の出口、こっちから見えてる。", "normal"],c:1},
  {l:["KURO", "……ひとりで行くって言ったのに。", "serious"]},
  {l:["YUKI", "……読むのは、ひとりでいい。<br>帰りは、みんなで。", "normal"],c:1},
  {l:["KURO", "……くひひっ。<br>こゆきちゃんには、かなわないなぁ〜。", "normal"]},
  {l:[null, "目を開けると、ガレージだった。<br>シャッターのすきまから、朝の光。"]},
  {l:["NANA", "クロ。……3行目は、<br>なんと書いてありましたの？", "normal"]},
  {l:["KURO", "「朝が来たあとも、道は残る。」<br>……前のほうだけ、ね。", "normal"]},
  {l:["RIN", "だから ROAD は、朝のあとも<br>消えなかったのね。", "normal"]},
  {l:["KURO", "うん。あとの半分は……<br>まだ、黒いまま。", "serious"]},
  {l:["KURO", "次は、みんなで読もっか♪<br>……ひとりで読むの、ちょっとさみしかったし。", "normal"]},
  {l:["MOMO", "ふふ。じゃあ、まずは朝ごはんね。<br>11人前……じゃなくて、10人前。", "normal"]},
  {l:["KURO", "もも姉、今わざとまちがえたでしょ〜。", "normal"]}]},
 another_ed_short:{bg:"ending_garage",bgs:[],lines:[
  {l:["KURO", "くひひっ♪　裏の道も、もう朝だね。", "normal"]}]},
};
const AN_LOGS={
 roadlog_another_1:{title:"PROJECT ZERO - ROAD LOG No.011",file:1,lines:[["FILE", "ROAD の空の記録。<br>朝が来た日から、毎日の色。"], ["FILE", "一か所だけ、色の欄が空いている。<br>「夜のまま」"], ["FILE", "空いている場所：マップの外、<br>街のすぐ裏側。"], ["FILE", "記録を集めた人の欄：PROJECT ZERO"], ["KURO_IN", "〈朝のあとも、夜は残ってた。<br>……クロの好きな時間が〉"]]},
 roadlog_another_2:{title:"PROJECT ZERO - ROAD LOG No.012",file:1,lines:[["FILE", "「もう一つのルール」の写し。"], ["FILE", "1行目「十人がそろったとき……」"], ["FILE", "2行目「送り先のない記録は、<br>最後に一つの場所へ集まる」"], ["FILE", "3行目「朝が来たあとも、道は残る。<br>■■■■■■■■■■■」"], ["KURO_IN", "〈4行目は、まだ見えない。<br>……あるのかも、わからない〉"]]},
 roadlog_another_3:{title:"PROJECT ZERO - ROAD LOG No.013",file:1,lines:[["FILE", "夜の記録の束。<br>帰り道の時刻が、どれも遅い。"], ["FILE", "メモの欄：「もう少しだけ」<br>「まだ帰りたくない」「楽しかった」"], ["FILE", "送り先：一つずつ、ちがう町。"], ["FILE", "記録を集めた人の欄：PROJECT ZERO"], ["KURO_IN", "〈楽しい夜は、終わるからいいんだよ。<br>……クロ、ちょっとだけわかった〉"]]},
};
const AN_ZANYA={enemy_zanya_name:"残夜（ざんや）",enemy_zanya_desc:"朝を迎えたくなかった夜の記録の集まり。楽しい夜ほど、重い。",enemy_zanya_line1:"……まだ、朝にしないで。",enemy_zanya_line2:"……夜を、かえして。",enemy_zanya_line3:"……ああ。朝って、こんな色。"};
/* TEXT へ入れる（text.js に同じ key が入ったら、そちらが勝つ） */
if(typeof TEXT!=="undefined"){TEXT.scenes=TEXT.scenes||{};
 Object.entries(AN_SC).forEach(([k,v])=>{if(TEXT.scenes[k])return;TEXT.scenes[k]={bg:v.bg||undefined,bgs:v.bgs.length?v.bgs:undefined,lines:v.lines.map(o=>Object.assign(o.l.slice(),o.c?{comm:1,cq:o.l[0]==="MIO"?0:1}:{},o.h?{nocomm:1}:{}))}});
 Object.entries(AN_LOGS).forEach(([k,v])=>{if(!TEXT.scenes[k])TEXT.scenes[k]=v});
 TEXT.names=TEXT.names||{};if(!TEXT.names.KURO_IN)TEXT.names.KURO_IN=TEXT.names.KURO||"クロ";
 TEXT.ui=TEXT.ui||{};Object.entries(AN_ZANYA).forEach(([k,v])=>{if(!TEXT.ui[k])TEXT.ui[k]=v});
 TEXT.edesc=Object.assign({},TEXT.edesc);if(!TEXT.edesc.zan_ya)TEXT.edesc.zan_ya=TEXT.ui.enemy_zanya_desc}
/* 通信の印：MIO がガレージにいる行（h）は通信にしない／MIO 以外の通信の行（cq）は印だけで、通信の音（comm_open・comm_close・comm_blip）は鳴らさない（音は cue の表） */
if(typeof mioComm==="function"){const m0=mioComm;window.mioComm=function(s,i){const l=s&&s.sc&&s.sc.lines[i];if(l&&l.nocomm)return false;return m0.apply(this,arguments)}}
if(typeof SND!=="undefined"&&typeof SND.se==="function"){const s0=SND.se;SND.se=function(id){try{if(/^comm_(open|close|blip)$/.test(id)&&S.sc&&S.sc.sc){const L=S.sc.sc.lines,c=L[S.sc.i],p=L[S.sc.i-1];if((c&&c.cq)||(id!=="comm_blip"&&p&&p.cq)){if(id!=="comm_blip")return;id="text_blip"}}}catch(e){}return s0.apply(this,[id].concat([].slice.call(arguments,1)))}}
window.ANOTHER_STORY={AN_LOG,AN_CG};
/* ★v0.22.306 AD・QA：一枚絵は「その夜の全クリア」でだけ図鑑に入れる（A1＝cg1・A2＝cg2・A3＝cg3）。会話で絵を見せたとき（②の seen_img）には入れない＝はじめの会話の cg1・残夜のあとの cg3 で先に入らない */
/* 前の版で先に入ってしまった一枚絵は、まだクリアしていない夜の分を図鑑から外す（タイトルを開くとき） */
W("showTitle",f=>function(){try{const c=window.RR2&&RR2.cx&&RR2.cx(),k=window.anotherProf&&anotherProf();if(c&&c.img&&k){let n=0;Object.entries(AN_CG).forEach(([A,id])=>{if(c.img[id]&&!k.clear.includes(A)){delete c.img[id];n++}});if(n)SAVE.auto()}}catch(e){}return f.apply(this,arguments)});
if(window.RR2&&typeof RR2.mark==="function"){const mk0=RR2.mark;RR2.mark=function(k,id){if(k==="img"&&/^another_cg\d$/.test(String(id))&&S.anCgOK!==id)return;return mk0.apply(this,arguments)}}
/* 82-4 2回目からの短いはじめ（1行）。60章の場面と同じく、text.js に入ったらそちらが勝つ */
[["another_a1_first_short","くひひっ♪　また、端っこから行くよ〜。"],["another_a2_first_short","星のない夜。……ちゃんと、帰るからね。"],["another_a3_first_short","奥で、まだ呼んでる。……行こっか。"]].forEach(([k,t])=>{if(TEXT.scenes&&!TEXT.scenes[k])TEXT.scenes[k]={bg:"opening",lines:[["KURO",t,"normal"]]}});

/* ---- 1. ランのはじめ：本編の KURO の場面の代わりに、アナザーの夜のはじめ ---- */
const A_BG=k=>{try{window.A?0:0;A.bgKey=k}catch(e){}};
const START_KEYS=/^(kuro_op|run_start_kuro|run_start_ally|run_start)$/;
W("showScene",f=>function(key,done){const A=AN();
  if(A&&START_KEYS.test(key)){try{if(G&&G.map&&typeof AREA_BG!=="undefined")A_BG(AREA_BG[curArea().key]||"street")}catch(e){}/* 「そのエリアの背景」＝夜の1つ目のエリア */const k=`another_a${nNo(A)}_first`,ks=k+"_short",use=!seen(k)&&has(k)?k:has(ks)?ks:null;if(!use){done&&done();return}return f.call(this,use,done)}
  if(A&&key==="zan_ya_pre"){if(!seen("another_boss_pre")&&has("another_boss_pre"))return f.call(this,"another_boss_pre",done);S.anZEnter=1;done&&done();return}
  if(A&&/_ak_(pre|post)$/.test(key)){done&&done();return}
  return f.apply(this,arguments)});
/* エリアの入り口：見出しだけ（本編の会話は出さない） */
W("areaIntro",f=>function(ai,done){if(!AN())return f.apply(this,arguments);const a=AREAS[ai];if(!a||!TEXT.scenes.__t){done&&done();return}TEXT.scenes.__t.title=`エリア${ai+1}　${a.n}`;showScene("__t",done)});
/* 残夜に入るとき（会話なしの回）：zanya_enter */
const zSay=(k,ms)=>setTimeout(()=>{try{if(window.SCREEN==="battle"&&B&&B.key==="zan_ya")toast2(`${ENEMIES.zan_ya.n}：${TEXT.ui[k]||AN_ZANYA[k]}`,120,3200)}catch(e){}},ms||900);
/* 残夜の戦闘の一言（60-11）：会話の場面を出さない回（2回目から）だけ。line1＝始まり・line2＝第2形態・line3＝倒したとき */
W("enterBattle",f=>function(){const r=f.apply(this,arguments);try{if(AN()&&B&&B.key==="zan_ya"&&S.anZEnter&&S.anZB!==B){S.anZB=B;S.anZEnter=0;SND.se("zanya_enter");zSay("enemy_zanya_line1")}}catch(e){}return r});

/* ---- 2. 残夜の第2形態の変わり目 ---- */
W("afterAct",f=>function(r,rpm0){const ph=!!(B&&B.key==="zan_ya"&&B.ev&&B.ev.some(e=>e.k==="phase")&&!B.sim);const out=f.apply(this,arguments);
  if(ph&&!(G&&G.fullAuto)){try{SND.se("dawn_break");setTimeout(()=>{try{SND.se("zanya_phase");SND.call(A=>{A.bgmDuck&&A.bgmDuck(2.4,.15);setTimeout(()=>{try{A.bgmPhase&&A.bgmPhase(2,{cut:true})}catch(e){}},2400)})}catch(e){}},600)}catch(e){}
    try{const k="another_boss_phase2";if(!has(k)||seen(k))zSay("enemy_zanya_line2",3000);if(has(k)&&!seen(k)){(SAVE.cur.profile.seen=SAVE.cur.profile.seen||{})[k]=1;S.toastQ=TEXT.scenes[k].lines.slice();S.toastT=Date.now();[2500,5000,7500].forEach(t=>setTimeout(()=>{if(window.SCREEN==="battle"&&B&&!B.over&&!busy())renderBattle()},t+30))}}catch(e){}}
  try{if(B&&B.key==="zan_ya"&&r==="win"&&!B.sim&&AN()&&seen("another_boss_post"))zSay("enemy_zanya_line3",200)}catch(e){}
  return out});

/* ---- 3. 夜の終わり ---- */
W("nextRow",f=>function(){const A=AN();if(!A)return f.apply(this,arguments);
  const prev=G.map[G.row][0],r=advanceRow();
  if(r==="clear"){const fin=()=>showResult(true),first=!(window.anotherProf&&anotherProf().clear.includes(A)),seq=(ks,done)=>{const k=ks.shift();if(!k){done();return}showScene(k,()=>seq(ks,done))};
    /* 60章の順：A1＝a1_end → No.011／A2＝a2_end → No.012（初めての全クリアだけ）／A3＝boss_post（初回）→ No.013（初撃破）→ another_ed（初めての全クリア）・2回目から another_ed_short */
    if(A==="A3"){const L=[];if(!seen("another_boss_post"))L.push("another_boss_post");if(first)L.push(AN_LOG.A3);L.push(first&&!seen("another_ed")?"another_ed":"another_ed_short");seq(L,fin);return}
    seq(first?[`another_a${nNo(A)}_end`,AN_LOG[A]]:[],fin);return}
  if(r==="area"){areaIntro(areaIdx(),showMap);return}
  showMap()});

/* ---- 4. 全クリア：一枚絵を図鑑に・ROAD LOG ---- */
W("runEnd",f=>function(clear,rank){const A=AN(),pr=!!(G&&G.practice);const out=f.apply(this,arguments);
  if(A&&clear&&!pr){try{const id=AN_CG[A],c=window.RR2&&RR2.cx&&RR2.cx();const had=!!(c&&c.img&&c.img[id]);if(window.RR2&&RR2.mark){S.anCgOK=id;try{RR2.mark("img",id)}finally{S.anCgOK=null}}
      if(!had&&Array.isArray(S.runGot))S.runGot.push(TT("unlock_another_cg").replace("{name}",TT(AN_CGN[A])))}catch(e){console.error("[another] cg",e)}
    try{const rl=AN_LOG[A];if(rl&&has(rl)){const p=PRF();p.rlog=p.rlog||{got:[]};p.rlog.got=p.rlog.got||[];if(!p.rlog.got.includes(rl)){p.rlog.got.push(rl);if(Array.isArray(S.runGot))S.runGot.push("ストーリー："+(TEXT.scenes[rl].title||rl))}}}catch(e){}}
  return out});
})();
