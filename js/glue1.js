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
  /* ===== ★design 28（★虎雪 12-09 07:39・窓口 08:08）：キャラの後ろの大きな印＝「印の層」。強さは変えない（読むだけ）。
     28-1 共通：重なり 背景 → 印 → 味方・敵（anim.js drawBattle のはじめで描く）→ 数字・予告・小窓（DOM）→ 手札・メーター。
       場所＝味方の足元の x がまん中・下の端は足元。高さ＝キャラの絵（立ちの1コマ目の見える所）の 1.1 倍。横は高さ以内・敵の足元の x から 16px 手前で切る。
       透け 0.45（いったん別の板に不透明で描いてから透かす）。奥義のカットイン・第2形態の変わり目・会話の小窓（toast2・掛け合い）の間は 0.15秒で消して、終わったら 0.15秒でもどす。
       画面での高さが 96px より小さいときは出さない。設定「キャラの後ろの印 入／切」（OPTS.markOn・初めは入・端末の設定＝セーブの判定に入れない）。
     28-2 子ごと：③のファイルは書きかえず、今の行と同じ値を読む（RIN＝B.piece・B.pieceT、SORA＝B.staff・ALLY3.notes.cap()）。動きは前の値との差で出す。
     絵：graphics\ui\c2\mark\ → assets/c2/ui/c2/mark/revremit_mark_<名前>.png（MARK_ART）。ART_HAVE にあれば絵、なければ仮の形（1色＋暗い縁1ドット）。 */
  const MK={a:1,hideT:0,last:0,box:null,cv:null,bb:new WeakMap(),st:{},
    /* 置く場所の表（graphics\ui\c2\mark\revremit_mark_parts.json）。読めるまでは同じ中身の写し */
    parts:{staff:[256,300],note:[72,144],slots:[[38,120],[94,120],[150,120],[206,120],[38,274],[94,274],[150,274],[206,274]],note_anchor:[30,117],rin_piece:[256,256],rin_dot:[24,24],rin_dot_slots:[[98,238],[128,238],[158,238]],
      luna_moon:[256,256],luna_star:[48,48],luna_dot:[16,16],luna_cells:[[40,40],[128,40],[216,40],[40,128],[128,128],[216,128],[40,216],[128,216],[216,216]],kuro_glitch:[35,45]}};window.MARK=MK;
  try{fetch("assets/c2/ui/c2/mark/revremit_mark_parts.json").then(r=>r.ok?r.json():null).then(j=>{if(j&&j.slots)Object.assign(MK.parts,j)}).catch(()=>{})}catch(e){}
  window.MARK_ART={rin:{rook:"rin_rook",bishop:"rin_bishop",knight:"rin_knight",queen:"rin_queen",dot:"rin_dot"},sora:{staff:"sora_staff",r:"sora_note_red",b:"sora_note_blue",g:"sora_note_green",w:"sora_note_white"}};
  const MP=n=>`assets/c2/ui/c2/mark/revremit_mark_${n}.png`,MIMG={};
  const mImg=n=>{const p=MP(n);if(!(window.ART_HAVE&&ART_HAVE.has(p)))return null;let i=MIMG[p];if(!i){i=MIMG[p]=new Image();i.src=p}return i.complete&&i.naturalWidth?i:null};
  window.markOn=()=>OPTS.markOn!==0&&OPTS.markOn!==false;
  /* 立ちの1コマ目の見える所の高さ（透けていない行） */
  const charBB=()=>{try{const set=PSPR();let o=MK.bb.get(set);if(o)return o;const cv=frameOf(set,"stand",0),x=cv.getContext("2d"),d=x.getImageData(0,0,cv.width,cv.height).data;let t=-1,b=-1,l=cv.width;
    for(let y=0;y<cv.height;y++){let row=false;for(let i=0;i<cv.width;i++)if(d[(y*cv.width+i)*4+3]>40){row=true;if(i<l)l=i}if(row){if(t<0)t=y;b=y}}
    o={h:t<0?cv.height:(b-t+1),left:l<cv.width?l:0,fx:(set.foot||[cv.width/2,cv.height])[0]};MK.bb.set(set,o);return o}catch(e){return{h:80,left:0,fx:0}}};
  const charH=()=>charBB().h;
  /* キャラの体の左はし（RES の x）：立ちの1コマ目の見える所の左はし */
  window.markBodyLeft=()=>{const o=charBB();return A.P.x-o.fx+o.left};
  /* 今の印の箱（RES の座標）。出さないときは null */
  /* ★design v0.11.230（★虎雪 12-09 08:42「ずらした版でいいよ」・AD v2.29）：真後ろでは駒が体にかくれるので、足元のまん中から後ろ（敵と反対の側）へ印の幅の 0.4 倍ずらす。
     左はしは画面の左はしから 4px で止める（はみ出しそうなら、ずらす量を減らす）。右は敵の足元 −16 のまま。RIN の点は駒の真下（板の中）なので印といっしょに動く */
  window.markBox=function(){if(!B||!G||!A||!A.P||!A.E)return null;const H=Math.round(charH()*1.1),cx=A.P.x,foot=A.P.y,right=A.E.x-16,dir=A.E.x>=cx?-1:1;
    let w=H,c=cx+dir*0.4*w;if(dir<0)c=Math.max(c,4+w/2);else c=Math.min(c,RES.W-4-w/2);
    if(dir<0&&c+w/2>right){w=Math.max(0,Math.min(w,(right-4)));c=Math.max(cx-0.4*w,4+w/2);if(c+w/2>right)w=Math.max(0,2*(right-c))}if(w<16)return null;
    const k=(()=>{const cv=document.getElementById("cv");return cv?cv.getBoundingClientRect().height/RES.H:1})();
    return{x:c-w/2,y:foot-H,w,h:H,cx,mx:c,foot,k,px:H*k,shift:Math.round((cx-c)*100)/100,bodyLeft:markBodyLeft(),rowTop:markRowTop()}};
  /* 資源の行（③の .a3band）の上の端（RES の y）。なければ足元 */
  window.markRowTop=()=>{try{const e=document.querySelector("#ui .a3band"),c=document.getElementById("cv");if(e&&c){const r=e.getBoundingClientRect(),q=c.getBoundingClientRect();if(r.height)return(r.top-q.top)/(q.height/RES.H)}}catch(x){}return A.P.y};
  const TALK=/^(?!(MT|AT|CVT|BIKE)：)[^\s：]{1,8}：/;
  window.markHidden=function(){if(MK.hideT>performance.now())return"phase";if(document.getElementById("ogcut"))return"ogcut";const u=document.getElementById("ui");if(u){const mb=(()=>{try{return(modeBanner()||[]).join("　")}catch(e){return""}})();if(u.querySelector(".duo")||[...u.querySelectorAll(".toast2")].some(e=>{const t=e.textContent||"";return t!==mb&&TALK.test(t)}))return"talk"}return""};/* 走りかたの説明（modeBanner・「自転車：」など）は会話でない *//* 会話＝掛け合いの吹き出しと「名前：」の小窓（走りかたの説明「MT：…」などは会話でない） */
  if(typeof phaseSnd==="function"){const f=phaseSnd;window.phaseSnd=function(){MK.hideT=performance.now()+1200;return f.apply(this,arguments)}}/* 第2形態の変わり目（白い光 0.3秒＋形の入れかえ）は 1.2秒 */
  const ease=t=>t<0?0:t>1?1:1-(1-t)*(1-t);
  const MARKS={
   RIN:{state:()=>({p:B.piece||null,t:B.pieceT|0}),
    /* 絵の座標（256×256）：駒の台の下 y218・残る番の点 24×24 は駒の真下 rin_dot_slots（30px おき・4つ目からも同じ間）。印の箱に、下の端をそろえて縮める */
    draw(g,bx,s,now){const R=["rook","bishop","knight","queen"],st=MK.st.RIN||(MK.st.RIN={p:null,t:0,pop:0,old:null,oldT:0,fadeDot:[]}),P=MK.parts;
      if(s.p!==st.p){const up=R.indexOf(s.p)>R.indexOf(st.p);if(st.p&&!up){st.old=st.p;st.oldT=now}if(s.p&&up)st.pop=now;if(!s.p&&st.p){st.old=st.p;st.oldT=now}st.p=s.p}
      if(s.t<st.t&&s.p)for(let i=s.t;i<st.t;i++)st.fadeDot.push([i,now]);st.t=s.t;st.fadeDot=st.fadeDot.filter(d=>now-d[1]<200);
      const k=Math.min(bx.w,bx.h)/256,ox=(bx.w-256*k)/2,oy=bx.h-256*k,pcx=ox+128*k,pcy=oy+128*k;
      const piece=(p,a,sc)=>{if(!p||a<=0)return;g.save();g.globalAlpha=a;g.translate(pcx,pcy);g.scale(sc,sc);const im=mImg(MARK_ART.rin[p]),sz=256*k;
        if(im){g.drawImage(im,-sz/2,-sz/2,sz,sz)}else{const col=p==="queen"?"#FFF2B0":"#D8E6FF",edge="#1A1F33",s2=sz*0.36;
          const shp=()=>{g.beginPath();if(p==="rook")g.rect(-s2*.7,-s2*.9,s2*1.4,s2*1.8);else if(p==="bishop"){g.moveTo(0,-s2*.95);g.lineTo(s2*.75,s2*.9);g.lineTo(-s2*.75,s2*.9);g.closePath()}
            else if(p==="knight"){g.moveTo(-s2*.7,s2*.9);g.lineTo(-s2*.7,-s2*.9);g.lineTo(s2*.7,-s2*.9);g.lineTo(s2*.7,-s2*.2);g.lineTo(0,-s2*.2);g.lineTo(0,s2*.9);g.closePath()}else g.arc(0,0,s2*.88,0,Math.PI*2)};
          shp();g.lineWidth=2;g.strokeStyle=edge;g.fillStyle=col;g.fill();g.stroke();if(p==="queen"){g.strokeStyle="#FFC83D";shp();g.stroke()}}
        g.restore()};
      if(st.old){const f=(now-st.oldT)/200;if(f>=1)st.old=null;else piece(st.old,1-f,1)}
      if(st.p){const sc=st.pop&&now-st.pop<200?1.15-0.15*ease((now-st.pop)/200):1;piece(st.p,1,sc);
        if(st.pop&&now-st.pop<200){g.save();g.globalAlpha=0.6*(1-(now-st.pop)/200);g.fillStyle="#FFD34D";g.fillRect(pcx-110*k,oy+20*k,220*k,200*k);g.restore()}
        if(false){/* ★AD v2.32・design 28-2 の直し：残る番の点は印から省く（8サイズとも資源の行にかくれた＝数は行で読む）。作りは残すが描かない */const DS=P.rin_dot_slots,dz=24*k,dot=(i,a)=>{const q=DS[Math.min(i,DS.length-1)],x=q[0]+(i>=DS.length?(i-DS.length+1)*30:0),y=q[1];
            const L=Math.min(st.t,6),sh=L>DS.length?-(L-DS.length)*15:0;const im=mImg(MARK_ART.rin.dot);g.globalAlpha=a;const X=ox+(x+sh)*k-dz/2,Y=oy+y*k-dz/2;
            if(im)g.drawImage(im,X,Y,dz,dz);else{g.fillStyle="#1A1F33";g.fillRect(X-1,Y-1,dz+2,dz+2);g.fillStyle="#C5FF45";g.fillRect(X,Y,dz,dz)}g.globalAlpha=1};
          for(let i=0;i<st.t;i++)dot(i,1);st.fadeDot.forEach(([i,t0])=>dot(i,1-(now-t0)/200))}}}},
   SORA:{state:()=>({n:(B.staff||[]).slice(),cap:(()=>{try{return ALLY3.notes.cap()}catch(e){return 8}})()}),
    /* 絵の座標（256×300）：五線2段（上1〜4・下5〜8・古いものが上の左）、音符 72×144 の玉の真ん中 (30,117) を slots に置く。上限が 8 より多い（余韻の木で 10）ときは1段の数を増やして同じ幅に詰める */
    draw(g,bx,s,now){const st=MK.st.SORA||(MK.st.SORA={n:[],born:[],gone:[]}),P=MK.parts,C={r:"#FF4040",b:"#5CB8FF",g:"#5BE37D",w:"#F7F9F5"},CN={r:"red",b:"blue",g:"green",w:"white"};
      const o=st.n,n=s.n;let pre=0;while(pre<o.length&&pre<n.length&&o[pre]===n[pre])pre++;
      if(n.length!==o.length||pre<Math.max(n.length,o.length)){
        if(pre===o.length&&n.length>o.length){for(let i=o.length;i<n.length;i++)st.born[i]=now}
        else{const cnt={};n.forEach(c=>cnt[c]=(cnt[c]||0)+1);o.forEach((c,i)=>{if(cnt[c])cnt[c]--;else st.gone.push([i,c,now])});st.born=[];for(let i=pre;i<n.length;i++)st.born[i]=now}
        st.n=n.slice()}
      st.gone=st.gone.filter(x=>now-x[2]<200);
      const cap=Math.max(s.cap,n.length,1),SL=P.slots,AN=P.note_anchor,NW=P.note[0],NH=P.note[1],k=Math.min(bx.w/256,bx.h/300),ox=(bx.w-256*k)/2,oy=bx.h-300*k;
      let pos;if(bx.small){/* 小さい形：五線を省いて音符だけを横一列（大きさは同じ・箱の幅に詰める） */const nw=NW*k,step=cap>1?Math.min(56*k,(bx.w-nw)/(cap-1)):0,y=bx.h-(NH-AN[1])*k-2;pos=i=>[AN[0]*k+i*step,y]}
      else{const per=Math.max(4,Math.ceil(cap/2)),x0=SL[0][0],x1=SL[3][0];pos=i=>{const row=i<per?0:1,j=row?i-per:i,x=per>1?x0+(x1-x0)*j/(per-1):x0;return[ox+x*k,oy+SL[row?4:0][1]*k]}
        const stf=mImg(MARK_ART.sora.staff);if(stf)g.drawImage(stf,ox,oy,256*k,300*k);else for(const y0 of [32,186])for(let i=0;i<5;i++){const y=oy+(y0+i*22)*k;g.fillStyle="#1A1F33";g.fillRect(ox+8*k,y-1,240*k,4);g.fillStyle="#D8E6FF";g.fillRect(ox+8*k,y,240*k,2)}}
      const note=(c,x,y,a)=>{if(a<=0)return;const im=mImg(MARK_ART.sora[c]),w=NW*k,h=NH*k;g.globalAlpha=a;
        if(im)g.drawImage(im,x-AN[0]*k,y-AN[1]*k,w,h);else{const r=w*0.36;g.fillStyle="#1A1F33";g.beginPath();g.arc(x,y,r+1.5,0,Math.PI*2);g.fill();g.fillStyle=C[c]||"#fff";g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();g.fillRect(x+r-2,y-h*0.7,Math.max(2,r*0.25),h*0.7)}g.globalAlpha=1};
      n.forEach((c,i)=>{const [x,y]=pos(i),t=st.born[i]!=null?(now-st.born[i])/150:1;note(c,x,y-(t<1?(1-ease(t))*bx.h*0.3:0),1)});
      st.gone.forEach(([i,c,t0])=>{const f=(now-t0)/200,[x,y]=pos(i);note(c,x+f*bx.w*0.5,y,1-f)})}},
   /* ★版2の準備（AD v2.31・窓口 12-09 11:01）：KURO の心拍の線は①が描く。明るい2ドット＋暗い縁1ドット（SORA の五線と同じ形）。
      色＝帯の中は明るい赤、帯の外は同じ赤の 60%。帯は `MARK.kuroBand`（仮に 170 以上＝行の数字が赤くなる所・決めが来たら直す）。
      波の速さは行の心拍の線と同じ（1拍 60/max(60,心拍)×2 秒）。転倒＝線が一度平らに（0.3秒）。その下にグリッチの四角（今の数・最大 glMax・仮の形、絵 35×45 は版2で）。
      小さい形は線だけ。**出すのは版2（v1.0.8）の絵がそろってから**＝MARK_ON に KURO を入れるまで出さない */
   KURO:{state:()=>({hr:B.hr||0,gl:B.gl||0,gm:(()=>{try{return ALLY3.kuro.glMax()}catch(e){return 10}})(),fall:!!B.fallNext}),
    draw(g,bx,s,now){const st=MK.st.KURO||(MK.st.KURO={ph:0,last:now,gl:0,born:[],gone:[],fall:false,flatT:0});
      const dt=Math.min(100,now-st.last);st.last=now;const per=Math.max(250,60/Math.max(60,s.hr)*2*1000);st.ph=(st.ph+dt/per)%1;
      if(s.fall&&!st.fall)st.flatT=now;st.fall=s.fall;
      if(s.gl>st.gl)for(let i=st.gl;i<s.gl;i++)st.born[i]=now;if(s.gl<st.gl)for(let i=s.gl;i<st.gl;i++)st.gone.push([i,now]);st.gl=s.gl;st.gone=st.gone.filter(x=>now-x[1]<200);
      const W=bx.w,H=bx.h,flat=now-st.flatT<300?1-(now-st.flatT)/300:0,col=markKuroCol(s.hr);let y0=Math.round(H*0.55),amp=H*0.22;
      /* ★AD v2.34：心拍の線は頭の少し上（印の上の端より上）へ。四角を5段（上限 15）積んでもかからない所＝5段目の上の端 −2 より上、上の帯（y 16）+2 より下。
         波の高さは そのすき間に入るように（上へ 1・下へ 0.6）。小さい形（四角なし）は前のまま */
      if(!bx.small){const k0=Math.min(W,H)/256,ch0=45*k0,gp0=Math.max(1,4*k0),sq5=(bx.rowTop-8)-bx.y-5*ch0-4*gp0,lo=sq5-2,hi=(MK.kuroTopY-bx.y)+2;amp=Math.max(4,Math.min(H*0.22,(lo-hi)/1.6));y0=hi+amp;
        MK.kuroLine={top:bx.y+y0-amp-1,bottom:bx.y+y0+0.6*amp+1,x0:bx.x,x1:bx.x+W,sq5:bx.y+sq5}}
      /* ★AD v2.33 案A（design 28-2）：四角は上へ積む。1段目は資源の行のすぐ上に 8px あけ、2段目・3段目…と上へ。1段3つ（体の左はし −8 まで）・左から右・下の段から。上限 15 で5段。
         心拍の線は今の場所のまま、四角は線の後ろ（先に描く）。小さい形は線だけ */
      if(!bx.small){const k=Math.min(W,H)/256,cw=35*k,ch=45*k,gap=Math.max(1,4*k),n=Math.min(s.gl,s.gm),lim=bx.bodyLeft-8-bx.x,per=Math.max(1,Math.floor((lim+gap)/(cw+gap))),base=(bx.rowTop-8)-bx.y;
        MK.kuroGrid={per,cw,ch,gap,lim,base};
        const cell=(i,a,dx)=>{const r=Math.floor(i/per),c=i%per,x=c*(cw+gap)+dx+(i%2?2.5:-2.5)*k,y=base-ch-r*(ch+gap);const im=mImg(MARK_ART.kuro.cell);g.globalAlpha=a;
          if(im)g.drawImage(im,x,y,cw,ch);else{g.fillStyle="#140A10";g.fillRect(x-1,y-1,cw+2,ch+2);g.fillStyle="#FF4A5A";g.fillRect(x,y,cw,ch)}g.globalAlpha=1};
        MK.kuroCells=[];for(let i=0;i<n;i++){const b0=st.born[i],f=b0!=null&&now-b0<150?(now-b0)/150:1;cell(i,f<1?(Math.sin(f*Math.PI*6)>0?1:0.3):1,0);const r=Math.floor(i/per),c=i%per;MK.kuroCells.push([bx.x+c*(cw+gap)+(i%2?2.5:-2.5)*k,bx.y+base-ch-r*(ch+gap),cw,ch])}
        st.gone.forEach(([i,t0])=>{const f=(now-t0)/200;cell(i,1-f,(i%2?1:-1)*f*6*k)})}
      const beat=u=>{u=((u%1)+1)%1;if(u<0.30)return 0;if(u<0.36)return-0.18*Math.sin((u-0.30)/0.06*Math.PI);if(u<0.42)return 0;if(u<0.45)return 1*(u-0.42)/0.03;if(u<0.49)return 1-1.6*(u-0.45)/0.04;if(u<0.52)return-0.6+0.6*(u-0.49)/0.03;return 0};
      const beats=2,pts=[];for(let x=0;x<=W;x+=1){const u=x/W*beats-st.ph*beats;pts.push([x,y0-amp*beat(u)*(1-flat)])}
      const path=()=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))};
      g.save();g.lineJoin="miter";g.lineCap="butt";path();g.lineWidth=4;g.strokeStyle="#140A10";g.stroke();path();g.lineWidth=2;g.strokeStyle=col;g.stroke();g.restore()}},
   /* ★design 28 版2：LUNA＝大きな月（今の月の段の形）と、まわりに夜空の9マスの星（灯った星は明るく・空いたマスは点）。256×256 の座標（parts：月の真ん中 (128,128)・9マス luna_cells・5 は月の上）。
      動き：月が進む＝形を入れかえ（0.2秒）／星が灯る＝点が星に（0.15秒）／星座の完成・流星群＝9つが一度に光る（0.3秒）。小さい形は月だけ（完成・流星群のとき月のまわりが一度光る）。
      値：G.moon%4（ALLY3.luna.moon()）・B.sky。完成＝ALLY3.se("luna_full")、流星群＝OPS.ryuuseigun（ためし打ちの B.sim は数えない） */
   LUNA:{state:()=>({m:(()=>{try{return ALLY3.luna.moon()}catch(e){return 0}})(),sky:(B.sky||[]).map(Boolean)}),
    draw(g,bx,s,now){const st=MK.st.LUNA||(MK.st.LUNA={m:null,old:null,oldT:0,sky:[],born:[]}),P=MK.parts,MN=["new","crescent","half","full"];
      if(st.m!==s.m){if(st.m!=null){st.old=st.m;st.oldT=now}st.m=s.m}
      s.sky.forEach((v,i)=>{if(v&&!st.sky[i])st.born[i]=now});st.sky=s.sky.slice();
      const k=Math.min(bx.w,bx.h)/256,ox=(bx.w-256*k)/2,oy=bx.h-256*k,sz=256*k,fl=MK.lunaFlash&&now-MK.lunaFlash<300?1-(now-MK.lunaFlash)/300:0;
      const moon=(m,a)=>{if(a<=0)return;const im=mImg(MARK_ART.luna[MN[m]]);g.globalAlpha=a;if(im)g.drawImage(im,ox,oy,sz,sz);else{g.fillStyle="#1A1F33";g.beginPath();g.arc(ox+128*k,oy+128*k,94*k,0,Math.PI*2);g.fill();g.fillStyle=m===0?"#2A2F55":"#F8E9A8";g.beginPath();g.arc(ox+128*k,oy+128*k,92*k,0,Math.PI*2);g.fill()}g.globalAlpha=1};
      if(st.old!=null&&now-st.oldT<200){const f=(now-st.oldT)/200;moon(st.old,1-f);moon(st.m,f)}else moon(st.m,1);
      if(fl>0){g.save();g.globalAlpha=0.8*fl;g.strokeStyle="#FFF6C8";g.lineWidth=Math.max(3,10*k);g.beginPath();g.arc(ox+128*k,oy+128*k,104*k,0,Math.PI*2);g.stroke();g.restore()}
      if(bx.small)return;/* 小さい形は月だけ（28-1b） */
      const C=P.luna_cells,SW=P.luna_star[0]*k,DW=P.luna_dot[0]*k;
      C.forEach(([cx,cy],i)=>{const x=ox+cx*k,y=oy+cy*k,lit=s.sky[i],b0=st.born[i],t=lit&&b0!=null&&now-b0<150?(now-b0)/150:1;
        if(lit){const sc=0.4+0.6*ease(t),im=mImg(MARK_ART.luna.star),w=SW*sc;if(t<1){const id=mImg(MARK_ART.luna.dot);if(id){g.globalAlpha=1-t;g.drawImage(id,x-DW/2,y-DW/2,DW,DW);g.globalAlpha=1}}
          if(im)g.drawImage(im,x-w/2,y-w/2,w,w);else{g.fillStyle="#1A1F33";g.fillRect(x-w/2-1,y-w/2-1,w+2,w+2);g.fillStyle="#FFD34D";g.fillRect(x-w/2,y-w/2,w,w)}}
        else{const im=mImg(MARK_ART.luna.dot);if(im)g.drawImage(im,x-DW/2,y-DW/2,DW,DW);else{g.fillStyle="#8D93C8";g.fillRect(x-DW/2,y-DW/2,DW,DW)}}
        if(fl>0){g.save();g.globalAlpha=0.9*fl;g.fillStyle="#FFF6C8";g.beginPath();g.arc(x,y,SW*0.6,0,Math.PI*2);g.fill();g.restore()}})}},
  };
  window.MARKS=MARKS;
  /* ★design v0.11.232 28-2：心拍の線の色は 16-5 の心拍の帯（倍率の段）の4色＝白・黄・橙・赤（180〜200＝転倒の手前）。境は手で書かず CHARS.KURO.rule.hrMul（今の RULE()）の帯から読む */
  MK.kuroTopY=18;/* 上の帯（道のりの札・y 4〜16）の下 */
  MK.kuroCols=["#F7F9F5","#FFD34D","#FF8A40","#FF4040"];
  window.markKuroTier=hr=>{let t=0;try{const T=(RULE().hrMul||CHARS.KURO.rule.hrMul||[]);T.forEach(([lo],i)=>{if(hr>=lo)t=i})}catch(e){}return Math.min(t,MK.kuroCols.length-1)};
  window.markKuroCol=hr=>MK.kuroCols[markKuroTier(hr)];
  window.MARK_ON={RIN:1,SORA:1,LUNA:1,KURO:1};/* ★v1.0.8 版2（LUNA・KURO）の絵がそろった */
  MARK_ART.kuro={cell:"kuro_glitch"};MARK_ART.luna={new:"luna_moon_new",crescent:"luna_moon_crescent",half:"luna_moon_half",full:"luna_moon_full",star:"luna_star",dot:"luna_dot"};
  /* LUNA の「9つが一度に光る」の合図：星座の完成（③の音 luna_full と同じ時）・流星群（カードの効き）。③のファイルは書きかえず、外から包む */
  try{if(window.ALLY3&&ALLY3.se){const f=ALLY3.se;ALLY3.se=function(id){if(id==="luna_full"&&!(B&&B.sim))setTimeout(()=>{MK.lunaFlash=performance.now()},(arguments[2]|0));return f.apply(this,arguments)}}}catch(e){}
  try{if(typeof OPS!=="undefined"&&OPS.ryuuseigun){const f=OPS.ryuuseigun;OPS.ryuuseigun=function(){if(!(B&&B.sim))MK.lunaFlash=performance.now();return f.apply(this,arguments)}}}catch(e){}
  window.markDraw=function(g){try{const ch=G&&G.char,M=MARK_ON[ch]&&MARKS[ch],now=performance.now(),dt=Math.min(100,now-(MK.last||now));MK.last=now;
    if(!M||!B||window.SCREEN!=="battle"||!markOn()){MK.a=0;MK.box=null;return}
    const bx=markBox(),hid=markHidden(),tgt=hid?0:1;MK.a+=Math.sign(tgt-MK.a)*Math.min(Math.abs(tgt-MK.a),dt/150);MK.hid=hid;
    /* ★design v0.11.231 28-1b：印の高さ 96px 以上＝ふつうの形・64〜96px＝小さい形（不透明度 0.55・細かいものを省く）・64px 未満は出さない */
    if(!bx||bx.px<64){MK.box=null;MK.small=false;MK.tiny=!!bx;return}bx.small=bx.px<96;MK.small=bx.small;MK.tiny=false;MK.box=bx;const s=M.state();
    let cv=MK.cv;const TOP=ch==='KURO'?Math.ceil(bx.h*0.6):0/* KURO の四角は上へ積む（上限 15 で5段・印の上の端より上へ出る分） */,W=Math.ceil(bx.w),H=Math.ceil(bx.h)+TOP;if(!cv){cv=MK.cv=document.createElement("canvas")}if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
    const c=cv.getContext("2d");c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);c.imageSmoothingEnabled=false;c.translate(0,TOP);M.draw(c,{w:W,h:Math.ceil(bx.h),small:bx.small,x:bx.x,y:bx.y,bodyLeft:bx.bodyLeft,rowTop:bx.rowTop},s,now);MK.drawn=now;
    if(MK.a<=0.001)return;MK.al=bx.small?0.55:0.45;g.save();g.globalAlpha=MK.al*MK.a;g.drawImage(cv,Math.round(bx.x),Math.round(bx.y)-TOP);g.restore()}catch(e){if(!MK.err){MK.err=1;console.warn(e)}}};
  /* 設定：「後ろの印 入／切」（text-add v0.22.114 87章 opt_bgmark・説明 opt_bgmark_desc は下の説明の行のあとに） */
  window.markSet=function(v){OPTS.markOn=v?1:0;optsSave();try{SND.se("ui_ok")}catch(e){}renderOpts()};
  if(typeof RRHOOK==="object"&&RRHOOK.on)RRHOOK.on("screen",o=>{if(o.n!=="opts")return;try{const sc=document.querySelector("#modal .opscroll");if(!sc||sc.querySelector(".markrow"))return;
    const rows=[...sc.querySelectorAll(".oprow")],after=rows.find(r=>/^撃破演出/.test((r.firstElementChild||{}).textContent||""))||rows[rows.length-1];if(!after)return;const on=markOn();
    const r=document.createElement("div");r.className="oprow rr2opt markrow";r.innerHTML=`<span>${(typeof TEXT!=="undefined"&&TEXT.ui&&TEXT.ui.opt_bgmark)||"後ろの印"}</span><span class="opbtns">${[[1,"入"],[0,"切"]].map(([v,n])=>`<button class="${(on?1:0)===v?"main":""}" data-mark="${v}" onclick="markSet(${v})">${n}</button>`).join("")}</span>`;after.after(r);
    const note=[...document.querySelectorAll("#modal .small.dim.rr2opt")].pop();if(note&&!note.dataset.mark){note.dataset.mark=1;note.textContent+=((typeof TEXT!=="undefined"&&TEXT.ui&&TEXT.ui.opt_bgmark_desc)||"りんの駒・そらの音符などを、後ろに大きく出します。")/* ★text-add v0.22.114 87章 opt_bgmark・opt_bgmark_desc */}}catch(e){}});
  W("enterBattle",f=>function(){const r=f.apply(this,arguments);try{if(B&&(B.key==="hw_boss")&&!B.sim&&!(G&&G.fullAuto))SND.se("zankyou_enter")}catch(e){}return r});
})();
/* ★v1.0.16 design 30-2（★虎雪 12-14 18:35「KUROのランの時は出なくていいんじゃない？」・v0.11.238）：KURO のときは腐る5枚を出さない。
   CHARS.KURO.poolSkip の5枚を、報酬（持ちこみのミニカーの枠も）・ミニカーの10枚の抽選（重み 0）・ゴーストの候補から外す。初期デッキ・デッキの画面・読みかえは変えない。
   図鑑の5枚は説明の下に1行（design 30-3 テキスト班）。③の pool を作る所はさわらず、外から包む。 */
