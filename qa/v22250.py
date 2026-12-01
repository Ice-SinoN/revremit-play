# ★v0.22.250 design 26-32 ③-4 の2案のスイッチ（ふだんはオフ）：n57（N5〜N7 の体力の表に足す）・atGuard（AT の番の終わりの防御 +n・N5〜N7・MIO は外す）。python qa/v22250.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
JS="""()=>{const o={};o.exp=JSON.stringify(RULES.exp);o.hp=[4,5,6,7,8].map(n=>nightRules(n).hpMul);
  const blk=(ch,mode,n)=>{newRunState(mode,ch,[],null,{night:n});startBattleState('van');B.block=0;B.e.hp=99999;const L0=B.log.length;turnEnd();return B.log.slice(L0).filter(x=>String(x.t||x).includes('AT の守り')).length};
  o.blk=[blk("YUKI","AT",5),blk("YUKI","AT",7),blk("YUKI","AT",8),blk("YUKI","MT",6),blk("MIO","CVT",6)];return o}"""
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v0=pg.evaluate(JS)
  pg.goto(html+"?n57=-0.1&atg=3");pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v1=pg.evaluate(JS)
  R["v"]={"off":v0,"on":v1}
  if v0["hp"]!=[2,1.9,2,2.1,2.2] or any(v0["blk"]):R["ng"].append(["off",v0])
  if v1["hp"]!=[2,1.8,1.9,2,2.2]:R["ng"].append(["hp",v1["hp"]])
  if v1["blk"][0]!=1 or v1["blk"][1]!=1 or v1["blk"][2]!=v0["blk"][2] or v1["blk"][3]!=v0["blk"][3] or v1["blk"][4]!=v0["blk"][4]:R["ng"].append(["blk",v0["blk"],v1["blk"]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
