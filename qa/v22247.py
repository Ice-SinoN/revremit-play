# ★v0.22.247 design 26-33：MT の詰みの救済を1速だけにもどす。SORA の止まる形（いちばん上のギア・手札がクイックシフトだけ）は、シフトダウンで引けること・①のボットが3番以内にシフトダウンすることを確かめる。python qa/v22247.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{const o={};const set=(ch,g)=>{newRunState("MT",ch,[],null,{night:10});startBattleState('van');B.e.hp=99999;B.gear=g;B.hand=[inst("qshift")]};
    set("SORA",99);B.gear=car().gears-1;const n0=B.hand.length;startPlayerTurn(false);o.top=[n0,B.hand.length];
    set("SORA",0);startPlayerTurn(false);o.g1=B.hand.length;
    set("SORA",0);B.gear=car().gears-1;B.hand=[inst("qshift")];const g=B.gas,d=downShift();o.down=[B.hand.length,B.gear,g-B.gas];
    set("SORA",0);B.gear=car().gears-1;B.hand=[inst("qshift")];const acts=[];for(let t=0;t<4&&acts.indexOf("down")<0;t++){B.hand=B.hand.filter(c=>c.id==="qshift").slice(0,1);if(!B.hand.length)B.hand=[inst("qshift")];B.gear=car().gears-1;B.cards=0;B.pTurns=t+1;const a=AUTOBOT.battle("normal");acts.push(a.t);if(a.t==="end"){B.gas=maxGas()}}
    o.bot=acts;return o}""")
  R["v"]=v
  if v["top"][1]!=v["top"][0]:R["ng"].append(["top",v["top"]])
  if v["down"][0]<2:R["ng"].append(["down",v["down"]])
  if "down" not in v["bot"]:R["ng"].append(["bot",v["bot"]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
