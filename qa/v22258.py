# ★v0.22.258 ③ v3.17＝ld 83：SORA の N1〜N3 だけエリアのボスの体力 ×0.6（N4 から先は今のまま＝N2 から ×0.75）。python qa/v22258.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000);pg.evaluate("()=>{window.charNightHp=()=>1}")  # ★v0.22.293 子ごとの倍率（design 26-59）は v22293 が見る。ここではボスの倍率だけ
  v=pg.evaluate("""()=>{const hp=(ch,n,k)=>{newRunState("MT",ch,[],null,{night:n});startBattleState(k);return B.e.maxhp};const r=(n,k)=>Math.round(hp("SORA",n,k)/hp("YUKI",n,k)*100)/100;
    return {step:ALLY3.LD.step,boss:[1,2,3,4,5,8].map(n=>r(n,'boss1')),elite:[1,3].map(n=>r(n,'wraith'))}}""")
  R["v"]=v
  if v["step"]<83:R["ng"].append(["step",v["step"]])
  if v["boss"]!=[0.6,0.6,0.6,0.75,0.75,0.75]:R["ng"].append(["boss",v["boss"]])
  if v["elite"]!=[1,1]:R["ng"].append(["elite",v["elite"]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
