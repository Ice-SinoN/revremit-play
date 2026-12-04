# ★v0.22.250 で入れた2案のスイッチ → ★v0.22.260 design 26-43：N57 を NIGHT_HP の表に入れ（N5〜N7＝1.8・1.9・2.0）、スイッチ（N57・AT_GUARD）は外した。?n57・?atg を付けても数は変わらない・AT の守りは出ない。python qa/v22250.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
JS="""()=>{const o={};o.exp=typeof RULES.exp;o.hp=[4,5,6,7,8].map(n=>nightRules(n).hpMul);o.add=[5,6,7].map(n=>NIGHTS[n-1].add.split("・")[0]);
  const blk=(n)=>{newRunState("AT","YUKI",[],null,{night:n});startBattleState('van');B.e.hp=99999;const L0=B.log.length;turnEnd();return B.log.slice(L0).filter(x=>String(x.t||x).includes('AT の守り')).length};o.blk=[blk(5),blk(7)];return o}"""
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html+"?n57=-0.3&atg=5");pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate(JS);R["v"]=v
  if v["hp"]!=[1.3,1.45,1.35,1.45,1.65] or v["exp"]!="undefined" or any(v["blk"]):R["ng"].append(["v",v])
  if v["add"]!=["敵の体力 ×1.45","敵の体力 ×1.35","敵の体力 ×1.45"]:R["ng"].append(["add",v["add"]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
