# ★v0.22.262（269：③ v3.19 の N2〜N4 +0.3 も） ③ v3.18（ld 84・design 26-43）：LUNA の N5 だけ月の倍率 +0.15。決まりの文も N5 で読みかえ。ランの外は今の数。python qa/v22262.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{const o={ld:ALLY3.T4.lunaMoonN};const m=CHARS.LUNA.rule.moon;
    for(const n of [1,2,4,5,6]){newRunState("BIKE","LUNA",[],null,{night:n});setScreen("battle");o["n"+n]=[m.mul.slice(),CHARS.LUNA.ruleTxt]}
    newRunState("BIKE","LUNA",[],null,{night:5});setScreen("title");o.out=[m.mul.slice(),CHARS.LUNA.ruleTxt];return o}""")
  R["v"]={k:(x[0] if isinstance(x,list) and k!="ld" else x) for k,x in v.items()}
  B=[0.8,1,1.15,1.4];U=[0.95,1.15,1.3,1.55]
  T=[1.1,1.3,1.45,1.7]  # v0.22.269 ③ v3.19：N2〜N4 は +0.3
  if v["n1"][0]!=B or v["n6"][0]!=B or v["out"][0]!=B:R["ng"].append(["base",v["n1"][0],v["n6"][0],v["out"][0]])
  if v["n2"][0]!=T or v["n4"][0]!=T:R["ng"].append(["n24",v["n2"][0],v["n4"][0]])
  if v["n5"][0]!=U:R["ng"].append(["n5",v["n5"][0]])
  t5=v["n5"][1];t4=v["n6"][1]
  for s in ["新月 アタック ×0.95","半月 ×1.3","満月 ×1.55"]:
    if s not in t5:R["ng"].append(["txt5",s])
  for s in ["新月 アタック ×0.8","半月 ×1.15","満月 ×1.4"]:
    if s not in t4 or s not in v["out"][1] or s not in v["n1"][1]:R["ng"].append(["txt",s])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
