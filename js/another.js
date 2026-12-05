"use strict";
/* ===== ★v0.22.301 AN-1 KURO アナザー（design 27-5・27-6・27-7）：データと開発用の入口（遊ぶ人には見えない版） =====
   - 夜3つの表は data/nights.js の ANOTHER_KURO（A1＝N6・A2＝N7・A3＝N8 を借りる）。敵は data/enemies.js（残夜）と js/night2.js（色かえ _ak・another_＊）。
   - 解放の印は js/flow.js の anotherCheck()（10人が NIGHT 10 を全クリア・full だけ）。印を立てるだけで、タイトル・リザルトには何も出さない（AN-2）。
   - アナザーのランの終わり：本編の印（clearRec・nightMax・夜の解放・仲間・奥義・S ランクの数・ROAD LOG・夜のカード）には入れない。
     お金（ログ）と型のポイントは借りる夜と同じ。全クリアで profile.another.kuro の clear・best に印（練習はつけない）。
   - フルオート周回は出さない（入口はここだけ）。
   - 開発用の入口（フラグ1つ）：URL に ?another_dev=1 ／ localStorage.rr_another_dev="1" ／ window.RR_ANOTHER_DEV=1 → タイトルの左下に「DEV A1・A2・A3」。
     QA・ボットは anotherDevStart("A1"[,"MT"]) を呼んでもよい。 */
(function(){
const W=(name,fn)=>{const f=window[name];if(typeof f!=="function")return;window[name]=fn(f)};
const KEYS=()=>{const s=new Set(["KURO"]);Object.values(ANOTHER_KURO).forEach(a=>a.elite.concat(a.boss).forEach(k=>{s.add(k);const E=ENEMIES[k];if(E&&E.phase&&E.phase.art)s.add(E.phase.art)}));return[...s].filter(k=>typeof ART_SRC==="undefined"||ART_SRC[k])};/* ★v0.22.303 ボスと第2形態の絵も */
function devOn(){try{if(window.RR_ANOTHER_DEV)return true;if(/[?&]another_dev=1\b/.test(location.search||""))return true;return localStorage.getItem("rr_another_dev")==="1"}catch(e){return false}}
window.anotherDevOn=devOn;

/* アナザーのランを始める（開発用）：KURO・今のデッキ・今の解放のまま、借りる夜の番号で */
async function anotherDevStart(A,mode){if(!ANOTHER_KURO[A])return false;mode=mode||"MT";/* KURO の自転車は中では MT（本編の流れと同じ） */
  try{if(typeof ensureSpr==="function")await ensureSpr(KEYS())}catch(e){}
  clearRun();newRunState(mode,"KURO",[],loadDeck("KURO"),Object.assign({},runOpts(),{another:A}));try{SND.setCar()}catch(e){}
  const run=G;B=null;showScene("run_start_kuro",()=>{G=run;areaIntro(0,()=>{G=run;showMap()})});/* ★v0.22.303 はじめの話（js/another_story.js がアナザーの場面に） */return true}
window.anotherDevStart=anotherDevStart;

/* つづきから：アナザーのエリートの絵を読む */
W("continueRun",f=>function(){try{const r=loadRun();if(r&&r.G&&r.G.another&&typeof ensureSpr==="function")ensureSpr(KEYS())}catch(e){}return f.apply(this,arguments)});

/* タイトル：印を拾う（前のセーブ・データの入れかえ）＋開発用の入口 */
W("showTitle",f=>function(){try{if(anotherCheck())SAVE.auto()}catch(e){}const r=f.apply(this,arguments);
  try{if(devOn()&&typeof SCREEN!=="undefined"&&SCREEN==="title"&&!document.querySelector("#ui .anDev")){const d=document.createElement("div");d.className="anDev";
    d.style.cssText="position:absolute;left:4px;bottom:4px;display:flex;gap:4px;align-items:center;font-size:9px;z-index:5";
    d.innerHTML=`<span style="color:#e04060">DEV ANOTHER</span>`+Object.keys(ANOTHER_KURO).map(A=>`<button class="anDevB" data-a="${A}" style="font-size:9px;padding:1px 6px" onclick="anotherDevStart('${A}')">${A}</button>`).join("");ui().appendChild(d)}}catch(e){}
  return r});

/* ランの終わり：いちばん外で包む（beta2・ntcards・zero・farm の本編の解放を通さない） */
W("runEnd",f=>function(clear,rank){
  if(!G||!G.another){const r=f.apply(this,arguments);try{if(clear&&anotherCheck())SAVE.auto()}catch(e){}return r}
  if(S.runEndG===G)return S.runEndLog;S.runEndG=G;const A=G.another;
  try{if(window.runlog&&runlog.add&&!G.practice)runlog.add({another:A,ghostMet:G.ghostMet?1:0,ghostWon:G.ghostWon?1:0,heatMax:G.heatMax||0})}catch(e){}
  const p=PRF(),got=[];S.joinQ=[];S.ogGot=[];
  {const tp=(G.st.bosses>=1?1:0)+(G.st.bosses>=2?1:0)+(clear?2:0)+(clear?Math.ceil((G.night||1)/2):0);/* 借りる夜と同じ（screens.js の runEnd と同じ式） */
   if(tp&&typeof TREE!=="undefined"&&TREE[G.char]){const t=treeData(G.char);t.pts=(t.pts||0)+tp;got.push(`型のポイント +${tp}（${TEXT.names[G.char]||G.char}）`)}}
  anotherMark(A,clear,rank);
  S.runDeliv=G.fullAuto?0:(G.deliv||0);const lg=runLog(clear,rank);p.log=(p.log||0)+lg.total;S.runEndLog=lg.total;S.runGot=got;S.runLogParts=lg;SAVE.auto();
  try{rrHook("runEnd",{clear,rank,log:lg.total,logParts:lg,got,G,another:A})}catch(e){}return lg.total});

/* ミニカーの S ランクの数（カードの解放）はアナザーでは数えない */
W("afterCar",f=>function(m){if(G&&G.another&&m)return f.call(this,Object.assign({},m,{rank:null}));return f.apply(this,arguments)});/* afterCar は m.rank を S ランクの数にだけ使う */
window.ANOTHER={VERSION:"AN-2",KEYS,devOn};
})();
