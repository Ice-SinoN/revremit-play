"use strict";
/* ===== ★v0.22.302 AN-2 KURO アナザーの走る流れ（design 27-5・27-7・text-add 58章・62章・82章） =====
   解放（リザルトの「開いたもの」の行＋ジングル another_kuro → タイトルの最初の1回：58-1 の知らせ → 札が光って NEW）・
   タイトルの札（192×32 の絵に「ANOTHER：KURO」の字＝白＋赤い影）→ 確かめの小窓（58-2）→ A1〜A3 を選ぶ画面（82-1・はじめから3つとも選べる）
   → 準備（走りかた・型・ミニカー＝本編の KURO のまま）→ 走る。ラン中の顔は「ANOTHER」（data/nights.js）。
   リザルト：曲 result_another_kuro・全クリアで clear／best の行。図鑑：イラストの「ANOTHER：KURO」の段（開くまで出さない・中身は AN-3）。
   文は TEXT.ui にあればそれ（シナリオ班が text.js に入れたら、そちらが勝つ）。なければ下の AN_T（text-add の文のまま）。 */
(function(){
const W=(name,fn)=>{const f=window[name];if(typeof f!=="function")return;window[name]=fn(f)};
const AN_T={
 another_tag:"ANOTHER：KURO",another_tag_new:"NEW",
 another_unlock_1:"くひひっ♪　十人そろって、<br>ここまで走ってくれたね〜。",another_unlock_2:"……ここから先は、クロの番。",another_unlock_3:"タイトルに「ANOTHER：KURO」が開いた。",
 another_cf_title:"ANOTHER：KURO を始めますか？",another_cf_sub:"クロで、3つの夜を走ります。本編のセーブは、そのまま残ります。",another_cf_note:"デッキ・ツリー・奥義は、今のクロのまま。",
 another_cf_yes:"始める",another_cf_no:"もどる",another_cf_continue:"つづきから",another_cf_continue_sub:"前に止めた夜の、はじめから走ります。",
 another_rec_night:"夜 A{n}",another_rec_clear:"クリア",another_rec_lock:"？？？",another_rec_prog:"{n}／3 の夜",another_rec_done:"ぜんぶ走りきった",
 another_night_1_name:"朝の端",another_night_2_name:"裏の夜",another_night_3_name:"3行目",
 another_night_1_desc:"朝の ROAD の空の端。夜のままの細い道。",another_night_2_desc:"朝の街の、すぐ裏側。星が一つもない夜。",another_night_3_desc:"裏の道のいちばん奥。だれかが、朝を止めている。",
 another_select_head:"ANOTHER：KURO",another_night_label:"夜 A{n}",another_night_rule:"決まりは NIGHT {m} と同じ（エリアは3つ）",
 unlock_another_kuro:"ANOTHER：KURO が開いた",
 another_res_clear:"クリア",another_res_best:"自己ベスト",another_res_new:"NEW",/* ★v0.22.303 シナリオ班（AN-3 の文 6） */
 dex_another_head:"ANOTHER：KURO",dex_another_empty:"まだ、何も見つけていない。"};
const T=k=>(typeof TEXT!=="undefined"&&TEXT.ui&&TEXT.ui[k])||AN_T[k]||"";
window.anT=T;
if(typeof TEXT!=="undefined"){TEXT.scenes=TEXT.scenes||{};if(!TEXT.scenes.another_unlock)TEXT.scenes.another_unlock={bg:"opening",lines:[["KURO",T("another_unlock_1"),"smile"],["KURO",T("another_unlock_2"),"serious"],[null,T("another_unlock_3")]]}}
const AS=["A1","A2","A3"],nNo=A=>+String(A).slice(1);
const prof=()=>{try{return anotherProf()}catch(e){return null}};
const isOpen=()=>{const k=prof();return!!(k&&k.open)&&window.RR_BUILD==="full"};
window.anotherOpen=isOpen;
const nightLab=A=>T("another_night_label").replace("{n}",nNo(A));
const nightName=A=>T(`another_night_${nNo(A)}_name`);
const css=()=>{if(document.getElementById("anCss"))return;const st=document.createElement("style");st.id="anCss";st.textContent=`
#ui .anTag{position:relative;padding:0;border:0;background:transparent;height:32px;cursor:pointer;margin-top:2px}
#ui .anTag img{width:180px;height:30px;image-rendering:pixelated;display:block;margin:0 auto}
#ui .anTag .anTx{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;color:#fff;font-size:11px;letter-spacing:1px;text-shadow:1px 1px 0 #c0103a,-1px 0 0 #c0103a}
#ui .anTag.noimg{background:#2a1030;border:1px solid #e0305a}
#ui .anTag.glow{animation:anGlow 1.1s ease-in-out infinite alternate}
@keyframes anGlow{from{filter:drop-shadow(0 0 1px #ff3060)}to{filter:drop-shadow(0 0 6px #ff3060) brightness(1.25)}}
#ui .anTag .anNew{position:absolute;right:-6px;top:-6px;background:#ff3060;color:#fff;font-size:8px;padding:0 3px;line-height:12px}
#ui .anRow{display:block;width:100%;text-align:left;margin:0 0 6px;padding:6px 8px;min-height:62px}
#ui .anRow .anL{font-size:13px}#ui .anRow .anD{font-size:10px;margin-top:2px}#ui .anRow .anR{font-size:9px;opacity:.8;margin-top:2px}
#ui .anRow .anC{float:right;font-size:11px;color:#ffd24a}`;document.head.appendChild(st)};
const TAG_IMG="assets/c2/ui/c2/revremit_ui_title_another_kuro.png";
function tagHTML(glow){const img=typeof artHave==="function"&&artHave(TAG_IMG);
  return`<button class="anTag${glow?" glow":""}${img?"":" noimg"}" onclick="anotherConfirm()">${img?`<img src="${esc(artURL(TAG_IMG))}" alt="">`:""}<span class="anTx">${esc(T("another_tag"))}</span>${glow?`<i class="anNew">${esc(T("another_tag_new"))}</i>`:""}</button>`}

/* ---- 1. 解放：本編の全クリアで開いた → リザルトの「開いたもの」の行＋ジングル ---- */
W("runEnd",f=>function(clear,rank){const was=isOpen();const r=f.apply(this,arguments);
  try{if(!was&&isOpen()&&Array.isArray(S.runGot)){S.runGot.push("解放："+T("unlock_another_kuro"));S.anJingle=1}}catch(e){}return r});
W("afterCarShow",f=>function(got){if(S.anJingle){S.anJingle=0;setTimeout(()=>{try{SND.jingle("another_kuro")}catch(e){}},500)}return f.apply(this,arguments)});

/* ---- 2. タイトル：札（開いたあとだけ・開く前は「？」も出さない）。最初の1回は 58-1 の知らせ → 札が光って NEW ---- */
W("showTitle",f=>function(){const r=f.apply(this,arguments);
  try{if(SCREEN!=="title"||!isOpen())return r;const k=prof();
    if(!k.seen&&!S.anUnlockShown){S.anUnlockShown=1;k.seen=1;SAVE.auto();showScene("another_unlock",()=>{S.anGlow=1;showTitle()});return r}
    css();const col=document.querySelector("#ui .col");if(col&&!col.querySelector(".anTag")){col.insertAdjacentHTML("beforeend",tagHTML(!!S.anGlow));S.anGlow=0}}catch(e){console.error("[another] title",e)}
  return r});

/* ---- 3. 確かめの小窓（58-2） ---- */
window.anotherConfirm=function(){try{SND.se("ui_ok")}catch(e){}const r=loadRun(),cont=!!(r&&r.G&&r.G.another);
  modal(`<div class="h">${esc(T("another_cf_title"))}</div><div class="small">${esc(T("another_cf_sub"))}</div><div class="small dim">${esc(T("another_cf_note"))}</div>
   ${cont?`<div class="small dim" style="margin-top:4px">${esc(T("another_cf_continue_sub"))}</div>`:""}
   <div class="row" style="margin-top:8px;justify-content:center;gap:8px">${cont?`<button class="u9" onclick="closeModal();continueRun()">${esc(T("another_cf_continue"))}</button>`:""}<button class="u9 main" onclick="anotherSelect()">${esc(T("another_cf_yes"))}</button><button class="u9" onclick="closeModal();SND.se('ui_cancel')">${esc(T("another_cf_no"))}</button></div>`)};

/* ---- 4. A1〜A3 を選ぶ画面（82-1・はじめから3つとも選べる） ---- */
window.anotherSelect=function(){closeModal();if(!isOpen())return showTitle();css();try{const p=PRF();if(p.char!=="KURO"){p.char="KURO";SAVE.auto()}}catch(e){}
  setScreen("runok");setScene("dim");setBg("garage");S.flow=null;const k=prof();
  const rows=AS.map(A=>{const a=ANOTHER_KURO[A],m=a.night,hp=Math.round(NIGHT_HP[m]*(ANOTHER_HP[A]||1)*100)/100,cl=k.clear.includes(A),b=k.best[A];
    return`<button class="u9 anRow" onclick="anotherPick('${A}')"><span class="anC">${cl?esc(T("another_rec_clear"))+(b?"　"+esc(b):""):""}</span><div class="anL"><b>${esc(nightLab(A))}</b>「${esc(nightName(A))}」</div>
      <div class="anD">${esc(T(`another_night_${nNo(A)}_desc`))}</div><div class="anR">${esc(T("another_night_rule").replace("{m}",m))}・敵の体力 ×${hp}</div></button>`}).join("");
  const n=k.clear.length,prog=n>=3?T("another_rec_done"):T("another_rec_prog").replace("{n}",n);
  ui().innerHTML=`<div class="cshead" ${at(0,0,640,24)}></div><button class="csback" ${at(4,1,72,22)} onclick="anotherSelBack()">◀ ${esc(CST("cs_back","もどる"))}</button>
   <div class="hdr" ${at(78,4,300,18)}>${esc(T("another_select_head"))}</div><div class="small dim" ${at(460,6,170,16)} style="text-align:right">${esc(prog)}</div>
   <div class="sign" ${at(12,30,150,230)}><canvas class="chav" data-ch="KURO" width="120" height="160" style="display:block;margin:0 auto"></canvas><div class="csname sm">KURO</div>${typeof csTag==="function"?csTag("KURO"):""}</div>
   <div ${at(172,30,456,300)}>${rows}</div>`;try{chavStart()}catch(e){}};
window.anotherSelBack=function(){try{SND.se("ui_cancel")}catch(e){}S.flow=null;showTitle()};
window.anotherPick=function(A){if(!ANOTHER_KURO[A])return;try{SND.jingle("night_select",{lv:ANOTHER_KURO[A].night})}catch(e){}
  S.flow={mode:null,another:A};S.flowBring=[];S.flowTicket=null;showReady()};

/* ---- 5. 準備の画面（本編の準備の画面を借りる。夜の行だけ A1〜A3） ---- */
W("renderReady",f=>function(){const A=S.flow&&S.flow.another;if(!A)return f.apply(this,arguments);
  const r=f.apply(this,arguments);
  try{const rdn=document.querySelector("#ui .rdn");if(rdn){const row=rdn.closest(".rdr");const i=AS.indexOf(A);
      row.innerHTML=`<span class="rl">${esc(CST("cs_night","夜"))}</span>${csArrow("l",i<=0,"anotherReadyNight(-1)")}<b class="rdn">${esc(nightLab(A))}「${esc(nightName(A))}」</b>${csArrow("r",i>=AS.length-1,"anotherReadyNight(1)")}${starHTML(prof().clear.includes(A),"")}<span class="small nface">　ANOTHER</span>`}
    const tap=document.querySelector("#ui .rdtap");if(tap)tap.textContent=T(`another_night_${nNo(A)}_desc`);
    const tk=[...document.querySelectorAll("#ui .rdtk")];tk.forEach(b=>{const rw=b.closest(".rdr");if(rw)rw.remove()});/* 整備チケットは本編だけ */
    const hd=document.querySelector("#ui .hdr");if(hd)hd.textContent=T("another_select_head")}catch(e){console.error("[another] ready",e)}
  return r});
window.anotherReadyNight=function(d){const A=S.flow&&S.flow.another;if(!A)return;const i=Math.max(0,Math.min(AS.length-1,AS.indexOf(A)+d));if(AS[i]===A)return;S.flow.another=AS[i];try{SND.jingle("night_select",{lv:ANOTHER_KURO[AS[i]].night})}catch(e){}renderReady()};
W("readyBack",f=>function(){if(S.flow&&S.flow.another){S.flowReady=false;anotherSelect();return}return f.apply(this,arguments)});
/* 走る：runGo は S.flow を消すので、先に A をとっておき、newRun で借りる夜の番号とアナザーを渡す */
W("runGo",f=>function(){const A=S.flow&&S.flow.another;S.anNext=A||null;if(A)S.flowTicket=null;return f.apply(this,arguments)});
W("newRun",f=>function(mode,bring){const A=S.anNext;S.anNext=null;if(!A)return f.apply(this,arguments);
  const ro=window.runOpts,cc=window.curChar;window.runOpts=function(){return Object.assign(ro.apply(this,arguments),{another:A})};window.curChar=()=>"KURO";
  try{try{if(typeof ensureSpr==="function")ensureSpr(window.ANOTHER.KEYS())}catch(e){}return f.apply(this,arguments)}finally{window.runOpts=ro;window.curChar=cc}});

/* ---- 6. ラン中：つづきからの札 ---- */
W("runLabel",f=>function(r){const s=f.apply(this,arguments);try{if(r&&r.G&&r.G.another)return`ANOTHER ${r.G.another}・`+s}catch(e){}return s});

/* ---- 7. リザルト：曲と clear／best の行 ---- */
if(typeof SND!=="undefined"&&typeof SND.bgm==="function"){const b0=SND.bgm;SND.bgm=function(id){try{if(id==="result"&&typeof G!=="undefined"&&G&&G.another&&window.AUDIO&&(AUDIO.BGM_IDS||[]).includes("result_another_kuro"))id="result_another_kuro"}catch(e){}return b0.apply(this,[id].concat([].slice.call(arguments,1)))}}
W("runEnd",f=>function(clear,rank){const A=G&&G.another,k=A&&prof(),had=k?k.clear.includes(A):false,b0=k?k.best[A]:null;const r=f.apply(this,arguments);
  try{if(A&&clear&&!G.practice&&Array.isArray(S.runGot)){const k2=prof(),b=k2.best[A];S.runGot.unshift(`ANOTHER：${nightLab(A)}「${nightName(A)}」${T("another_res_clear")}${b?`（${T("another_res_best")} ${b}${b0&&b0!==b?` ← ${b0}`:""}）`:""}${had&&!(b0&&b0!==b)?"":" "+T("another_res_new")}`)}}catch(e){}return r});

/* ---- 8. 図鑑：イラストの「ANOTHER：KURO」の段（開くまで出さない＝数にも入れない。中身の解放は AN-3） ---- */
if(typeof cdxImgAvail==="function"){const a0=cdxImgAvail;window.cdxImgAvail=function(k){if(/^another_/.test(k)&&!isOpen())return false;return a0.apply(this,arguments)}}
if(typeof cdxImgGroup==="function"){const g0=cdxImgGroup;window.cdxImgGroup=function(k){if(/^another_/.test(k))return T("dex_another_head");return g0.apply(this,arguments)}}
try{if(typeof CDX_IG!=="undefined"&&!CDX_IG.includes(T("dex_another_head")))CDX_IG.push(T("dex_another_head"))}catch(e){}
window.ANOTHER_UI={VERSION:"AN-2",T,AS};
})();
