# ★v0.22.309 マスターアップの直し BUG-88〜94（見た目）。python qa/v22309.py <html>
#  88 掛け合いの吹き出しが、マップのマスの名前・報酬の「お金 +n」・戦闘のみおの窓（toast2）にかからない
#  89 裏道で勝った画面の下の札の文がはみ出さない　90 ラボのログ 5桁が1行　91 ボスの防御 3桁が特徴の文と重ならない
#  92 チュートリアルの「スキップ」が右上の手札・山札の数にかからない　93 カットインの間は「霧 防御 +n」を出さない　94 文字「大」でも勝ちの見出しが1行
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
OV="""(a,bs)=>{const A=a.getBoundingClientRect();let o=0;for(const b of bs){const r=b.getBoundingClientRect();const w=Math.min(A.right,r.right)-Math.max(A.left,r.left),h=Math.min(A.bottom,r.bottom)-Math.max(A.top,r.top);if(w>1&&h>1)o++}return o}"""
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  pg.evaluate("()=>{window.__ov="+OV+";PRF().tutorial=1}")
  o={}
  # 88 マップ
  o["map"]=pg.evaluate("""async()=>{newRunState("MT","YUKI",[],null,{night:3});G.bring=[{char:"HINA",rank:"A",cards:[]}];showMap();duoShow("rest");await new Promise(r=>setTimeout(r,60));const d=document.querySelector("#ui .duo");return d?__ov(d,[...document.querySelectorAll("#ui .nl")]):-1}""")
  # 88 報酬
  o["win"]=pg.evaluate("""async()=>{newRunState("MT","YUKI",[],null,{night:3});G.bring=[{char:"HINA",rank:"A",cards:[]}];G.row=1;G.path[1]=0;startBattleState("van");enterBattle();B.e.hp=0;B.over=true;showWin();await new Promise(r=>setTimeout(r,400));duoShow("win");await new Promise(r=>setTimeout(r,60));const d=document.querySelector("#ui .duo");return d?__ov(d,[...document.querySelectorAll("#ui .gain")]):-1}""")
  # 88 戦闘（みおの窓があとから出ても）
  o["bat"]=pg.evaluate("""async()=>{newRunState("MT","YUKI",[],null,{night:3});G.bring=[{char:"HINA",rank:"A",cards:[]}];G.row=1;G.path[1]=0;startBattleState("van");enterBattle();await new Promise(r=>setTimeout(r,300));duoShow("start");await new Promise(r=>setTimeout(r,60));
    toast2("みお：テストの行です。ここに出ます。",186,3000);toast2("みお：もう1つ。",300,3000);await new Promise(r=>setTimeout(r,60));const d=document.querySelector("#ui .duo");return d?__ov(d,[...document.querySelectorAll("#ui .toast2")]):-1}""")
  # 89 裏道
  o["hid"]=pg.evaluate("""async()=>{newRunState("MT","YUKI",[],null,{night:3});G.row=1;G.path[1]=0;startBattleState(curArea().elite,true);B.hidden=true;enterBattle();B.e.hp=0;B.over=true;showWin();await new Promise(r=>setTimeout(r,400));const e=document.querySelector("#ui .hidwin");return e?[e.scrollHeight,e.clientHeight,__ov(e,[...document.querySelectorAll("#ui .gain")])]:null}""")
  # 90 ラボ
  o["lab"]=pg.evaluate("""async()=>{G=null;PRF().log=99999;showLab();await new Promise(r=>setTimeout(r,200));const s=[...document.querySelectorAll("#ui .sign")].find(e=>/99999/.test(e.textContent));return s?[s.scrollHeight,s.clientHeight]:null}""")
  # 91 ボスの防御 3桁
  o["boss"]=pg.evaluate("""async()=>{newRunState("MT","YUKI",[],null,{night:3});G.row=G.map.length-1;G.path[G.row]=0;startBattleState(AREAS[2].boss);enterBattle();B.e.block=999;B.e.hp=B.e.maxhp=1246;renderBattle();await new Promise(r=>setTimeout(r,100));const n=document.querySelector("#ui .barn.ra");return n?[n.scrollHeight<=n.clientHeight+1,__ov(n,[...document.querySelectorAll("#ui .gim")])]:null}""")
  # 93 カットインの間
  o["fog"]=pg.evaluate("""()=>{const c=document.createElement("div");c.id="ogcut";document.body.appendChild(c);wxBlkNote(2);const n=document.querySelectorAll("#ui .drvnote.wxn").length;c.remove();wxBlkNote(2);const m=document.querySelectorAll("#ui .drvnote.wxn").length;return[n,m]}""")
  # 94 文字「大」
  o["big"]=pg.evaluate("""async()=>{OPTS.fsz="l";newRunState("MT","YUKI",[],null,{night:3});G.row=1;G.path[1]=0;startBattleState("van");enterBattle();B.e.hp=0;B.over=true;B.enemyActed=false;showWin();await new Promise(r=>setTimeout(r,400));const s=[...document.querySelectorAll("#ui .sign")].find(e=>/たおした/.test(e.textContent)),h=s&&s.querySelector(".h");const r=h?[h.scrollWidth<=h.clientWidth+1,h.getBoundingClientRect().height<26,(s.getBoundingClientRect().top|0)]:null;OPTS.fsz="m";return r}""")
  # 92 チュートリアル
  pg.evaluate("()=>{PRF().tutorial=0;G=null;startTutorial(()=>{})}");pg.wait_for_timeout(2500)
  o["tut"]=pg.evaluate("""()=>{for(let i=0;i<6;i++){try{tutTap()}catch(e){}}const s=document.querySelector(".tskip");return s&&window.SCREEN==="battle"?__ov(s,[...document.querySelectorAll("#ui .small.dim.ra,#ui .intent,#ui .ename")]):-1}""")
  b.close()
R["o"]=o
if o["map"]!=0:R["ng"].append(["88 map",o["map"]])
if o["win"]!=0:R["ng"].append(["88 win",o["win"]])
if o["bat"]!=0:R["ng"].append(["88 battle",o["bat"]])
if not o["hid"] or o["hid"][0]>o["hid"][1] or o["hid"][2]:R["ng"].append(["89",o["hid"]])
if not o["lab"] or o["lab"][0]>o["lab"][1]:R["ng"].append(["90",o["lab"]])
if not o["boss"] or not o["boss"][0] or o["boss"][1]:R["ng"].append(["91",o["boss"]])
if o["tut"]!=0:R["ng"].append(["92",o["tut"]])
if o["fog"]!=[0,1]:R["ng"].append(["93",o["fog"]])
if not o["big"] or not o["big"][0] or not o["big"][1]:R["ng"].append(["94",o["big"]])
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
