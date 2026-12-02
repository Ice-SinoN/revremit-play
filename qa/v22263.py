# ★v0.22.263 text 73章：LUNA の月の文。ランの中（N5）＝その夜の数、ランの外＝今の数＋「（NIGHT 5 だけ、どれも +0.15）」。night_only の形2つ。python qa/v22263.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{const o={};newRunState("BIKE","LUNA",[],null,{night:5});setScreen("battle");o.in5=ruleTxtOf("LUNA");
    newRunState("BIKE","LUNA",[],null,{night:4});setScreen("battle");o.in4=ruleTxtOf("LUNA");
    setScreen("title");o.out=ruleTxtOf("LUNA");o.yuki=ruleTxtOf("YUKI");o.u=[TEXT.ui.night_only,TEXT.ui.night_only_line];return o}""")
  R["v"]=v
  A="（NIGHT 5 だけ、どれも +0.15）"
  for s in ["新月 アタック ×0.95","半月 ×1.3","満月 ×1.55"]:
    if s not in v["in5"]:R["ng"].append(["in5",s])
  if A in v["in5"] or A in v["in4"] or "満月 ×1.4・" not in v["in4"]:R["ng"].append(["in",v["in4"]])
  if "新月 アタック ×0.8" not in v["out"] or "満月 ×1.4"+A not in v["out"] or v["out"].count(A)!=1:R["ng"].append(["out",v["out"]])
  if A in v["yuki"]:R["ng"].append(["yuki"])
  if v["u"]!=["（NIGHT {n} だけ {x}）","NIGHT {n} だけ：{x}"]:R["ng"].append(["u",v["u"]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
