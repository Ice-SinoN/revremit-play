/* ★v0.22.217（QA の「気になる」・③の合成カードの絵が 404）：③の ally3_ui.js は、③の6人のカードの絵（ALLY3.cardArt）を
   1枚ずつ new Image() で読んでみて、読めたら ART_HAVE に足す。グラの絵がまだない合成カードなどは、そのたびに 404 が出ていた。
   ①の版（アーティファクト・1ファイル・play）は、置いた絵がぜんぶ manifest（ART_HAVE）に入っているので、読んでみる必要がない。
   → ART_HAVE ができたあとは、ALLY3.cardArt を「ART_HAVE にある絵」だけにする（＝読んでみる絵はなくなり、404 が出ない）。
   manifest のない作業場（③の手元など）では、ART_HAVE がないあいだは今までどおり。③のファイルはさわらない。 */
(function(){try{const A3=globalThis.ALLY3;if(!A3)return;let raw=Array.isArray(A3.cardArt)?A3.cardArt:[];
  Object.defineProperty(A3,"cardArtAll",{configurable:true,get(){return raw}});/* ★v0.22.225 artReport 用：しぼる前の一覧 */
  Object.defineProperty(A3,"cardArt",{configurable:true,enumerable:true,
    get(){const H=window.ART_HAVE;if(!H||!H.size||typeof CARD_ART!=="function")return raw;return raw.filter(id=>H.has(CARD_ART(id)))},
    set(v){raw=Array.isArray(v)?v:[]}})}catch(e){console.warn("ally3_fix1",e)}})();
/* 話の絵（ALLY3.storyArt・ally3_ui.js の中の配列と同じもの）も同じ：ART_HAVE ができたら、ない絵を配列から外す（③の読んでみる段は 100ms ごとに ART_HAVE を待つので、それより先に）。 */
(function(){try{const A3=globalThis.ALLY3;if(!A3||typeof addEventListener!=="function")return;
  const go=()=>{const H=window.ART_HAVE;if(!H||!H.size)return false;
    const st=A3.storyArt;if(Array.isArray(st)){if(!A3.storyArtAll)A3.storyArtAll=st.slice();const keep=st.filter(n=>H.has(`assets/c2/story/c2/revremit_story_${n}.png`));st.length=0;keep.forEach(x=>st.push(x))}return true};
  let n=0;const t=setInterval(()=>{if(go()||++n>600)clearInterval(t)},20)}catch(e){console.warn("ally3_fix1 story",e)}})();
/* ★v0.22.218 design 26-21：夜の敵の体力（NIGHT_HP）を持つのは①の data/nights.js だけ。③の ld（v0.8 の段）が N5〜N8 を上書きしているので、ld のあと（ここ）で①の表にもどす。③が上書きを外したら、ここは何もしない */
try{if(typeof NIGHT_HP!=="undefined"&&typeof NIGHT_HP0!=="undefined")Object.keys(NIGHT_HP0).forEach(k=>{NIGHT_HP[k]=NIGHT_HP0[k]})}catch(e){console.warn("ally3_fix1 NIGHT_HP",e)}
/* ★v0.22.225 ③ v3.5 の ALLY3.artReport()：上の2つで一覧をしぼっているので、③の形のままだと「読めていない絵」がいつも 0 に見える。
   しぼる前の一覧（cardArtAll・storyArtAll）で数えなおす。カードは①の cardArtTag（奥義は og のキー・合成の FUSED_ART も見る）で絵が出るかを見る。 */
try{const A3=globalThis.ALLY3;if(A3&&typeof A3.artReport==="function"){const _ar=A3.artReport;A3.artReport=function(){let r;try{r=_ar.apply(this,arguments)}catch(e){r={}}
  const H=window.ART_HAVE||new Set(),C=typeof CARD_ART==="function"?CARD_ART:(id=>`assets/c2/cards/c2/revremit_card_art_c2_${id}_50x38.png`);
  const ca=A3.cardArtAll||A3.cardArt||[],sa=A3.storyArtAll||A3.storyArt||[];
  const cards=ca.filter(id=>!(typeof cardArtTag==="function"&&cardArtTag(id))).map(C),story=sa.map(n=>`assets/c2/story/c2/revremit_story_${n}.png`).filter(p=>!H.has(p));
  return Object.assign({},r,{cards,story,n:{cards:ca.length,story:sa.length}})}}}catch(e){console.warn("ally3_fix1 artReport",e)}
