# ★v0.22.267 design 26-43・LD 11-176：HINA の最初のターンのガソリン +2 を、N5〜N7 だけ +1。決まりの文：ランの中はその夜の数、ランの外は「ガソリン +2（NIGHT 5〜7 だけ +1）」。python qa/v22267.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
NS=[1,4,5,6,7,8,11]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""(NS)=>{const g=(ch,n)=>{newRunState("MT",ch,[],null,{night:n});startBattleState('kei');return B.gas};const o={};
    o.d=NS.map(n=>g("HINA",n)-g("YUKI",n));o.nana=NS.map(n=>g("NANA",n)-g("YUKI",n));
    newRunState("MT","HINA",[],null,{night:6});setScreen("battle");o.in6=ruleTxtOf("HINA");
    newRunState("MT","HINA",[],null,{night:8});setScreen("battle");o.in8=ruleTxtOf("HINA");
    setScreen("title");o.out=ruleTxtOf("HINA");o.yuki=ruleTxtOf("YUKI");return o}""",NS)
  R["v"]=v
  if v["d"]!=[2,2,1,1,1,2,2]:R["ng"].append(["gas",v["d"]])
  if v["nana"]!=[0]*7:R["ng"].append(["nana",v["nana"]])
  if "ガソリン +1・" not in v["in6"] or "NIGHT" in v["in6"]:R["ng"].append(["in6",v["in6"]])
  if "ガソリン +2・" not in v["in8"]:R["ng"].append(["in8",v["in8"]])
  if "ガソリン +2（NIGHT 5〜7 だけ +1）・" not in v["out"]:R["ng"].append(["out",v["out"]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
