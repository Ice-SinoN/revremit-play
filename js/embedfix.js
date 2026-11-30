/* ★v0.22.220 1ファイルの版（window.ART_EMBED）だけ：DOM に入った <img src="assets/…"> を、埋めこんだ絵（data: の URL）に差しかえる。
   分けた版の束（bundle.js）と同じ役。①の画面は artURL()／artSrc() で先に差しかえているが、③の部品の絵（SORA の五線など・ally3_ui.js の IMG()）は道のまま DOM に入るので、1ファイルの版では読めなかった。
   ③ v3.4 の partsOK の確かめ（見えない <img> を DOM に置く）も、これで1ファイルの版で読める。分けた版・play では何もしない。 */
(function(){try{const E=window.ART_EMBED;if(!E||typeof MutationObserver==="undefined")return;
  const fix=el=>{if(!el||el.tagName!=="IMG")return;const s=el.getAttribute("src");if(s&&!s.startsWith("data:")&&E[s])el.setAttribute("src",E[s])};
  const walk=n=>{if(n.nodeType!==1)return;if(n.tagName==="IMG")fix(n);else if(n.getElementsByTagName){const a=n.getElementsByTagName("img");for(let i=0;i<a.length;i++)fix(a[i])}};
  new MutationObserver(ms=>{for(const m of ms){if(m.type==="attributes")fix(m.target);else m.addedNodes.forEach(walk)}}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:["src"]});
}catch(e){console.warn("embedfix",e)}})();