/* ★v0.22.257 text 71章（③ v3.16＝ld 82 の文）：SORA の AT「最高ギアのまま始まる番は、白の音符 +{n}」。
   決まりの文は「シフトアップで、白の音符 +n（パーフェクトは +p）」のすぐあとに「・」でつなぐ（AT のときだけ）。戦闘の記録は③の「6速の番：…」を text の文にかえる */
try{if(typeof TEXT!=="undefined"){TEXT.ui=TEXT.ui||{};Object.assign(TEXT.ui,Object.assign({rule_sora_at_top:"AT：最高ギアのまま始まる番は、白の音符 +{n}",log_sora_at_top:"最高ギアの番：白の音符 +{n}",rule_sora_at_top_lp:"ギアが上がりきったまま番が始まると、白の音符が +{n} 並ぶ（戦闘の最初の番はのぞく）。"},TEXT.ui.rule_sora_at_top?{}:{}))}
  const nW=()=>{const A3=globalThis.ALLY3;return A3&&A3.T4&&A3.T4.soraAtWhite||0};
  if(typeof ruleTxtOf==="function"){const _rt=ruleTxtOf;ruleTxtOf=function(ch){let t=_rt.apply(this,arguments);try{const n=nW();if(ch==="SORA"&&n&&(PRF().lastMode||"MT")==="AT"&&t){const a=((TEXT.ui||{}).rule_sora_at_top||"").replace("{n}",n);if(a&&!t.includes(a)){const m=t.match(/シフトアップで、白の音符 \+\d+（パーフェクトは \+\d+）/);t=m?t.replace(m[0],m[0]+"・"+a):t+"・"+a}}}catch(e){}return t}}
  if(typeof addLog==="function"){const _al=addLog;addLog=function(s){try{if(typeof s==="string"&&/^6速の番：白の音符 \+\d+$/.test(s)){const n=s.match(/\d+$/)[0],f=(TEXT.ui||{}).log_sora_at_top;if(f)s=f.replace("{n}",n)}}catch(e){}return _al.apply(this,[s].concat([].slice.call(arguments,1)))}}
}catch(e){console.warn("ally3_fix1 sora at top",e)}
/* ★v0.22.259 design 26-42・text 72章：③の夜で変わる数を、ランの外では NIGHT 1 の数に（ランの中・測りの道具は今のまま）。
   バグらせちゃえ（③ v3.13 の A3.kuroBug）＝説明の下に「NIGHT 8 から：×6」（強化 ×7）。KURO の転倒の文を「体力 −8（NIGHT 3 から −16）」の形に */
