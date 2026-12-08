/* ★v0.22.197〜 ①のつなぎ（②・③のファイルの上に、①の決めを足す所）。②・③のファイルは書きかえない。
   ★v0.22.201 audio v0.37〜0.39（窓口 11-27 15:44）：
   ・ZERO の1回目の終わりの話（zero_ed）のあとにスタッフロール（js/credits.js）→ リザルト
   ・ZERO を1回倒したあと（PRF().zeroClear）は、タイトル・データの曲を title_morning
   ・各子の初クリアの終わりの話（{子}_ed）は bgmFor("ending",子)（YUKI の ed1 は今のまま）
   ・残響（hw_boss）が出るとき zankyou_enter */
(function(){
  const W=(name,fn)=>{const f=window[name];if(typeof f!=="function")return;window[name]=fn(f)};
  W("showScene",f=>function(key,done){if((key==="zero_ed"||key==="zero_ed_short")&&typeof G!=="undefined"&&G&&G.zeroDone&&typeof saveRun==="function"){try{saveRun({s:"zdone"})}catch(x){}}/* ★v0.22.207 BUG-74：ZERO の報酬のあとは「終わった」の印でセーブ（続きからはリザルト） */if(key==="zero_ed"&&typeof showCredits==="function"){const d=done;done=function(){showCredits(d)}}
    const r=f.call(this,key,done);
    try{const m=/^([a-z]+)_ed$/.exec(key);if(m&&m[1]!=="zero"&&TEXT.scenes[key]){const who=m[1];SND.cur="ending_"+who;SND.call(A=>A.bgmFor?A.bgmFor("ending",who):A.bgm("ending"))}}catch(e){}
    return r});
  if(typeof SND==="object"){const b=SND.bgm;SND.bgm=function(id){try{if(id==="title"&&(+PRF().zeroClear||0)>0&&window.AUDIO&&AUDIO.BGM_IDS&&AUDIO.BGM_IDS.includes("title_morning"))id="title_morning"}catch(e){}return b.call(this,id)}}
  /* ★v1.0.1 BUG-96：10人そろうと型のボタンが4段になり、ROAD LOG が重なり・図鑑が画面の外へ出た。
     型が5つ以上なら 5列 × 2段（10人まで）に並べ、下の段に 図鑑・ROAD LOG を左から並べる（4つまでは前のまま）。ほかのファイル（③の 3列・beta2 の棚）のあとで並べなおす。 */
  W("showHub",f=>function(){const r=f.apply(this,arguments);try{hubLayout();requestAnimationFrame(()=>{try{hubLayout()}catch(e){}})}catch(e){}return r});
  window.hubLayout=function(){const u=document.querySelector("#ui");if(!u||!u.querySelector(".hubt"))return;
    const ts=[...u.querySelectorAll(".hubt")],n=ts.length,wide=n>4,px=v=>v+"px";
    let vs=58;
    if(wide){const C=5,w=116,stp=123;ts.forEach(b=>{b.classList.add("hubt5");Object.assign(b.style,{width:px(w),height:"auto"})});
      /* 字の大きさ（小・中・大）で中身の高さが変わるので、いちばん高い札に合わせる（54〜66・下の段が画面に入る範囲） */
      const h=Math.max(54,Math.min(66,Math.ceil(Math.max(...ts.map(b=>b.offsetHeight)))));vs=h+4;
      ts.forEach((b,i)=>Object.assign(b.style,{left:px(16+(i%C)*stp),top:px(168+Math.floor(i/C)*vs),height:px(h)}))}
    let y0=240;if(!wide&&n){/* 4つまで：前の並び（170・高さ 52）のまま。文字「大」で字が欠けるときだけ高くする（BUG-96 の確かめで見つけた・前から） */
      ts.forEach(b=>{b.classList.add("hubt5");b.style.height="auto"});const h=Math.max(52,Math.min(64,Math.ceil(Math.max(...ts.map(b=>b.offsetHeight)))));ts.forEach(b=>b.style.height=px(h));y0=Math.max(240,170+h+8)}
    const rows=wide?Math.ceil(n/5):1,y=wide?168+rows*vs+4:y0,h2=wide?Math.min(44,356-(168+rows*vs+4)):56;
    const low=[...u.querySelectorAll(".hubb:not(.hubt)")].filter(b=>parseFloat(b.style.top)>=200).sort((a,b)=>(a.classList.contains("rlhub")?1:0)-(b.classList.contains("rlhub")?1:0)||parseFloat(a.style.left)-parseFloat(b.style.left));
    low.forEach((b,i)=>Object.assign(b.style,{left:px(16+i*206),top:px(y),width:"196px",height:px(h2)}))};
  /* ★v1.0.1 図鑑（3-1 の決め）：キャラの札の列が横にはみ出して「みお」「くろ」がかくれた。はみ出すときは2段に折り返し、一覧と中身を下へずらす。 */
  W("renderCodex",f=>function(){const r=f.apply(this,arguments);try{cdxWrap()}catch(e){}return r});
  window.cdxWrap=function(){const v=document.querySelector("#rr2v");if(!v)return;const bar=v.querySelector(".cdxbar"),fl=v.querySelector(".cdxflt");if(!bar||!fl)return;
    v.classList.remove("cdx2");if(fl.scrollWidth<=fl.clientWidth+1)return;v.classList.add("cdx2");
    const top=56+58+4;[".cdxlist",".cdxdet"].forEach(s=>{const e=v.querySelector(s);if(e){e.style.top=top+"px";e.style.height=(352-top)+"px"}})};
  /* ★v1.0.2 AD・シナリオ 2：設定の画面（文字「大」・小さい画面）で、いちばん下の行がボタンにかくれて見えなかった → 中の行を送れる印「▼ つづき」を出す（下まで送ると消える）。②の settings2 の行を足すあとで */
  if(typeof RRHOOK==="object"&&RRHOOK.on)RRHOOK.on("screen",o=>{if(o.n!=="opts")return;try{const sc=document.querySelector("#modal .opscroll");if(!sc||sc.parentNode.querySelector(".opmore"))return;
    const m=document.createElement("div");m.className="opmore";m.textContent="▼ つづき（上下に動かせます）";sc.after(m);
    const up=()=>{m.classList.toggle("off",!(sc.scrollTop+sc.clientHeight<sc.scrollHeight-2))};sc.addEventListener("scroll",up,{passive:true});up();requestAnimationFrame(up)}catch(e){}});
  /* ★v1.0.2 AD 3：キャラ選びの説明が枠に入らないとき（小さい画面・文字「大」）は「ねらい：…」の行を省く。車の名前は1行に入るまで字を縮める（80% まで） */
  const csRoom=d=>{const R=d.getBoundingClientRect(),bs=[...d.parentNode.querySelectorAll("button")].map(b=>b.getBoundingClientRect()).filter(q=>q.top>=R.top&&q.bottom<=R.bottom+1&&q.left>=R.left-1);
    return[...d.children].filter(e=>e.tagName!=="BUTTON").every(e=>{const q=e.getBoundingClientRect();if(!q.height)return true;if(q.bottom>R.bottom-2)return false;return!bs.some(b=>q.left<b.right&&b.left<q.right&&q.top<b.bottom&&b.top<q.bottom)})};
  window.csFit=function(){try{const ln=document.querySelector("#ui .csdesc .csline"),d=ln&&ln.closest(".csdesc");if(ln){ln.style.maxHeight="";ln.classList.remove("csclamp");ln.style.removeProperty("-webkit-line-clamp");if(ln.scrollHeight>ln.clientHeight+1){
      ln.style.maxHeight="none";if(!csRoom(d)){ln.style.maxHeight="";const parts=ln.innerHTML.split("<br>");if(parts.length>1&&/^ねらい/.test(parts[parts.length-1].replace(/<[^>]*>/g,""))){ln.innerHTML=parts.slice(0,-1).join("<br>");ln.classList.add("nonerai");ln.style.maxHeight="none";if(!csRoom(d))ln.style.maxHeight=""}
      if(ln.scrollHeight>ln.clientHeight+1){/* それでも入らない（文字「大」で1行目だけで4行）：入る行数で止めて最後を「…」（行の途中で切れない） */const lh=parseFloat(getComputedStyle(ln).lineHeight)||18,n=Math.max(2,Math.floor((ln.clientHeight+1)/lh));ln.style.setProperty("-webkit-line-clamp",String(n));ln.classList.add("csclamp")}}}}
    const car=document.querySelector("#ui .cscar");if(car){car.style.fontSize="";const w=car.clientWidth;if(w&&car.scrollWidth>w+1){const f=parseFloat(getComputedStyle(car).fontSize);let k=1;while(k>0.8&&car.scrollWidth>w+1){k-=0.05;car.style.fontSize=(f*k)+"px"}}}}catch(e){}};
  W("renderCharSel",f=>function(){const r=f.apply(this,arguments);try{csFit();requestAnimationFrame(csFit)}catch(e){}return r});
  /* ★v1.0.2 シナリオ 6：マップの点の名前が点の幅に入らないとき、字を縮めて入れる（75% まで）。名前は暗い札（css）なので、となりとくっついて読めない */
  window.nlFit=function(){try{document.querySelectorAll("#ui .node .nl").forEach(e=>{e.style.fontSize="";const w=e.parentNode.clientWidth;if(!w||e.scrollWidth<=w)return;const f=parseFloat(getComputedStyle(e).fontSize);let k=1;while(k>0.75&&e.scrollWidth>w){k-=0.05;e.style.fontSize=(f*k)+"px"}})}catch(x){}};
  W("showMap",f=>function(){const r=f.apply(this,arguments);try{nlFit()}catch(e){}return r});
  addEventListener("load",()=>W("fsAll",f=>function(){const r=f.apply(this,arguments);try{if(window.SCREEN==="chars")csFit();if(window.SCREEN==="hub"&&window.hubLayout)hubLayout();if(window.SCREEN==="map")nlFit()}catch(e){}return r}));/* 文字の大きさを変えたときも */
  /* ★v1.0.6 ★虎雪 12-08 16:24「いつも ふつう 足して」：設定の「奥義の演出」に3つ目「いつも ふつう」（同じランの2回目からも、毎回カットイン → 12コマ）。
     「ふつう」（2回目から自動で短く）が初期値のまま。値はセーブ（profile.ogFxAlways・引き継ぎコードにも入る）と端末（OPTS.ogAlways・セーブがないとき）の両方に。
     「短く」は今までどおり OPTS.ogFx="short"。フルオート周回は今までどおり出さない（anim.js ogQuiet）。②の settings2 の行を外から3つにする */
  window.ogAlways=function(){try{const p=SAVE.cur&&SAVE.cur.profile;if(p&&p.ogFxAlways!=null)return!!p.ogFxAlways}catch(e){}return!!OPTS.ogAlways};
  window.ogFxMode=function(){return OPTS.ogFx==="short"?"short":ogAlways()?"always":"full"};
  window.ogFxSet=function(v){OPTS.ogFx=v==="short"?"short":"full";const a=v==="always"?1:0;OPTS.ogAlways=a;try{const p=SAVE.cur&&SAVE.cur.profile;if(p){p.ogFxAlways=a;SAVE.auto()}}catch(e){}optsSave();try{SND.se("ui_ok")}catch(e){}renderOpts()};
  if(typeof RRHOOK==="object"&&RRHOOK.on)RRHOOK.on("screen",o=>{if(o.n!=="opts")return;try{const row=[...document.querySelectorAll("#modal .oprow")].find(r=>/^奥義の演出/.test((r.firstElementChild||{}).textContent||""));if(!row)return;
    const bx=row.querySelector(".opbtns");if(!bx||bx.dataset.og3)return;const m=ogFxMode();bx.dataset.og3=1;bx.classList.add("og3");
    bx.innerHTML=[["full","ふつう"],["always","いつも ふつう"],["short","短く"]].map(([v,n])=>`<button class="${m===v?"main":""}" data-og="${v}" onclick="ogFxSet('${v}')">${n}</button>`).join("");
    const note=[...document.querySelectorAll("#modal .small.dim.rr2opt")].find(e=>e.textContent.includes("奥義の「短く」"));if(note&&!note.dataset.og3){note.dataset.og3=1;note.textContent=note.textContent.replace("奥義の「短く」はカットインだけ（2回目からはいつも短く）。","奥義の「ふつう」は2回目から短く、「いつも ふつう」は毎回カットインと12コマ、「短く」はカットインだけ。")}}catch(e){}});
  W("enterBattle",f=>function(){const r=f.apply(this,arguments);try{if(B&&(B.key==="hw_boss")&&!B.sim&&!(G&&G.fullAuto))SND.se("zankyou_enter")}catch(e){}return r});
})();
