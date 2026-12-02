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
