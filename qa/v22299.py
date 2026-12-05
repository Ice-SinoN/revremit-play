# ★v0.22.299 BUG-84：図鑑のカードのフレーバーが1回だけ出る（③の夜のカード・ディグ・合成ほか、CARDS.flav を持つカードぜんぶ＋①のカードも）。python qa/v22299.py <html>
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{const ids=Object.keys(CARDS).filter(id=>CARDS[id].r!=="OG"&&!CARDS[id].hidden&&cdxFlav(id));const bad=[],cnt={n:0,a3:0};
    for(const id of ids){const L=[{id,seen:true,got:true}];CDX.sel=id;let h="";try{h=cdxDetailHTML("card",L)}catch(e){bad.push([id,"err",String(e).slice(0,80)]);continue}
      const n=(h.match(/class="cdxflav"/g)||[]).length;cnt.n++;if(CARDS[id].flav)cnt.a3++;if(n!==1)bad.push([id,n])}
    return{bad:bad.slice(0,30),nbad:bad.length,cnt,ex:(()=>{CDX.sel="r_dig1";const h=cdxDetailHTML("card",[{id:"r_dig1",seen:true,got:true}]);const m=h.match(/<div class="cdxflav">.*?<\\/div>/g);return m})()}}""")
  b.close()
R["v"]=v
if v["nbad"]:R["ng"].append(["dup",v["nbad"],v["bad"][:10]])
if v["cnt"]["a3"]<25:R["ng"].append(["few",v["cnt"]])
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
