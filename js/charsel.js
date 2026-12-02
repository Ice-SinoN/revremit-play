/* ★v0.22.108 キャラ選択 案1（design 15章・15-2・15-4）：タイトル「自分で走る」→ ①えらぶ（showCharSel）→ ②準備（showReady）→ 演出 → ラン。
   部品（グラフィック班 23-20・ui/c2/revremit_ui_charsel_*）が届くまでは ui640 の板・ボタンで組む（置けば絵に変わる所は csPart で見る）。
   文はシナリオ班待ち＝仮（TEXT.ui.cs_* があればそれ）。並びは加わる順・名前はローマ字。β ではまだ加わっていない6人はロック中で並べる。 */
const CS_ALL=["YUKI","HINA","MOMO","NANA","SORA","KAEDE","RIN","LUNA","MIO","KURO"];
/* 型の札（design 15-4 の例＝★決定）・札の色・解放の夜（progression 1-39）・走りかた。CHARS にない子（③の線）はここの仮の値 */
const CS_INFO={
 YUKI:{tag:"守りと凍結",col:"#7FE8FF"},HINA:{tag:"速攻",col:"#FF9A3D",join:1},MOMO:{tag:"チェイン",col:"#FF7FB6",join:2},NANA:{tag:"シフト連打",col:"#FF4F5E",join:3},
 SORA:{tag:"音色",col:"#B9A8FF",join:4,line:["リズムに合わせて手数を重ねる。","音の波が、敵の動きをずらす。"]},
 KAEDE:{tag:"レッドゾーン",col:"#8FE05A",join:5,line:["回転をレッドまで引っぱる。","一撃の重さで押し切る。"]},
 RIN:{tag:"弓と駒",col:"#6FB7FF",join:6,line:["敵の動きを読んで、先に止める。","駒をならべて、弓で決める。"]},
 LUNA:{tag:"星読み",col:"#C9A8FF",join:7,line:["山札の先を読んで、並べかえる。","星の巡りで、流れを変える。"]},
 MIO:{tag:"CVT",col:"#46E6FF",join:8,mode:"CVT",line:["ギアの段がない車。自動で走る。","先を読んで、むだなく回す。"]},
 KURO:{tag:"トリックスター",col:"#B04FFF",join:9,mode:"BIKE",line:["心拍で払って、グリッチを積む。","ルールの裏をかく、いたずらの型。"]}};
const CS_MODE_TXT={MT:"シフトの瞬間を自分で決める。パーフェクトを続けるほど伸びる。",AT:"シフトは自動・ブローしない。戦闘中にエコ／スポーツを選べる。",CVT:"ギアの段がない車。自動で走る。",BIKE:"自転車。ギアもシフトもない。"};
function CST(k,d){return(TEXT.ui&&TEXT.ui[k])||d}
function csInGame(c){return !!CHARS[c]}
function csOpen(c){return c==="YUKI"||(csInGame(c)&&charsOpen().includes(c))}
function csModes(c){const m=(CS_INFO[c]||{}).mode;return m?[m]:["MT","AT"]}
function csTag(c){const I=CS_INFO[c]||{};const tp=csPart("tag_"+c.toLowerCase());return`<span class="cstag${tp?" img":""}" style="--tc:${I.col||"#C5FF45"};${tp?`--ti:url('${tp}')`:""}">${esc(CST("cs_tag_"+c,I.tag||(CHARS[c]&&CHARS[c].type)||""))}</span>`}
function csLine(c){const I=CS_INFO[c]||{},t=TEXT.ui&&TEXT.ui["cs_line_"+c];return(t?String(t).split("\n"):(CHAR_STYLE[c]||I.line||[])).slice(0,2)}
/* 初期デッキの特徴：アタック・ガード・引くの数を初期デッキから数える（design 15-4） */
function csDeckCount(c){const o={atk:0,grd:0,drw:0};(CHARS[c]&&CHARS[c].deck||[]).forEach(([id,n])=>{const d=CARDS[id];if(!d)return;if(d.t==="atk")o.atk+=n;else if(d.t==="grd")o.grd+=n;else if(d.t==="drw"||(d.fx||[]).some(f=>f[0]==="draw"))o.drw+=n});return o}
function csPart(n){const p=`assets/c2/ui/c2/charsel/revremit_ui_charsel_${n}.png`;return typeof artHave==="function"&&artHave(p)?artURL(p):null}
/* 部品のボタン（23-20：normal／pressed／grey・影 2px こみ）。部品がなければ ui640 の u9 */
function csBtn(kind,cls,label,on,dis,pos){const n=csPart(kind+"_normal");pos=pos||"";const ps=pos.replace(/^style="|"$/g,"");
  if(!n)return`<button class="u9 ${kind==="btn120sub"?"":"main"} ${cls}" ${pos} ${dis?"disabled":`onclick="${on}"`}>${label}</button>`;
  return`<button class="csimg ${kind} ${cls}" style="${ps}--bn:url('${n}');--bp:url('${csPart(kind+"_pressed")}');--bg:url('${csPart(kind+"_grey")}')" ${dis?"disabled":`onclick="${on}"`}>${label}</button>`}
