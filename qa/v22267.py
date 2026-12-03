# ★v0.22.267（284：N5 だけ 0・text 74章の nightSpanTxt も見る） design 26-43・LD 11-176：HINA の最初のターンのガソリン +2 を、N5〜N7 だけ +1。決まりの文：ランの中はその夜の数、ランの外は「ガソリン +2（NIGHT 5〜7 だけ +1）」。python qa/v22267.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
NS=[1,4,5,6,7,8,11]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""(NS)=>{const g=(ch,n)=>{newRunState("MT",ch,[],null,{night:n});startBattleState('kei');return B.gas};const o={};
    o.d=NS.map(n=>g("HINA",n)-g("YUKI",n));o.nana=NS.map(n=>g("NANA",n)-g("YUKI",n));
    newRunState("MT","HINA",[],null,{night:6});setScreen("battle");o.in6=ruleTxtOf("HINA");newRunState("MT","HINA",[],null,{night:5});setScreen("battle");o.in5=ruleTxtOf("HINA");
    newRunState("MT","HINA",[],null,{night:8});setScreen("battle");o.in8=ruleTxtOf("HINA");
    setScreen("title");o.out=ruleTxtOf("HINA");o.yuki=ruleTxtOf("YUKI");
    o.span=[nightSpanTxt(5,5,'×0.95'),nightSpanTxt(1,4,'+1'),nightSpanTxt(2,7,'×1.1'),nightSpanTxt(5,7,'+1',1),nightSpanTxt(1,4,'+1',1)];return o}""",NS)
  R["v"]=v
  if v["d"]!=[2,2,0,1,1,2,2]:R["ng"].append(["gas",v["d"]])  # v0.22.284：N5 だけ 0
  if v["nana"]!=[0]*7:R["ng"].append(["nana",v["nana"]])
  if "ガソリン +1・" not in v["in6"] or "NIGHT" in v["in6"]:R["ng"].append(["in6",v["in6"]])
  if "ガソリン +0・" not in v["in5"] or "NIGHT" in v["in5"]:R["ng"].append(["in5",v["in5"]])
  if "ガソリン +2・" not in v["in8"]:R["ng"].append(["in8",v["in8"]])
  if "ガソリン +2（NIGHT 5 だけ +0・NIGHT 6〜7 だけ +1）・" not in v["out"]:R["ng"].append(["out",v["out"]])
  if v["span"]!=["（NIGHT 5 だけ ×0.95）","（NIGHT 4 まで +1）","（NIGHT 2〜7 だけ ×1.1）","NIGHT 5〜7 だけ：+1","NIGHT 4 まで：+1"]:R["ng"].append(["span",v["span"]])  # text 74章
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