(function(){
  if(typeof CHARS==="undefined"||!CHARS.KURO)return;
  CHARS.KURO.poolSkip=["qshift","clutchk","ebrake","heeltoe","fuelcut"];
  const POOL_SKIP_LINE={KURO:"自転車（クロ）では出ない"};
  const skipOf=ch=>{const c=CHARS[ch];return c&&Array.isArray(c.poolSkip)?c.poolSkip:[]};
  const idOf=c=>c&&typeof c==="object"?c.id:c;
  const clean=()=>{try{Object.keys(CHARS).forEach(ch=>{const s=skipOf(ch);if(s.length&&Array.isArray(CHARS[ch].pool)&&CHARS[ch].pool.some(id=>s.includes(id)))CHARS[ch].pool=CHARS[ch].pool.filter(id=>!s.includes(id))})}catch(e){}};
  window.poolSkipOf=skipOf;clean();
  if(typeof rewardOptions==="function"){const f=rewardOptions;rewardOptions=function(){clean();const s=G?skipOf(G.char):[];if(!s.length)return f.apply(this,arguments);
    const b0=G.bring;try{if(Array.isArray(b0))G.bring=b0.map(m=>m&&Array.isArray(m.cards)?Object.assign({},m,{cards:m.cards.filter(c=>!s.includes(idOf(c)))}):m);return f.apply(this,arguments)}finally{G.bring=b0}}}
  if(typeof mcTen==="function"){const f=mcTen;mcTen=function(){const s=G?skipOf(G.char):[];if(!s.length)return f.apply(this,arguments);
    const d0=G.deck;try{G.deck=d0.filter(c=>!s.includes(idOf(c)));return f.apply(this,arguments)}finally{G.deck=d0}}}
  ["ghostRareOpts","ghostEpicOpts"].forEach(n=>{if(typeof window[n]==="function"){const f=window[n];window[n]=function(){clean();return f.apply(this,arguments)}}});
  if(typeof cdxDetailHTML==="function"){const f=cdxDetailHTML;cdxDetailHTML=function(t,L){const h=f.apply(this,arguments);try{if(t!=="card")return h;const x=(L||[]).find(y=>y.id===CDX.sel);if(!x||!x.seen)return h;
    const ls=Object.keys(POOL_SKIP_LINE).filter(ch=>skipOf(ch).includes(x.id));if(!ls.length)return h;const k='<div class="cdxd" data-gloss>',i=h.indexOf(k);if(i<0)return h;const j=h.indexOf("</div>",i)+6;
    const U=(typeof TEXT!=="undefined"&&TEXT.ui)||{};return h.slice(0,j)+ls.map(ch=>`<div class="small dim nfl poolskip">${esc(U["pool_skip_"+ch.toLowerCase()]||POOL_SKIP_LINE[ch])}</div>`).join("")+h.slice(j)}catch(e){return h}}}
})();
/* ★v1.0.17 design 30-4（v0.11.239）：KURO（car.type==="bike"）では回転の効果は何もしない（ログも出さない）。②③のものも含め、外から包む。
   回転の費用 0・帯・レッド・リミット・ブロー・番の終わりの −3000・タコメーターは engine.js／anim.js／screens.js（noRev）。
   報酬の持ちこみの枠でも、回転・ギア・シフトが条件のカード（revCondCard）は KURO に出さない（持ちこみの10枚と同じ考え）。 */