function csIcon(n){const u=csPart(n);return u?`<img class="px csico" src="${u}" alt="">`:""}
function csNewSeen(c){const p=PRF();p.csSeen=p.csSeen||{};return !!p.csSeen[c]}
/* 顔（52×52）：部品の顔があればそれ、なければ立ち絵 normal の顔あたり、なければ戦闘の待機の頭 */
function csFace(c,lock){const f=csPart("face_"+c.toLowerCase());/* ロック中は顔の部品（四角い背景つき）を使わず、待機の絵のシルエット＝だれか分からない形 */if(f&&!lock)return`<img class="px csface${lock?" sil":""}" src="${f}" alt="">`;
  const b=`assets/c2/story/c2/revremit_story_bust_${c.toLowerCase()}_normal.png`;if(!lock&&typeof artHave==="function"&&artHave(b))return`<span class="csface bust${lock?" sil":""}" style="background-image:url('${artURL(b)}')"></span>`;
  return lock?`<canvas class="chav csface" data-ch="${c}" data-face="1" width="52" height="52"></canvas>`:`<canvas class="chav csface" data-ch="${c}" data-z="2.4" width="52" height="52"></canvas>`}
/* ★v0.22.111 AD v0.84：ロック中の顔＝頭から胸までを 52×52 いっぱいに・1色（枠の地より少し明るい暗い灰色）・10人とも同じ高さ（元の絵の 84px＝頭のてっぺんの 4px 上から）で切り出す */
const CS_SIL={src:84,pad:7,col:"#2e2b40"};
function csSilFace(cv,g,set){const t=set.tags.idle||set.tags.stand||[0,0],fr=set.frames[t[0]];if(!fr)return;
  let b=fr._csHead;if(!b){const w=fr.width,h=fr.height,q=document.createElement("canvas");q.width=w;q.height=h;const x=q.getContext("2d");x.drawImage(fr,0,0);const d=x.getImageData(0,0,w,h).data;
    let y0=h;for(let y=0;y<h&&y0===h;y++)for(let i=0;i<w;i++)if(d[(y*w+i)*4+3]>40){y0=y;break}
    let sx=0,n=0;for(let y=y0;y<Math.min(h,y0+CS_SIL.src*0.45);y++)for(let i=0;i<w;i++)if(d[(y*w+i)*4+3]>40){sx+=i;n++}
    b=fr._csHead={cx:n?sx/n:w/2,y:Math.max(0,y0-CS_SIL.pad)}}
  const S=CS_SIL.src,o=S_silCv(),k=cv.width/S;o.width=cv.width;o.height=cv.height;const q=o.getContext("2d");q.imageSmoothingEnabled=false;q.clearRect(0,0,o.width,o.height);
  q.drawImage(fr,Math.round(b.cx-S/2),b.y,S,S,0,0,cv.width,cv.height);q.globalCompositeOperation="source-in";q.fillStyle=CS_SIL.col;q.fillRect(0,0,o.width,o.height);q.globalCompositeOperation="source-over";
  g.imageSmoothingEnabled=false;g.drawImage(o,0,0)}
function S_silCv(){return S.csSilCv||(S.csSilCv=document.createElement("canvas"))}
/* ---- ① えらぶ ---- */
function showCharSel(){try{termPrep()}catch(e){}S.flow=S.flow||{mode:null};S.flowReady=false;setScreen("chars");setScene("dim");setBg("garage");closeModal();SND.bgm("select");
  if(!S.csSel||!CS_ALL.includes(S.csSel))S.csSel=curChar();{const p=PRF();p.csSeen=p.csSeen||{};p.csSeen[S.csSel]=1}ensureSpr(CS_ALL.filter(c=>ART_SRC[c]&&csOpen(c))).then(()=>Promise.all(CS_ALL.filter(c=>ART_SRC[c]&&!csOpen(c)).map(silFrame))).then(()=>{if(window.SCREEN==="chars")renderCharSel()}).catch(()=>{});/* ★v0.22.125 まだの子は1コマだけ */renderCharSel()}
