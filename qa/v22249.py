# ★v0.22.249 text 68章：エコの説明・札をキャラと夜で読みわける（HINA は N5 から・MOMO の札は今の倍率）。python qa/v22249.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{const o={};const g=(ch,n)=>{newRunState("AT",ch,[],null,{night:n});startBattleState('van');B.drive="eco";return [driveTxt("drive_eco_d"),modeBanner()[1]]};
    o.h4=g("HINA",4);o.h5=g("HINA",5);o.m4=g("MOMO",4);o.m9=g("MOMO",9);o.y5=g("YUKI",5);return o}""")
  R["v"]=v
  if "手数" not in v["h4"][0] or "ガソリン +1" not in v["h4"][1]:R["ng"].append(["h4",v["h4"]])
  if v["h5"]!=["火力を少しおさえて、早めにシフトアップする。","エコ：火力 ×0.95・早めにシフト"]:R["ng"].append(["h5",v["h5"]])
  if v["m4"][1]!="エコ：火力 ×0.85・早めにシフト" or v["m9"][1]!="エコ：火力 ×0.95・早めにシフト" or "早めに" not in v["m9"][0]:R["ng"].append(["momo",v["m4"],v["m9"]])
  if "手数" not in v["y5"][0] or v["y5"][1]!="エコ：火力 ×0.95・ガソリン +1":R["ng"].append(["y5",v["y5"]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
