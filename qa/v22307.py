# ★v0.22.307 BUG-85 β 4人のディグのカード8枚の絵（受け渡し 1796457690-d27c・AD OK）。ディグのカードは全部に絵がある。python qa/v22307.py <html>
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
IDS=["y_dig_hyoukyou","y_dig_dust","h_dig_tandem","h_dig_gasketsu","m_dig_kaleido","m_dig_hanaikada","n_dig_reverse","n_dig_photo"]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""(I)=>({b4:I.map(id=>[id,!!CARDS[id],artHave(CARD_ART(id)),/<img/.test(cardArtTag(id))]),miss:Object.keys(CARDS).filter(id=>CARDS[id].dig&&!artHave(CARD_ART(id))&&!(window.CARD_SHEET_ART||{})[id])})""",IDS)
  b.close()
R["v"]=v
bad=[x for x in v["b4"] if not all(x[1:])]
if bad:R["ng"].append(["b4",bad])
if v["miss"]:R["ng"].append(["dig miss",v["miss"]])
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