(function(){
  if(typeof OPS==="undefined"||typeof noRev!=="function")return;
  ["revDown","limitGuard","heelToe","forcePerfect","perfTwice","kickDown","down1","revUp","revUpCap","setRpmRed","rpmTo"].forEach(k=>{const f=OPS[k];if(typeof f!=="function"||f.__noRev)return;
    const g=function(){if(noRev())return;return f.apply(this,arguments)};g.__noRev=1;OPS[k]=g});
  /* ★v1.0.18：報酬の「持ちこみの枠」も、持ちこみの10枚と同じ決まり（carryOK）で外す（全員） */
  if(typeof rewardOptions==="function"){const f=rewardOptions;rewardOptions=function(){if(!G||typeof carryOK!=="function")return f.apply(this,arguments);
    const b0=G.bring;try{if(Array.isArray(b0))G.bring=b0.map(m=>m&&Array.isArray(m.cards)?Object.assign({},m,{cards:m.cards.filter(c=>carryOK(c&&typeof c==="object"?c.id:c,G.char,G.car))}):m);return f.apply(this,arguments)}finally{G.bring=b0}}}
  if(typeof meterC2==="function"&&typeof meterBike==="function"){const f=meterC2;meterC2=function(g,x0,y0){if(noRev())return meterBike(g,x0,y0);return f.apply(this,arguments)}}
})();
/* ★v1.0.18 design 30-5（v0.11.240・QA 166章）
   (1) own_only＝その子の仕組み（LUNA の月・星／RIN の駒・射程／SORA の音符／KURO の心拍・グリッチ／MIO の CVT の帯）がないと何もしない・打てないカード。本人のランだけ（持ちこみの10枚・報酬の持ちこみの枠）。
       ③の6人のカードに①が印をつけた（fx がぜんぶ仕組みの効果のカード・ほかの子が打つとエラーになったカード）。③が直すならこの表だけ。
   (2) BUG-100：効果（OPS）が仕組みの値がなくてエラーになっても止まらない＝その効果は何もしないで終わる（ほかの効果・カードの片づけは続く）。
   (3) BUG-101・気になる(2)：KURO では「何もしない」効果のログ（回転・シフト・ブロー・オーバーレブ・リミット・パーフェクト・ギア・レッドの言葉）を出さない。カードの行（▶）と番の行（—）は残す。 */
