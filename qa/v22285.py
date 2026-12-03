# ★v0.22.285 text 77章（287：78章で「ミニベロ」に）：KURO の車の名前「ミニベロ」（キャラ選びの車の行）・「（仮）」が画面の文に残っていない（CHARS の carName／weapon／type）・luna_moon_only_out（73章の古い形）は消した。python qa/v22285.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""async()=>{qaSetProgress({slot:1,nightMax:11,tutorial:true});PRF().unlock.chars=CHAR_ORDER.slice();PRF().char='KURO';showCharSel();await new Promise(r=>setTimeout(r,400));
    const car=(document.querySelector('#ui .cscar')||{}).textContent||'';const kari=CHAR_ORDER.filter(c=>CHARS[c]&&/（仮）/.test([CHARS[c].carName,CHARS[c].weapon,CHARS[c].type].join('')));
    return {car,carName:CHARS.KURO.carName,kari,old:'luna_moon_only_out' in TEXT.ui}}""")
  R["v"]=v
  if v["carName"]!="ミニベロ" or "ミニベロ" not in v["car"]:R["ng"].append(["kuro",v])
  if v["kari"] or v["old"]:R["ng"].append(["kari",v])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