try{const A3=globalThis.ALLY3,c=typeof CARDS!=="undefined"&&CARDS.ku_bagurase;
  if(A3&&c&&A3._kuroBugBase&&A3.T4&&A3.T4.kuroBug){const on=()=>typeof G!=="undefined"&&G&&(G.night||0)>=A3.T4.kuroBug[2]&&!(typeof outOfRun==="function"&&outOfRun());
    Object.defineProperty(c,"v",{configurable:true,enumerable:true,get(){return A3._kuroBugBase[0]+(on()?A3.T4.kuroBug[0]:0)},set(v){A3._kuroBugBase[0]=v}});
    Object.defineProperty(c,"vu",{configurable:true,enumerable:true,get(){return A3._kuroBugBase[1]+(on()?A3.T4.kuroBug[1]:0)},set(v){A3._kuroBugBase[1]=v}});
    const K=A3.T4.kuroBug;c.nightFrom={n:K[2],x:"×"+(A3._kuroBugBase[0]+K[0]),xu:"×"+(A3._kuroBugBase[1]+K[1])}}
  if(typeof ruleTxtOf==="function"){const _rt2=ruleTxtOf;ruleTxtOf=function(ch){let t=_rt2.apply(this,arguments);try{if(ch==="KURO"&&t&&typeof nightFromTxt==="function"){const R=(CHARS.KURO.rule||{}).heart||{};if(R.fallHp3&&R.fallHp!==R.fallHp3)t=t.replace(`体力 −${R.fallHp}、NIGHT 3 から −${R.fallHp3}`,`体力 −${R.fallHp}${nightFromTxt(3,"−"+R.fallHp3)}`)}}catch(e){}return t}}
}catch(e){console.warn("ally3_fix1 night_from",e)}
/* ★v0.22.262→269 ③ v3.18・v3.19（ld 84・85）・design 26-42：LUNA の夜ごとの月の倍率（A3.T4.lunaMoonMap＝{夜:足し}）は、ランの外では足さない（今の数＝N1 の数）。ランの中・測りの道具は③のまま */
try{const A3=globalThis.ALLY3,MP=A3&&A3.T4&&A3.T4.lunaMoonMap;
  if(MP){A3._lunaMoonRaw=Object.assign({},MP);}
  if(MP)Object.keys(MP).forEach(k=>{const v=MP[k];Object.defineProperty(MP,k,{configurable:true,enumerable:true,get(){return typeof outOfRun==="function"&&outOfRun()?0:v},set(x){}})})
}catch(e){console.warn("ally3_fix1 luna moon",e)}
/* ★v0.22.263→269→273 text 73〜75章：LUNA の決まりの文の月の所。ランの中はその夜の数（③の getter）。ランの外は今の数のあとに、夜の範囲ごとの数をかっこで（「満月 ×1.4（NIGHT 2〜4 だけ ×1.7・NIGHT 5 だけ ×1.55）」・新月・半月・満月それぞれ） */
try{const A3=globalThis.ALLY3,MP=A3&&A3.T4&&A3.T4.lunaMoonMap;
  if(MP&&typeof ruleTxtOf==="function"){
    const spans=()=>{const raw=A3._lunaMoonRaw||{},out=[];let cur=null;Object.keys(raw).map(Number).sort((x,y)=>x-y).forEach(n=>{const v=raw[n];if(cur&&cur.v===v&&cur.b===n-1)cur.b=n;else{cur={a:n,b:n,v};out.push(cur)}});return out.filter(q=>q.v)};
    const _rt3=ruleTxtOf;ruleTxtOf=function(ch){let t=_rt3.apply(this,arguments);try{
      if(ch==="LUNA"&&t&&typeof outOfRun==="function"&&outOfRun()&&typeof nightSpanTxt==="function"){const S=spans();if(S.length){
        /* ★v0.22.273 text 75章：3つとも同じだけ変わるので、満月の数のあとにかっこ1つ「（NIGHT 2〜4 だけ どれも +0.3・NIGHT 5 だけ どれも +0.15）」 */
        const U=TEXT.ui||{},all=d=>(U.night_all_add||"どれも {d}").replace("{d}",d),inner=S.map(q=>nightSpanTxt(q.a,q.b,all("+"+q.v)).replace(/^（|）$/g,"")).join("・");
        t=t.replace(/(満月 ×[\d.]+)(?!（)/,"$1（"+inner+"）")}}}catch(e){}return t}}
}catch(e){console.warn("ally3_fix1 luna moon txt",e)}
/* ★v0.22.280 RIN の弓の夜の表を、同じ足す数ごとにまとめる（50＝そのまま は外す）：[{v,r:"2〜4・6",ns}]・最初の夜の順 */
function rinBowGroups(){const A3=globalThis.ALLY3,raw=A3&&A3._rinBowRaw||{},g={};Object.keys(raw).map(Number).sort((a,b)=>a-b).forEach(n=>{const v=raw[n];if(v===50)return;(g[v]=g[v]||[]).push(n)});
  const span=ns=>{const o=[];ns.forEach(n=>{const l=o[o.length-1];if(l&&l[1]===n-1)l[1]=n;else o.push([n,n])});return o.map(q=>q[0]===q[1]?""+q[0]:q[0]+"〜"+q[1]).join("・")};
  return Object.keys(g).map(v=>({v:+v,ns:g[v],r:span(g[v])})).sort((a,b)=>a.ns[0]-b.ns[0])}