function renderCharSel(){const c=S.csSel,open=csOpen(c),I=CS_INFO[c]||{},C=CHARS[c],p=PRF();
  let h=`<div class="cshead" ${at(0,0,640,24)}></div><button class="csback" ${at(4,1,72,22)} onclick="csBack()">◀ ${esc(CST("cs_back","もどる"))}</button>
   <div class="hdr" ${at(78,4,300,18)}>${esc(CST("cs_head","キャラをえらぶ"))}</div><div class="small dim" ${at(470,6,164,14)} style="text-align:right">ミニカー ${loadMinicars().length}/60</div>
   <div class="csstage" ${at(20,30,200,260)}><canvas class="chav csbig" data-ch="${c}" data-int="2" ${open?"":'data-sil="1"'} width="400" height="472"></canvas>
    <div class="small cscar">${open&&C?`${esc(C.carName)} → ${esc(C.weapon||"")}`:""}</div></div>
   <div class="${csPart("board")?"csboard":"sign"} csdesc" style="left:236px;top:30px;width:384px;height:260px;${csPart("board")?`--bd:url('${csPart("board")}')`:""}">`;
  if(open){const dc=csDeckCount(c),modes=csModes(c);
    h+=`<div class="csname">${esc(c)}</div>${csTag(c)}<div class="csline">${csLine(c).map(esc).join("<br>")}</div>
     <div class="csdeck"><span class="csd a">${csIcon("deck_atk")}アタック <b>${dc.atk}</b></span><span class="csd g">${csIcon("deck_grd")}ガード <b>${dc.grd}</b></span><span class="csd d">${csIcon("deck_drw")}引く <b>${dc.drw}</b></span></div>
     <div class="small dim csdline">${esc(CST("cs_deck_"+c,""))}</div>
     <div class="csrow"><span class="dim small">走りかた</span>${modes.map(m=>`<span class="csmode">${m==="BIKE"?"自転車":m}</span>`).join("")}</div>
     <div class="csrow csnights"><span class="dim small">夜</span>${NIGHTS.map((x,i)=>`<i class="csn${clearedNight(c,"MT",i+1)||clearedNight(c,"AT",i+1)?" on":""}">${i+1}</i>`).join("")}</div>`}
  else h+=`<div class="csname">？？？</div>${csTag(c)}<div class="csline">${csLine(c).map(esc).join("<br>")}</div>
     <div class="small gold csjoin">${esc(CST("cs_join","NIGHT {n} をクリアすると加わる").replace("{n}",(CHARS[c]&&CHARS[c].join)||I.join||"?"))}</div>`;
  h+=csBtn(open?"btn140":"btn140",open?"csgo":"csgo off",esc(open?CST("cs_go","この子で走る"):CST("cs_locked","まだ走れない")),"csPick()",!open)+`</div><div class="csfaces" ${at(0,292,640,68)}>`;
  CS_ALL.forEach((k,i)=>{const op=csOpen(k),sel=k===c,x=20+i*60,isNew=op&&k!=="YUKI"&&!csNewSeen(k);
    h+=`<button class="csfb${sel?" sel":""}${op?"":" lock"}${csPart("faceframe_normal")?" fr":""}" ${at(x-2,sel?0:4,56,56)} onclick="csSelect('${k}')">${csFace(k,!op)}${csPart("faceframe_normal")?`<img class="px csframe" src="${csPart("faceframe_"+(sel?"select":op?"normal":"locked"))}" alt="">`:op?"":`<span class="cslock">🔒</span>`}${isNew?`<span class="csnew">NEW</span>`:""}</button>`});
  h+=`</div>`;ui().innerHTML=h;chavStart()}
function csSelect(k){if(S.csSel===k){if(csOpen(k))csPick();return}S.csSel=k;SND.se(csOpen(k)?"ui_ok":"card_cant");if(csOpen(k)&&k!=="YUKI"){const p=PRF();p.csSeen=p.csSeen||{};if(!p.csSeen[k]){p.csSeen[k]=1;SAVE.auto()}}renderCharSel()}
function csBack(){SND.se("ui_cancel");S.flow=null;S.flowReady=false;showTitle()}
function csPick(){const c=S.csSel;if(!csOpen(c))return;SND.se("ui_ok");const p=PRF();p.char=c;SAVE.auto();S.deck=null;S.flowBring=[];S.mcSel=[];showReady()}
/* ---- ② 準備 ---- */
function showReady(){S.flowReady=true;setScreen("runok");setScene("dim");setBg("garage");closeModal();S.flow=S.flow||{mode:null};const ch=curChar(),ms=csModes(ch);
  if(!S.flow.mode||!ms.includes(S.flow.mode))S.flow.mode=ms.includes(PRF().lastMode)?PRF().lastMode:ms[0];S.flowBring=S.flowBring||[];renderReady()}
