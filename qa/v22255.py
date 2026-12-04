# ★v0.22.255 design 26-37・26-40：HINA は N5〜N7 だけエリアのボス ×0.75 をかけない（×1.0）。ほかの夜・NANA はそのまま。python qa/v22255.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000);pg.evaluate("()=>{window.charNightHp=()=>1}")  # ★v0.22.293 子ごとの倍率（design 26-59）は v22293 が見る。ここではボスの倍率だけ
  v=pg.evaluate("""()=>{const hp=(ch,n,k)=>{newRunState("MT",ch,[],null,{night:n});startBattleState(k);return B.e.maxhp};
    const r=(ch,n)=>Math.round(hp(ch,n,'boss1')/hp("YUKI",n,'boss1')*100)/100;
    return {hina:[2,4,5,6,7,8,11].map(n=>r("HINA",n)),nana:[2,4,5,6,7,8,9].map(n=>r("NANA",n)),elite:[5,8].map(n=>Math.round(hp("HINA",n,'wraith')/hp("YUKI",n,'wraith')*100)/100)}}""")
  R["v"]=v
  if v["hina"]!=[0.95,0.95,1,1,1,0.75,0.75]:R["ng"].append(["hina",v["hina"]])  # v0.22.273：N2〜N4 は ×0.95
  if v["nana"]!=[1,1,1,1,1,1,0.75]:R["ng"].append(["nana",v["nana"]])  # v0.22.272：NANA は N2〜N8 で ×1.0
  if v["elite"]!=[1,1]:R["ng"].append(["elite",v["elite"]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
