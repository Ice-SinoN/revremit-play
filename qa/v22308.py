# ★v0.22.308 ③ v3.37 取りこみ（BUG-84）：③の図鑑のフレーバーの上書き（v0.70）がなくなり、図鑑のカードの説明はフレーバーを1つだけ出す（①の cdxDetailHTML そのもので1つ）。python qa/v22308.py <html>
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{const ids=Object.keys(CARDS).filter(id=>CARDS[id].flav&&CARDS[id].r!=="OG");const c=RR2.cx();ids.forEach(id=>c.c[id]=1);CDX.who="all";CDX.up=false;
    const L=cdxItems("card");const bad=[];let n=0;for(const id of ids){const x=L.find(y=>y.id===id);if(!x)continue;CDX.sel=id;const h=cdxDetailHTML("card",L);const k=(h.match(/class="cdxflav"/g)||[]).length;n++;if(k!==1)bad.push([id,k])}
    return{n,bad,ui:!/cdxDetailHTML=function/.test(String(window.A3_UI_SRC||""))}}""")
  b.close()
R["v"]=v
if v["n"]<40 or v["bad"]:R["ng"].append(["flav",v["n"],v["bad"][:10]])
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
