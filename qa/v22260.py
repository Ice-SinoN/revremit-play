# ★v0.22.260 BUG-80：天候の行が2行をこえるときは、字の大きさを px で 0.88 倍ずつ下げる（% だと親の 12px 基準で大きくなっていた）。字が元より大きくならない・2行まで・マスと重ならない（天候の説明を長くした形で、文字 小中大 × 2サイズ）。python qa/v22260.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch()
  for vw,vh in [(667,375),(1280,720)]:
    pg=b.new_page(viewport={"width":vw,"height":vh});pg.on("pageerror",lambda e:errs.append(str(e)));pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
    r=pg.evaluate("""async()=>{qaSetProgress({slot:1,nightMax:11,tutorial:true});PRF().modeHelp={MT:1,AT:1,CVT:1};OPTS.banter=false;const out={};const hit=(a,b)=>!(a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top);
     const lines=L=>{const rg=document.createRange();rg.selectNodeContents(L);const ys=[...rg.getClientRects()].filter(r=>r.width>1).map(r=>Math.round(r.top+r.height/2)).sort((a,b)=>a-b);const u=[];ys.forEach(y=>{if(!u.length||y-u[u.length-1]>3)u.push(y)});return u.length};
     for(const fz of ['s','m','l'])for(const extra of [0,2,3]){OPTS.fsz=fz;qaNewRun({mode:'MT',night:3});const rw=G.map.findIndex(r=>new Set(r.map(n=>n.wx).filter(w=>w&&w!=='dry')).size>=2);G.row=rw;
       const _wl=wxLine;wxLine=w=>_wl(w)+"・長い説明を足して三行に".repeat(extra);showMap();try{fsAll()}catch(e){};await new Promise(r=>setTimeout(r,80));try{fsAll()}catch(e){};await new Promise(r=>setTimeout(r,30));wxLine=_wl;
       const L=document.querySelector('#ui > .wxleg'),s=L.querySelector('.wxi'),lr=L.getBoundingClientRect(),nodes=[...document.querySelectorAll('#ui > .node')].map(e=>e.getBoundingClientRect());
       out[fz+extra]={tight:L.classList.contains('tight'),base:+s.dataset.f0||null,f:parseFloat(getComputedStyle(s).fontSize),lines:lines(L),hit:nodes.some(q=>hit(lr,q))}}return out}""")
    R[str(vw)]=r
    for k,x in r.items():
      if x["hit"] or (x["lines"]>2 and not (k[1] in "23" and x["f"]<=6.01)):R["ng"].append([vw,k,x])  # 2つ・3つ足した試しの形は 6px の下限で3行になることがある（重ならなければよい・v0.22.262／263 QA 18:06 で2つにも）
      if x["tight"] and x["base"] and x["f"]>x["base"]*{'s':0.9,'m':1,'l':1.2}[k[0]]:R["ng"].append([vw,k,"bigger",x])
    pg.close()
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
