# ★v1.0.4 BUG-98：スタッフロールの画面が右下に (80,45) ずれて、道具の行の「）」が画面の外に切れた。
# 8サイズ × 文字3つで、全部のページの全部の行が画面（#stage）の中・枠（.crpage）の中に入るか、枠が画面の真ん中か。python qa/v104.py <html>
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[],"pages":0};errs=[]
J="""()=>{const st=document.querySelector('#stage').getBoundingClientRect(),root=document.querySelector('#ui .crroot').getBoundingClientRect(),pg=document.querySelector('#ui .crpage');const k0=document.querySelector('#stage').getBoundingClientRect().width/640,rr=document.querySelector('#ui .crroot').getBoundingClientRect(),pr={left:rr.left+pg.offsetLeft*k0,top:rr.top+pg.offsetTop*k0,right:rr.left+(pg.offsetLeft+pg.offsetWidth)*k0,bottom:rr.top+(pg.offsetTop+pg.offsetHeight)*k0};/* 枠は縮める前の 560×180 */
  const k=st.width/640,bad=[];const w=document.createTreeWalker(pg,NodeFilter.SHOW_TEXT);let n;
  while(n=w.nextNode()){if(!n.nodeValue.trim())continue;const r=document.createRange();r.selectNodeContents(n);for(const q of r.getClientRects()){if(q.width<1)continue;
    if(q.left<st.left-0.5||q.right>st.right+0.5||q.top<st.top-0.5||q.bottom>st.bottom+0.5||q.left<pr.left-1||q.right>pr.right+1||q.top<pr.top-1||q.bottom>pr.bottom+1)bad.push(n.nodeValue.slice(-12))}}
  const cx=(pr.left+pr.right)/2-(st.left+st.right)/2,cy=(pr.top+pr.bottom)/2-(st.top+st.bottom)/2;
  return{root:[Math.round((root.left-st.left)/k),Math.round((root.top-st.top)/k),Math.round(root.width/k),Math.round(root.height/k)],cx:Math.round(cx/k),cy:Math.round(cy/k),bad,txt:pg.textContent.slice(0,20)}}"""
with sync_playwright() as p:
  b=p.chromium.launch()
  for vw,vh in [(1280,720),(1920,1080),(1536,864),(1366,768),(2560,1440),(844,390),(667,375),(956,440)]:
    pg=b.new_page(viewport={"width":vw,"height":vh});pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000);pg.evaluate("document.fonts.ready.then(()=>1)")
    for fz in ["s","m","l"]:
      n=pg.evaluate(f"()=>{{OPTS.fsz='{fz}';try{{fsAll()}}catch(e){{}};showCredits(()=>{{}},{{replay:1}});return CREDITS.length}}")
      for i in range(n):
        pg.evaluate("(i)=>{const C=window.__CR;C.t0=performance.now()-CREDITS[i][0]*1000-50}",i);pg.wait_for_timeout(700)
        v=pg.evaluate(J);R["pages"]+=1
        if v["root"]!=[0,0,640,360] or abs(v["cx"])>1 or abs(v["cy"])>1 or v["bad"]:R["ng"].append([vw,fz,i,v])
      pg.evaluate("()=>{const C=window.__CR;if(C){C.done=null;clearInterval(C.timer);window.__CR=null}G=null;showTitle()}")
    pg.close()
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False)[:3000])
