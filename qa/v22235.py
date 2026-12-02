# ★v0.22.235 QA の気になる（233）：準備の画面に「夜の名前をタップで説明」の案内・N11 の窓の見出しで「最後の夜」を1回に・図鑑のナイトレイスに「N9 からは2回動くごとに」。強さは変えない。python qa/v22235.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""async()=>{const o={};PRF().night=11;S.flow={mode:'MT'};showReady();await new Promise(r=>setTimeout(r,300));
    const t=document.querySelector('#ui .rdtap');o.tap=t?t.textContent:'';const go=document.querySelector('#ui .rdgo'),r1=t&&t.getBoundingClientRect(),r2=go&&go.getBoundingClientRect();
    o.overlap=!!(r1&&r2&&r1.bottom>r2.top&&r1.right>r2.left);
    showNightInfo(11);const h=document.querySelector('#modal .h');o.h11=h?h.textContent:'';closeModal();
    showNightInfo(9);const h9=document.querySelector('#modal .h');o.h9=h9?h9.textContent:'';closeModal();
    o.w=cdxRageNote('wraith');o.l=cdxRageNote('hw_long');o.v=cdxRageNote('van');return o}""")
  pg.screenshot(path="/tmp/ready235.png")
  R["v"]=v
  if "タップ" not in v["tap"] or v["overlap"]:R["ng"].append(["tap",v["tap"],v["overlap"]])
  if v["h11"].count("最後の夜")!=1:R["ng"].append(["h11",v["h11"]])
  if "NIGHT 9" not in v["h9"] or "　" not in v["h9"]:R["ng"].append(["h9",v["h9"]])
  if "NIGHT 9 から 2回動くごと" not in v["w"] or v["l"] or v["v"]:R["ng"].append(["cdx",v["w"],v["l"],v["v"]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