(function(){
  const OWN_ONLY=["s_dropbeat","s_waon","s_loop","s_metronome","s_sabi","s_sokkyou","s_nt2","f_s_beatdown","f_s_sanwaon","s_blue",
    "r_checkmate","r_houi","f_r_tsumenoissi","r_dig1","r_queens",
    "l_tenkyuu","l_nt2","l_shingetsu","l_nt1","f_l_sakunokasa","l_oracle",
    "ku_kusariwana","ku_dancing","ku_uragaeshi","ku_kodou","ku_akaikusari","ku_nt1","ku_nt2","f_ku_odorukodou","f_ku_akaikusariwana","ku_dig1",
    "mi_dig1","mi_dig2",
    /* ★v1.0.20 design 30-7（3）：主な効果がその子の仕組みのカードを足す */"ku_bagurase","ku_kurosystem","l_hoshiyomi","f_s_sokkyouonkai"];
  if(typeof CARDS!=="undefined")OWN_ONLY.forEach(id=>{if(CARDS[id])CARDS[id].own_only=1});
  window.OWN_ONLY_IDS=OWN_ONLY;
  if(typeof OPS!=="undefined")Object.keys(OPS).forEach(k=>{const f=OPS[k];if(typeof f!=="function"||f.__safe)return;
    const g=function(){try{return f.apply(this,arguments)}catch(e){try{console.warn("[BUG-100] 効果をとばした",k,String(e))}catch(_){}return undefined}};g.__safe=1;g.__orig=f.__orig||f;OPS[k]=g});
  if(typeof addLog==="function"&&typeof noRev==="function"){const f=addLog,RX=/回転|シフト|ブロー|オーバーレブ|リミット|パーフェクト|ギア|レッド/;
    addLog=function(t){try{if(noRev()&&typeof t==="string"&&!/^[▶—]/.test(t)&&RX.test(t))return}catch(e){}return f.apply(this,arguments)}}
})();
/* ★v1.0.19 design 30-6：KURO の心拍の4色（白 60〜99・黄 100〜139・橙 140〜179・赤 180〜200）。境は CHARS.KURO.rule.hrMul（今の RULE()）から読む＝markKuroTier／markKuroCol（28-2 の印の線と同じ）。
   資源の行の心拍の数字・心拍のメーター（③の a3beat と数字）をこの4色に。1拍の絵は kuro_beat_{low,mid,high,max}（max の絵が来るまでは high）。③のファイルはさわらず外から包む。 */
