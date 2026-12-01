# ★v0.22.231 design 26-22：敵の攻撃 ×1.1 を NIGHT 9 から（N7・N8 は 1）。QA の気になる2つ：チューンの上限の知らせを取りこぼさない／上限5段の夜は軽量化の説明に段7を出さない。python qa/v22231.py <html>
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{const o={},rowOf=a=>G.map.findIndex(r=>r[0].a===a),lt=()=>{showShop({k:'shop'});return [...document.querySelectorAll('#ui .shoprow')].map(e=>e.textContent).find(t=>t.includes('軽量化'))||''};
    o.atk=[6,7,8,9,11].map(n=>nightRules(n).atkMul);
    newRunState("MT","YUKI",[],null,{night:4});G.row=rowOf(2);o.l4=lt().includes('段7');
    newRunState("MT","YUKI",[],null,{night:9});G.row=rowOf(4);o.l9=lt().includes('段7');
    newRunState("MT","YUKI",[],null,{night:5});G.row=rowOf(3);showMap();showShop({k:'shop'});o.n0=G.tuneCapN||5;return o}""")
  pg.wait_for_timeout(1300);v["n1"]=pg.evaluate("()=>[G.tuneCapN,[...document.querySelectorAll('.toast2')].map(e=>e.textContent).join('|')]")
  R["v"]=v
  if v["atk"]!=[1,1,1,1.1,1.1]:R["ng"].append(["atk",v["atk"]])
  if v["l4"] or not v["l9"]:R["ng"].append(["light",v["l4"],v["l9"]])
  if v["n0"]!=5 or v["n1"][0]!=6 or "エリア4" not in v["n1"][1]:R["ng"].append(["notice",v["n0"],v["n1"]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
