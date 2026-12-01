# ★v0.22.226 design 26-25：AT のエコ NIGHT 5 から ×0.95（N4 まで ×0.85・スポーツ ×1.0・HINA のスポーツ ×0.9 はそのまま）。python qa/v22226.py <html>
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{const o=[];for(const [ch,n] of [["YUKI",4],["YUKI",5],["YUKI",11],["HINA",6],["MOMO",5]]){newRunState("AT",ch,[],null,{night:n});G.row=1;startBattleState("van");B.drive="eco";const e=driveMult("eco"),eb=modeBanner()[1];B.drive="sport";o.push([ch,n,e,driveMult("sport"),eb])}return o}""")
  R["v"]=v
  exp={("YUKI",4):(0.85,1),("YUKI",5):(0.95,1),("YUKI",11):(0.95,1),("HINA",6):(0.95,0.9),("MOMO",5):(0.95,1)}
  for ch,n,e,s,eb in v:
    if (e,s)!=exp[(ch,n)] or ("0.85" in eb)!=(n<5):R["ng"].append([ch,n,e,s,eb])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