/* ★v0.22.277 ③ v3.22（ld 87・LD 11-181）：RIN の弓の倍率の夜ごとの表（A3.T4.rinBowN＝{夜:足し}）。
   ①：ランの外では足さない（outOfRun を見る・前のランの G が残っていても今の数）。決まりの文のランの外は、③の文の終わりの注のかわりに text 74・75章の形で
   「近 +25%（NIGHT 2〜4 だけ どれも −13・NIGHT 5〜6 だけ どれも −25）」（278 から % なし＝text 76章）（4つとも同じだけ変わるので、かっこ1つ・数のすぐあと） */
try{const A3=globalThis.ALLY3,MP=A3&&A3.T4&&A3.T4.rinBowN;
  if(MP){A3._rinBowRaw=Object.assign({},MP);Object.keys(MP).forEach(k=>{const v=MP[k];Object.defineProperty(MP,k,{configurable:true,enumerable:true,get(){return typeof outOfRun==="function"&&outOfRun()?undefined:v},set(x){}})});
    if(typeof ruleTxtOf==="function"){const _rt4=ruleTxtOf;ruleTxtOf=function(ch){let t=_rt4.apply(this,arguments);try{
      if(ch==="RIN"&&t&&outOfRun()&&typeof nightSpanTxt==="function"){t=t.replace(/（NIGHT [^（）]*遠 [^（）]*）/g,"");
        const U=TEXT.ui||{};
        const d=v=>{const x=v-50;return x<0?"−"+(-x):"+"+x}/* ★v0.22.278 text 76章：%の上乗せの足し引きは % を付けない */,all=s=>(U.night_all_add||"どれも {d}").replace("{d}",s);
        /* ★v0.22.280 ③ v3.23：同じ数の夜はまとめる「NIGHT 2〜4・6 だけ どれも −13」（76章の「・」でつなぐ） */
        const inner=rinBowGroups().map(q=>(U.night_only||"（NIGHT {n} だけ {x}）").replace("{n}",q.r).replace("{x}",all(d(q.v))).replace(/^（|）$/g,"")).join("・");
        if(inner)t=t.replace(/(近 [+−×][\d.]+%?)(?![（\d])/,"$1（"+inner+"）")}}catch(e){}return t}}}
}catch(e){console.warn("ally3_fix1 rin bow",e)}
/* ★v0.22.278 QA の気になる（126章）：①ランの中の N5〜N6 で「近 +0%」→「近 ±0%」。②ランの外のツリーの弓の枝の長押し（tip）に、夜の数の一文（text 76章の rin_bow_night_lp の形・夜の表から作る）を足す。枝の上（top）は短い札なので注は付けない */
try{const A3=globalThis.ALLY3,raw=A3&&A3._rinBowRaw;
  if(raw&&typeof ruleTxtOf==="function"){const _rt5=ruleTxtOf;ruleTxtOf=function(ch){let t=_rt5.apply(this,arguments);try{if(ch==="RIN"&&t)t=t.replace(/近 \+0%/,"近 ±0%")}catch(e){}return t}}
  const B=raw&&typeof TREE!=="undefined"&&(TREE.RIN||[]).find(b=>b.id==="r_nui");
  if(B){const dsc=Object.getOwnPropertyDescriptor(B,"tip"),g=dsc&&dsc.get?()=>dsc.get.call(B):(()=>{const v=B.tip;return()=>v})();
    const lp=()=>{const U=TEXT.ui||{},S=rinBowGroups(),far=((CHARS.RIN.rule||{}).bowPct||[25,50,75,100])[3];/* ★v0.22.280 同じ数の夜はまとめる */
      return S.map((q,i)=>(U[i?"rin_bow_night_lp2":"rin_bow_night_lp1"]||(i?"NIGHT {r} は {d} ずつ（遠 +{x}%）":"NIGHT {r} は、どの間合いも {d} ずつ小さい（遠 +{x}%）")).replace("{r}",q.r).replace("{d}",50-q.v).replace("{x}",far+q.v-50)).join("。")+(S.length?"。":"")};
    Object.defineProperty(B,"tip",{configurable:true,enumerable:true,get(){const t=g();try{if(t&&typeof outOfRun==="function"&&outOfRun()){const a=lp();if(a&&!t.includes(a))return t+a}}catch(e){}return t},set(v){if(dsc&&dsc.set)dsc.set.call(B,v)}})}
}catch(e){console.warn("ally3_fix1 rin bow 278",e)}
/* ★v0.22.285 の KURO の carName の置きかえ（モールトン）は、v0.22.287 で外した：③ v3.27 の ally_kuro.js が「ミニベロ」（text 78章） */
/* ★v0.22.288 サウンド（QA の気づき）・design 26-54：MIO のオープニング（mio_op）2行目のこゆき「……ロガー、つないだ。」は通信の行。印 comm を付けて、①の画面が comm_open／comm_blip／comm_close を鳴らす（audio.js v0.52 の cue と③ v3.28 の場面の音の表からは同じ comm_open を外した＝3つで1組） */
try{const L=TEXT.scenes&&TEXT.scenes.mio_op&&TEXT.scenes.mio_op.lines,l=L&&L[1];if(l&&l[0]==="YUKI"&&/ロガー、つないだ/.test(l[1]||""))l.comm=1}catch(e){}

