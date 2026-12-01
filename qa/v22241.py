# ★v0.22.241 design 26-30 の2：吹雪の檻のノイズ 2 → 1（強化しても 1）・凍結 3（強化 5）はそのまま・凍界はそのまま。python qa/v22241.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{const o={};const play=up=>{newRunState("MT","YUKI",[],null,{night:1});startBattleState('van');const c=inst("fubuki");if(up)c.up=1;B.hand=[c];B.rpm=3000;B.gas=5;B.e.noise=0;const f0=B.e.frz||0;playCard(0,false);return [B.e.noise,(B.e.frz||0)-f0]};
    o.n=play(0);o.u=play(1);o.d=CARDS.fubuki.d;o.v=[CARDS.fubuki.v,CARDS.fubuki.vu];o.tokai=CARDS.f_y_tokai.j*10+CARDS.f_y_tokai.ju;return o}""")
  R["v"]=v
  if v["n"][0]!=1 or v["u"][0]!=1:R["ng"].append(["noise",v["n"],v["u"]])
  if v["v"]!=[3,5] or "ノイズ 1" not in v["d"]:R["ng"].append(["card",v["v"],v["d"]])
  if v["tokai"]!=11:R["ng"].append(["tokai",v["tokai"]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
