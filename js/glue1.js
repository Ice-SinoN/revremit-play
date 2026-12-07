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
  W("enterBattle",f=>function(){const r=f.apply(this,arguments);try{if(B&&(B.key==="hw_boss")&&!B.sim&&!(G&&G.fullAuto))SND.se("zankyou_enter")}catch(e){}return r});
})();
