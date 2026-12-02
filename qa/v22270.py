# ★v0.22.270 ③ v3.20（ld 86・design 26-47）：RIN の黒猫を「はじめから」に、手帳をエリア2突破（a2）に入れかえ。数（はじめから・a2）は変わらない。python qa/v22270.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{const U=UNLOCK.chars.RIN;const p0={unlock:{areas:[],cards:[]}},p2={unlock:{areas:["RIN:a1","RIN:a2"],cards:[]}};
    const c0=unlockedCards(p0),c2=unlockedCards(p2);return {start:U.start.slice(),a2:U.a2.slice(),n:[U.start.length,U.a2.length],k0:[c0.includes("r_kuroneko"),c0.includes("r_techou")],k2:[c2.includes("r_kuroneko"),c2.includes("r_techou")],step:ALLY3.ldStep!=null?ALLY3.ldStep:null}}""")
  R["v"]=v
  if "r_kuroneko" not in v["start"] or "r_techou" in v["start"]:R["ng"].append(["start",v["start"]])
  if "r_techou" not in v["a2"] or "r_kuroneko" in v["a2"]:R["ng"].append(["a2",v["a2"]])
  if v["n"]!=[9,2]:R["ng"].append(["n",v["n"]])
  if v["k0"]!=[True,False] or v["k2"]!=[True,True]:R["ng"].append(["unlocked",v["k0"],v["k2"]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