/* ★v0.22.294 text-add 80章（③ v3.33 のあと）：逆漕ぎの文＝グリッチ +1 は打ったとき1回（③の fx ["kGl",1]）なので心拍のとなりへ。月下の成りのフレーバー＝2段に合わせて「ふたつ上へ」 */
try{const A3x=globalThis.ALLY3;if(A3x&&A3x.cardSet&&typeof CARDS!=="undefined"&&CARDS.ku_dig1)A3x.cardSet("ku_dig1",{d:"心拍 −50・グリッチ +1。この番のアタックは、心拍の帯 ×1.0。"});
  const c=typeof CARDS!=="undefined"&&CARDS.r_nt2;if(c&&c.flav)c.flav=c.flav.replace("駒は、ひとつ上へ","駒は、ふたつ上へ");
  if(typeof TEXT!=="undefined"&&TEXT.flav&&TEXT.flav.r_nt2)TEXT.flav.r_nt2=TEXT.flav.r_nt2.replace("駒は、ひとつ上へ","駒は、ふたつ上へ")}catch(e){console.warn("ally3_fix1 v294",e)}

/* ★v0.22.297 text-add 81章：盤の外・終夜楽章のフレーバーを新しい形に（③ v3.34 の効き目に合わせて）。区切りは今のフレーバーの形（<br> があればそれ） */
try{const F={r_dig1:["駒は、盤に残したまま。","手は、外から打つものよ。"],s_nt2:["夜どおし鳴らした音は、","朝まで、鳴りやまない。"]};
  for(const id in F){const c=typeof CARDS!=="undefined"&&CARDS[id];const T=typeof TEXT!=="undefined"&&TEXT.flav;
    const sep=s=>/<br>/.test(s||"")?"<br>":/\n/.test(s||"")?"\n":"";
    if(c&&(c.flav||!(T&&T[id])))c.flav=F[id].join(sep(c.flav));
    if(T&&T[id])T[id]=F[id].join(sep(T[id]))}}catch(e){console.warn("ally3_fix1 v297",e)}

/* ★v0.22.299 BUG-84：図鑑のフレーバーが2回出る。①の図鑑（codex.js）がフレーバーを出すようになったあとも、③の ally3_ui.js の上書きが CARDS.flav をもう1つ足していた。
   ③の上書きのあとで包み、2つ目からの cdxflav を外す（①の図鑑の1つ目＝<br> を改行にした形を残す）。③の側で足すのをやめても、このままで1つ。 */
if(typeof addEventListener==="function")addEventListener("DOMContentLoaded",()=>{if(typeof cdxDetailHTML!=="function")return;const cd1=cdxDetailHTML;
  cdxDetailHTML=function(){let h=cd1.apply(this,arguments);try{const tag='<div class="cdxflav">';let i=h.indexOf(tag);if(i<0)return h;i=h.indexOf("</div>",i)+6;
    let j;while((j=h.indexOf(tag,i))>=0){const k=h.indexOf("</div>",j);if(k<0)break;h=h.slice(0,j)+h.slice(k+6)}}catch(e){}return h}});
