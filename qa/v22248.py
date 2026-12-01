# ★v0.22.248 design 26-33：HINA の AT は NIGHT 5 からエコのガソリン +1 なし（倍率 ×0.95・スポーツはそのまま）。python qa/v22248.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{const o={};const g=(ch,n,k)=>{newRunState("AT",ch,[],null,{night:n});startBattleState('van');B.drive=k||"eco";return [driveGas(B.drive),maxGas(),driveMult(B.drive),modeBanner()[1]]};
    o.h4=g("HINA",4);o.h5=g("HINA",5);o.h9=g("HINA",9);o.hs=g("HINA",9,"sport");o.y5=g("YUKI",5);o.m5=g("MOMO",5);return o}""")
  R["v"]=v
  if v["h4"][0]!=1 or v["h5"][0]!=0 or v["h9"][0]!=0:R["ng"].append(["gas",v["h4"],v["h5"],v["h9"]])
  if v["h5"][1]!=v["h4"][1]-1:R["ng"].append(["max",v["h4"],v["h5"]])
  if v["h5"][2]!=0.95 or v["hs"][2]!=0.9:R["ng"].append(["mult",v["h5"],v["hs"]])
  if "ガソリン" in v["h5"][3]:R["ng"].append(["banner",v["h5"][3]])
  if v["y5"][0]!=1 or v["m5"][0]!=0:R["ng"].append(["others",v["y5"],v["m5"]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
