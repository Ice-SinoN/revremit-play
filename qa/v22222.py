# ★v0.22.222 design 26-22：エリートの体力・攻撃 N6 から ×1.1（N5 以下 1）。③・②を重ねても①の数のまま。python qa/v22222.py <html>
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("()=>{const m=[1,4,5,6,8,9,11].map(n=>nightRules(n).eliteMul);newRunState('MT','YUKI',[],null,{night:9});G.row=5;startBattleState('wraith');return [m,B.e.maxhp,Math.round(110*1.38*2.3*1.1)]}")
  R["v"]=v
  if v[0]!=[1,1,1,1.1,1.1,1.1,1.1]:R["ng"].append(["mul",v[0]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
