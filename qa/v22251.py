# ★v0.22.257 3行になるときは字を少し小さく＝2行まで・マスの絵とも重ならない（QA の気になる）。★v0.22.251 BUG-79：マップの天候の1行（.wxleg）を天候ごとのかたまりで折り返し、夜霧の雲より上に出す。雲の中の1行（.ygl）は下へずらす。マスの名前・設定のボタンとも重ならない（N3・N11・文字 小中大・2サイズ）。python qa/v22251.py dist/x.html
import pathlib,json,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();out={}
  for vw,vh in [(667,375),(1280,720)]:
    pg=b.new_page(viewport={"width":vw,"height":vh});pg.goto(pathlib.Path(sys.argv[1]).resolve().as_uri());pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
    r=pg.evaluate("""async()=>{qaSetProgress({slot:1,nightMax:11,tutorial:true});PRF().modeHelp={MT:1,AT:1,CVT:1};OPTS.banter=false;const bad=[];let n=0,maxl=0;
     const hit=(a,b)=>!(a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top);
     for(const fz of ['s','m','l'])for(const night of [3,11])for(let i=0;i<8;i++){OPTS.fsz=fz;qaNewRun({mode:'MT',night});for(let rw=0;rw<G.map.length;rw++){const ws=new Set(G.map[rw].map(n=>n.wx).filter(w=>w&&w!=='dry'));if(ws.size<2)continue;G.row=rw;showMap();try{fsAll()}catch(e){};await new Promise(r=>setTimeout(r,20));n++;
       const L=document.querySelector('#ui > .wxleg');if(!L)continue;const lr=L.getBoundingClientRect();const Y=document.querySelector('#ui .yogiri');const items=[...L.querySelectorAll('.wxi')].map(e=>e.getBoundingClientRect());
       maxl=Math.max(maxl,Math.round(lr.height));
       if(Y){const g=Y.querySelector('[data-ygl]').getBoundingClientRect();if(items.some(r=>hit(r,g)))bad.push(['ygl',fz,night,rw]);const tops=items.map(r=>document.elementFromPoint(r.left+3,r.top+r.height/2));if(tops.some(t=>t&&!L.contains(t)))bad.push(['hidden',fz,night,rw]);}
       const nodes=[...document.querySelectorAll('#ui > .node')].map(e=>e.getBoundingClientRect());if(items.some(r=>nodes.some(q=>hit(r,q))))bad.push(['node',fz,night,rw,Math.round(lr.bottom)]);
       const set=[...document.querySelectorAll('#ui button')].filter(e=>/設定/.test(e.textContent)).map(e=>e.getBoundingClientRect());if(items.some(r=>set.some(q=>hit(r,q))))bad.push(['btn',fz,night,rw]);
       if(bad.length>8)return{n,bad,maxl}}}return{n,bad,maxl}}""")
    out[vw]=r;pg.close()
  R={"v":out,"ng":[x for v in out.values() for x in v["bad"]]};R["ng"]+=[["lines",k,v["maxl"]] for k,v in out.items() if v["maxl"]>(40 if k==667 else 90)];print(json.dumps(R,ensure_ascii=False))