(function(){
  if(typeof ALLY3==="undefined"||typeof markKuroCol!=="function")return;const A3=ALLY3;
  const NM=["low","mid","high","max"],P=n=>`assets/c2/ui/c2/newfour/revremit_ui_kuro_beat_${n}.png`,have=p=>typeof artHave!=="function"||artHave(p);
  window.kuroBeatArt=hr=>{const t=markKuroTier(hr);for(let k=t;k>=0;k--)if(have(P(NM[k])))return NM[k];return"low"};
  const paint=u=>{try{if(!(G&&G.char==="KURO"&&B&&u))return;const hr=B.hr||0,col=markKuroCol(hr);
    const ic=u.querySelector('.a3band img[src*="kuro_heart_icon"],.a3band .gl');const it=ic&&ic.closest(".it");const b=it&&it.querySelector("b");if(b){b.style.setProperty("color",col,"important");b.dataset.hrTier=markKuroTier(hr)}/* 上がり・下がりの色の動き（.up／.dn）より4色を先に */
    const bp=u.querySelector(".a3bpm");if(bp){bp.style.setProperty("color",col,"important");bp.dataset.hrTier=markKuroTier(hr)}
    const bt=u.querySelector(".a3beat");if(bt){const n=kuroBeatArt(hr);bt.dataset.beat=n;bt.style.backgroundImage=`url(${P(n)})`}}catch(e){}};
  ["skin","band"].forEach(k=>{if(typeof A3[k]!=="function")return;const f=A3[k];A3[k]=function(u){const r=f.apply(this,arguments);paint(u);return r}});
})();
/* ★v1.0.20 AD v2.53 の気づき：心拍の波のメーター（③の a3sk）で、右の数字に最後の1拍の線が重なる＝波を数字の 2px 手前で止め、数字の下に暗い地も敷く。 */
(function(){if(typeof document==="undefined")return;const st=document.createElement("style");st.textContent=".a3sk .a3beat{width:82px}.a3sk .a3bpm{background:#07080d;padding:0 1px;z-index:2}"/* 波は x16〜98（数字 x100 の 2px 手前）で止め、数字の下に暗い地 */;document.head.appendChild(st)})();
