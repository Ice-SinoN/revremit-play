# ★v0.22.230 design 26-24：報酬のカードが強化ずみ（4・5エリアの夜のエリア4 20%・エリア5 30%・持ちこみ／SK／OG なし）・画面の「＋」・takeCard で up。python qa/v22230.py <html>
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{const o={},rowOf=a=>G.map.findIndex(r=>r[0].a===a),rate=()=>{let n=0,u=0;for(let i=0;i<3000;i++){const ro=rewardOptions("battle");n+=ro.length;u+=rewardUpRoll(ro).size}return Math.round(u/n*1000)/1000};
    newRunState("MT","YUKI",[],null,{night:4});G.row=rowOf(2);o.n4=[rewardUpP(),rate()];
    newRunState("MT","YUKI",[],null,{night:5});G.row=rowOf(2);o.n5a3=rewardUpP();G.row=rowOf(3);o.n5a4=[rewardUpP(),rate()];
    newRunState("MT","YUKI",[],null,{night:9});G.row=rowOf(4);o.n9a5=[rewardUpP(),rate()];
    o.og=rewardUpRoll(["y_og_frz","y_og_frz"]).size;
    let shown=null;for(let i=0;i<40&&!shown;i++){G.row=rowOf(4);startBattleState("van");B.over=true;B.result="win";showWin();if(S.rewardUp&&S.rewardUp.size)shown=[...S.rewardUp][0]}
    o.plus=document.querySelectorAll("#ui .upmk").length===S.rewardUp.size;const n0=G.deck.length;if(shown){takeCard(shown);o.took=G.deck[G.deck.length-1].up;o.upRew=G.st.upRew}return o}""")
  R["v"]=v
  if v["n4"]!=[0,0] or v["n5a3"]!=0 or v["n5a4"][0]!=0.2 or abs(v["n5a4"][1]-0.2)>0.03 or v["n9a5"][0]!=0.3 or abs(v["n9a5"][1]-0.3)>0.03 or v["og"]!=0:R["ng"].append("rate")
  if not v.get("took") or v.get("upRew")!=1:R["ng"].append("take")
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
