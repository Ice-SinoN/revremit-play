/* ★v0.22.217（QA の「気になる」・③の合成カードの絵が 404）：③の ally3_ui.js は、③の6人のカードの絵（ALLY3.cardArt）を
   1枚ずつ new Image() で読んでみて、読めたら ART_HAVE に足す。グラの絵がまだない合成カードなどは、そのたびに 404 が出ていた。
   ①の版（アーティファクト・1ファイル・play）は、置いた絵がぜんぶ manifest（ART_HAVE）に入っているので、読んでみる必要がない。
   → ART_HAVE ができたあとは、ALLY3.cardArt を「ART_HAVE にある絵」だけにする（＝読んでみる絵はなくなり、404 が出ない）。
   manifest のない作業場（③の手元など）では、ART_HAVE がないあいだは今までどおり。③のファイルはさわらない。 */
(function(){try{const A3=globalThis.ALLY3;if(!A3)return;let raw=Array.isArray(A3.cardArt)?A3.cardArt:[];
  Object.defineProperty(A3,"cardArt",{configurable:true,enumerable:true,
    get(){const H=window.ART_HAVE;if(!H||!H.size||typeof CARD_ART!=="function")return raw;return raw.filter(id=>H.has(CARD_ART(id)))},
    set(v){raw=Array.isArray(v)?v:[]}})}catch(e){console.warn("ally3_fix1",e)}})();
/* 話の絵（ALLY3.storyArt・ally3_ui.js の中の配列と同じもの）も同じ：ART_HAVE ができたら、ない絵を配列から外す（③の読んでみる段は 100ms ごとに ART_HAVE を待つので、それより先に）。 */
(function(){try{const A3=globalThis.ALLY3;if(!A3||typeof addEventListener!=="function")return;
  const go=()=>{const H=window.ART_HAVE;if(!H||!H.size)return false;
    const st=A3.storyArt;if(Array.isArray(st)){const keep=st.filter(n=>H.has(`assets/c2/story/c2/revremit_story_${n}.png`));st.length=0;keep.forEach(x=>st.push(x))}return true};
  let n=0;const t=setInterval(()=>{if(go()||++n>600)clearInterval(t)},20)}catch(e){console.warn("ally3_fix1 story",e)}})();
/* ★v0.22.218 design 26-21：夜の敵の体力（NIGHT_HP）を持つのは①の data/nights.js だけ。③の ld（v0.8 の段）が N5〜N8 を上書きしているので、ld のあと（ここ）で①の表にもどす。③が上書きを外したら、ここは何もしない */
try{if(typeof NIGHT_HP!=="undefined"&&typeof NIGHT_HP0!=="undefined")Object.keys(NIGHT_HP0).forEach(k=>{NIGHT_HP[k]=NIGHT_HP0[k]})}catch(e){console.warn("ally3_fix1 NIGHT_HP",e)}
