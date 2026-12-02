# ★v0.22.259 design 26-42・text 72章：ランの外（図鑑・デッキ）では夜で変わる数を NIGHT 1 の数＋「NIGHT n から：x」の1行。ランの中はその夜の数。KURO の転倒の文・ナイトレイスの図鑑の文。python qa/v22259.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{const o={};const c=CARDS.ku_bagurase;newRunState("BIKE","KURO",[],null,{night:9});
    setScreen("battle");o.inRun=[c.v,c.vu,descOf({id:"ku_bagurase"},false,0),cardNightLine("ku_bagurase",false)];
    setScreen("title");o.out=[c.v,c.vu,descOf({id:"ku_bagurase"},false,0),cardNightLine("ku_bagurase",false),cardNightLine("ku_bagurase",true)];
    o.deck=deckCardBox("ku_bagurase",{},"");o.kuro=ruleTxtOf("KURO");o.wraith=cdxRageNote("wraith");return o}""")
  R["v"]=v
  if v["inRun"][:2]!=[6,7] or v["inRun"][3]:R["ng"].append(["in",v["inRun"]])
  if v["out"][:2]!=[5,6] or "NIGHT 8 から：×6" not in v["out"][3] or "NIGHT 8 から：×7" not in v["out"][4]:R["ng"].append(["out",v["out"]])
  if "NIGHT 8 から：×6" not in v["deck"]:R["ng"].append(["deck",v["deck"][-300:]])
  if "体力 −8（NIGHT 3 から −16）" not in v["kuro"]:R["ng"].append(["kuro",v["kuro"]])
  if v["wraith"]!="（NIGHT 9 から 2回動くごと）":R["ng"].append(["wraith",v["wraith"]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