function renderReady(){const ch=curChar(),mode=S.flow.mode,ms=csModes(ch),n=curNight(),mx=nightMaxAvail(),U=TEXT.ui,lab=n===NIGHTS.length?U.night_last:U.night_label.replace("{n}",n),bring=S.flowBring||[];
  let h=`<div class="cshead" ${at(0,0,640,24)}></div><button class="csback" ${at(4,1,72,22)} onclick="readyBack()">◀ ${esc(CST("cs_back","もどる"))}</button>
   <div class="hdr" ${at(78,4,300,18)}>${esc(CST("cs_ready","準備"))}</div>
   <div class="sign" ${at(12,30,150,230)}><canvas class="chav" data-ch="${ch}" width="120" height="160" style="display:block;margin:0 auto"></canvas><div class="csname sm">${esc(ch)}</div>${csTag(ch)}</div>
   <div class="sign rdy" ${at(172,30,456,230)}>
    <div class="rdr"><span class="rl">${esc(CST("cs_mode","走りかた"))}</span>${ms.map(m=>csBtn(m===mode?"btn120":"btn120sub","rdm",m==="BIKE"?"自転車":m,`readyMode('${m}')`)).join("")}</div>
    <div class="small dim rdt">${esc(CST("cs_mode_"+mode,CS_MODE_TXT[mode]||""))}</div>
    <div class="rdr"><span class="rl">${esc(CST("cs_night","夜"))}</span>${csArrow("l",n<=1,"readyNight(-1)")}<b class="rdn" style="cursor:pointer" onclick="showNightInfo(${n})">${esc(lab)}</b>${csArrow("r",n>=mx,"readyNight(1)")}${starHTML(clearedNight(ch,mode==="AT"?"AT":"MT",n),"")}<span class="small dim">${nightRules(n).noBlow||n<3?"ブローなし":"ブローあり"}</span>${(()=>{const F=typeof nightFace==="function"&&nightFace(n);return F?`<span class="small nface" style="cursor:pointer" onclick="showNightInfo(${n})" title="${esc(F.l)}">　${esc(F.n)}</span>`:""})()}</div>
    ${TREE[ch]?`<div class="rdr"><span class="rl">${esc(CST("cs_tree","型"))}</span>${[0,1,2].map(i=>`<button class="u9 rdtr${(treeData(ch).cur||0)===i?" main":""}" onclick="readyTree(${i})">${esc(treeName(ch,i))}</button>`).join("")}</div>`:""}
    <div class="rdr"><span class="rl">${esc(CST("cs_mc","ミニカー"))}</span>${[0,1].map(i=>{const m=bring[i];return`<button class="rdmc${m?" on":""}${csPart("minicar_empty")?" img":""}" style="${csPart("minicar_empty")?`--mi:url('${csPart(m?"minicar_filled":"minicar_empty")}')`:""}" onclick="readyMc()">${m?`${typeof mcIcon==="function"?mcIcon(m,24,"mci"):""}<span class="small">${esc(m.char)}・${esc(m.rank)}</span>`:`<span class="small dim">＋</span>`}</button>`}).join("")}</div>
    ${readyTicket()}</div>
   <div class="small dim rdtap" ${at(176,263,290,14)}>${esc((TEXT.ui||{}).night_info_tap||"夜の名前をタップで、くわしく")}</div>
   ${csBtn("btn160","rdgo",esc(CST("cs_run","走る")),"readyGo()",false,at(468,300,160,44))}`;
  ui().innerHTML=h;chavStart()}
function csArrow(d,dis,on){const n=csPart("arrow_"+d+"_normal");if(!n)return`<button class="u9 rda" ${dis?"disabled":`onclick="${on}"`}>${d==="l"?"◀":"▶"}</button>`;
  return`<button class="csimg rda" style="--bn:url('${n}');--bp:url('${csPart("arrow_"+d+"_pressed")}');--bg:url('${csPart("arrow_"+d+"_grey")}')" ${dis?"disabled":`onclick="${on}"`}></button>`}
