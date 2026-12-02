# ★v0.22.256 ③ v3.15＝ld 81：SORA の6速の倍率 1.6→1.7（1.0／1.14／1.28／1.42／1.56／1.7・全部の夜）。python qa/v22256.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{const o={step:ALLY3.LD.step,mult:CHARS.SORA.car.mult};newRunState("MT","SORA",[],null,{night:8});startBattleState('van');B.gear=5;o.g=gearMult();o.yuki=CHARS.YUKI.car.mult;return o}""")
  R["v"]=v
  if v["step"]<81:R["ng"].append(["step",v["step"]])
  if v["mult"]!=[1,1.14,1.28,1.42,1.56,1.7] or v["g"]!=1.7:R["ng"].append(["mult",v["mult"],v["g"]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
