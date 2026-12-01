# ★v0.22.228 design 26-23：チューンの上限（3エリアの夜は 5、4・5エリアの夜はエリア4 で 6・エリア5 で 7）・6段目 150・7段目 185・軽量化 段7 でガソリン +1・知らせ。python qa/v22228.py <html>
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{const o={};const rowOf=a=>G.map.findIndex(r=>r[0].a===a);
    newRunState("MT","YUKI",[],null,{night:4});o.n4=[0,1,2].map(a=>{G.row=rowOf(a);return tuneCap()});
    newRunState("MT","YUKI",[],null,{night:5});o.n5=[0,2,3].map(a=>{G.row=rowOf(a);return tuneCap()});
    newRunState("MT","YUKI",[],null,{night:9});o.n9=[0,3,4].map(a=>{G.row=rowOf(a);return tuneCap()});
    G.money=9999;G.row=rowOf(4);const sh={};for(let i=0;i<8;i++){const pr=tunePrice("light",sh,false);if(pr==null)break;buyTune("light",pr,false)}
    o.light=G.tune.light;o.gas=maxGas()-RULES.gasMax;o.p6=TUNE_PRICE[5];o.p7=TUNE_PRICE[6];
    G.row=rowOf(3);G.tuneCapN=0;showMap();return o}""")
  pg.wait_for_timeout(1300);v["toast"]=pg.evaluate("()=>[...document.querySelectorAll('.toast2')].map(e=>e.textContent)")
  R["v"]=v
  if v["n4"]!=[5,5,5] or v["n5"]!=[5,5,6] or v["n9"]!=[5,6,7] or v["light"]!=7 or v["gas"]!=3 or v["p6"]!=150 or v["p7"]!=185:R["ng"].append("cap")
  if not any("エリア4" in t for t in v["toast"]):R["ng"].append(["toast",v["toast"]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