function readyMode(m){if(S.flow.mode===m)return;SND.se("ui_ok");S.flow.mode=m;try{PRF().lastMode=m;SAVE.auto()}catch(e){}renderReady()}
function readyNight(d){const n=Math.max(1,Math.min(nightMaxAvail(),curNight()+d));if(n===curNight())return;SND.jingle("night_select",{lv:n})/* ★v0.22.110 サウンド班 頼み⑬ */;PRF().night=n;SAVE.auto();renderReady()}
function readyTree(i){const t=treeData(curChar());if((t.cur||0)===i){SND.se("ui_ok");S.treeHub=false;S.treeFromReady=true;showTree();return}t.cur=i;SND.se("ui_ok");SAVE.auto();renderReady()}
function readyMc(){SND.se("ui_ok");S.mcSel=(S.flowBring||[]).map(m=>m.id);showMinicarGarage(S.flow.mode)}
function readyTicket(){if(typeof farmData!=="function")return"";const t=farmData().tickets||[];if(!t.length)return"";const nm=k=>(typeof FARM_TICKET_JP!=="undefined"&&FARM_TICKET_JP[k])||k,u=[...new Set(t)],cur=S.flowTicket;
  return`<div class="rdr"><span class="rl">${esc(CST("cs_ticket","チケット"))}</span><button class="u9 rdtk${cur?" main":""}" onclick="readyTk()">${esc(cur?nm(cur):"使わない")}</button><span class="small dim">${esc(cur?(TICKET_TXT[cur]||""):"")}</span></div>`}
function readyTk(){const t=[...new Set((farmData().tickets||[]))],L=[null].concat(t),i=L.indexOf(S.flowTicket||null);S.flowTicket=L[(i+1)%L.length];SND.se("ui_ok");renderReady()}
function readyBack(){SND.se("ui_cancel");S.flowReady=false;showCharSel()}
function readyGo(){S.flowReady=false;runGo()}

/* ★v0.22.233 QA・窓口のおすすめ：夜を選ぶ準備の画面で、夜の名前（NIGHT n・夜の顔）をタップすると、その夜の説明（text 44章の夜の顔＝見出し・説明・一言）と夜の決まりの1行（NIGHTS[n-1].add）を出す */
function showNightInfo(n){try{const U=TEXT.ui||{},N=NIGHTS[n-1]||{},lab=n===NIGHTS.length?U.night_last:(U.night_label||"NIGHT {n}").replace("{n}",n),fc=U["night_face_"+n],fc2=fc&&!String(lab).includes(fc)&&!String(fc).includes(lab)?fc:"",fd=U["night_face_"+n+"_d"],ff=U["night_face_"+n+"_f"];SND.se("ui_ok");
  modal(`<div class="h">${esc(lab)}${fc2?"　"+esc(fc2):""}</div>${fd?`<div class="small">${esc(fd)}</div>`:""}${ff?`<div class="small dim">${esc(ff)}</div>`:""}${N.add?`<div class="small" style="margin-top:6px">${esc(U.night_rule_head||"夜の決まり")}：${esc(N.add)}</div>`:""}${nightCarryHTML(n)}<div style="margin-top:8px;text-align:center"><button class="u9 main" onclick="closeModal()">${esc(U.ok||"OK")}</button></div>`)}catch(e){}}

/* ★v0.22.239 text 66章：night_carry_{m} は「NIGHT m：〜」まで入った文（そのまま出す）。★v0.22.238 design 26-29：夜の窓に「これまでの夜の決まりも、そのままつづく」＋つづいている決まり（前の夜ごとに1行）。文は TEXT.ui.night_carry_head・night_carry_{m}（シナリオ班）。ないときは下の仮の文。空の夜（体力だけの夜）は出さない */
const NIGHT_CARRY0={"1": "NIGHT 1：ブローなし", "2": "NIGHT 2：エリートのマスが出やすい・分かれ道が1つ", "3": "NIGHT 3：ブローあり", "5": "NIGHT 5：ボスのあとの回復 10%", "6": "NIGHT 6：エリートの体力と攻撃 +10%", "8": "NIGHT 8：はじめのお金 0", "9": "NIGHT 9：敵の攻撃 +10%・ナイトレイスの上がりは2回に1回・残光の体力 −10%", "10": "NIGHT 10：はじめのデッキに泥はね"};
function nightCarryHTML(n){try{const U=TEXT.ui||{},L=[];for(let m=n===2?1:2;m<n;m++){/* NIGHT 1 の「ブローなし」は NIGHT 2 までつづく（NIGHT 3 でブローあり） */const t=U["night_carry_"+m]!=null?U["night_carry_"+m]:NIGHT_CARRY0[m];if(t)L.push(`<div class="small dim nc">${esc(t)}</div>`)}
  return L.length?`<div class="small" style="margin-top:6px">${esc(U.night_carry_head||"これまでの夜の決まりも、つづいている")}</div>${U.night_carry_note?`<div class="small dim">${esc(U.night_carry_note)}</div>`:""}${L.join("")}`:""}catch(e){return""}}
