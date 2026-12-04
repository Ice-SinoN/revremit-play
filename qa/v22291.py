# ★v0.22.291 design 26-56：NIGHT_HP の新しい表（N1〜N11）。③の ld の上書きなし（ally3_fix1.js で①の表）・夜の窓の文（NIGHTS add）の数も同じ・実際の敵の体力にかかる。python qa/v22291.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
NEW=[0.8,1.2,1.25,1.3,1.45,1.35,1.45,1.65,1.75,1.85,1.85]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{const o={};o.tab=[1,2,3,4,5,6,7,8,9,10,11].map(n=>NIGHT_HP[n]);o.tab0=[1,2,3,4,5,6,7,8,9,10,11].map(n=>NIGHT_HP0[n]);o.rule=[1,2,3,4,5,6,7,8,9,10,11].map(n=>nightRules(n).hpMul);
    o.add=NIGHTS.slice(1).map(x=>(x.add.match(/敵の体力 ×([0-9.]+)/)||[])[1]);
    o.real=[2,5,8].map(n=>{newRunState("MT","YUKI",[],null,{night:n});startBattleState('van');return B.e.maxhp});o.base=(()=>{newRunState("MT","YUKI",[],null,{night:1});startBattleState('van');return B.e.maxhp})();return o}""")
  R["v"]=v
  for k in("tab","tab0","rule"):
    if v[k]!=NEW:R["ng"].append([k,v[k]])
  if v["add"]!=[str(x) for x in NEW[1:]]:R["ng"].append(["add",v["add"]])
  # 同じ敵で夜ごとの体力の比が表の比
  for n,h in zip([2,5,8],v["real"]):
    want=v["base"]/0.8*NEW[n-1]
    if abs(h-want)>max(2,want*0.03) and n<6:R["ng"].append(["real",n,h,round(want)])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
