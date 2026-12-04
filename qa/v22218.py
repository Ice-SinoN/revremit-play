# ★v0.22.218 design 26-21：NIGHT_HP N5〜N11 ＝ 1.9〜2.5（③の ld の上書きは ally3_fix1.js でもどす）。python qa/v22218.py <html>
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("()=>[[1,2,3,4,5,6,7,8,9,10,11].map(n=>NIGHT_HP[n]),[5,9,11].map(n=>nightRules(n).hpMul)]")
  R["v"]=v
  if v[0]!=[0.8,1.2,1.25,1.3,1.45,1.35,1.45,1.65,1.75,1.85,1.85] or v[1]!=[1.45,1.75,1.85]:R["ng"].append(["hp",v])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
