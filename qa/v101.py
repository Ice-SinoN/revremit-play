# ★v1.0.1 BUG-96 ガレージの型（10人で5列×2段・ROAD LOG と図鑑が画面の中・重ならない）・BUG-97「正式版の予告」なし・図鑑のキャラの札が全部見える。python qa/v101.py <html>
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[],"cases":0};errs=[]
J="""(sel)=>{const st=document.querySelector('#stage').getBoundingClientRect();const bs=[...document.querySelectorAll(sel)].filter(b=>b.offsetParent);
  const r=bs.map(b=>{const q=b.getBoundingClientRect();return{t:b.textContent.trim().slice(0,10),l:q.left,t0:q.top,r:q.right,b:q.bottom}});
  const out=r.filter(q=>q.l<st.left-1||q.t0<st.top-1||q.r>st.right+1||q.b>st.bottom+1).map(q=>q.t);const hit=[];
  for(let i=0;i<r.length;i++)for(let j=i+1;j<r.length;j++){const a=r[i],c=r[j];if(a.l<c.r-1&&c.l<a.r-1&&a.t0<c.b-1&&c.t0<a.b-1)hit.push([a.t,c.t])}
  return{n:r.length,out,hit,txt:r.map(q=>q.t)}}"""
with sync_playwright() as p:
  b=p.chromium.launch()
  for vw,vh in [(1280,720),(844,390),(667,375),(1920,1080)]:
    pg=b.new_page(viewport={"width":vw,"height":vh});pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
    pg.evaluate("document.fonts.ready.then(()=>1)");pg.wait_for_timeout(300)  # ドットの字が読みこまれてから（読みこむ前の字は大きい）
    for fz in ["s","m","l"]:
      for full in [True,False]:
        v=pg.evaluate("([f,full])=>{OPTS.fsz=f;try{fsAll()}catch(e){};PRF().unlock.chars=full?CHAR_ORDER.slice():[];G=null;B=null;showHub();try{fsAll()}catch(e){};return [document.querySelectorAll('#ui .hubt').length,(document.querySelector('#ui').textContent.includes('正式版の予告'))]}",[fz,full])
        pg.wait_for_timeout(80);h=pg.evaluate(J,"#ui .hubb, #ui .back, #ui button.back");R["cases"]+=1
        clip=pg.evaluate("()=>[...document.querySelectorAll('#ui .hubb .small, #ui .hubb b')].filter(e=>e.scrollHeight>e.clientHeight+1&&getComputedStyle(e).overflow==='hidden').map(e=>[e.textContent.slice(0,12),e.scrollHeight,e.clientHeight,getComputedStyle(e).lineHeight,getComputedStyle(e).fontSize,e.closest('.hubb').clientHeight])")
        k=[vw,fz,full]
        if v[1]:R["ng"].append(k+["予告 still"])
        if full and v[0]!=10:R["ng"].append(k+["types",v[0]])
        if h["out"] or h["hit"]:R["ng"].append(k+[h["out"],h["hit"][:3]])
        if not any("図鑑" in t for t in h["txt"]) or not any("ROAD" in t for t in h["txt"]):R["ng"].append(k+["missing",h["txt"]])
        if clip:R["ng"].append(k+["clip",clip[:3]])
      # 図鑑
      for tab in ["card","part"]:
        c=pg.evaluate("""([f,tab])=>{OPTS.fsz=f;PRF().unlock.chars=CHAR_ORDER.slice();G=null;showCodex(tab,'title');try{fsAll()}catch(e){};const v=document.querySelector('#rr2v');const vr=v.getBoundingClientRect();
          const bs=[...v.querySelectorAll('.cdxbar button')];const bad=bs.filter(b=>{const q=b.getBoundingClientRect();return q.right>vr.right+1||q.left<vr.left-1||q.width<4}).map(b=>b.textContent);
          const bar=v.querySelector('.cdxbar').getBoundingClientRect(),ls=v.querySelector('.cdxlist').getBoundingClientRect();
          const lastB=Math.max(...bs.map(b=>b.getBoundingClientRect().bottom),...[...v.querySelectorAll('.cdxbar .cdxr')].map(e=>e.getBoundingClientRect().bottom));
          const names=bs.map(b=>b.textContent);return{bad,over:lastB>ls.top+0.5,lsIn:ls.bottom<=vr.bottom+1,kuro:names.some(t=>/クロ|くろ/.test(t)),mio:names.some(t=>/みお/.test(t)),n:bs.length}}""",[fz,tab])
        pg.evaluate("()=>{try{codexBack()}catch(e){}}");R["cases"]+=1
        if c["bad"] or c["over"] or not c["lsIn"] or not c["kuro"] or not c["mio"]:R["ng"].append([vw,fz,"codex",tab,c])
    pg.evaluate("()=>{OPTS.fsz='m';optsSave()}");pg.close()
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
