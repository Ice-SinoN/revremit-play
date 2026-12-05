# ★v0.22.304 AN-4 LD 11-210：ANOTHER_HP＝A1 1.75・A2 1.25・A3 1.00（残夜の体力 560 はそのまま）。python qa/v22304.py <html>
#  ①表 ②アナザーの敵の体力＝表を外したときの ×倍率（雑魚・エリート・ボス）③残夜 560・A3 は N8 の零号と同じ数 ④本編の夜（N6〜N8）は変わらない ⑤選ぶ画面の「敵の体力 ×」
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{const o={tab:Object.assign({},ANOTHER_HP),zan:ENEMIES.zan_ya.hp,r:{},main:{}};
    for(const A of ["A1","A2","A3"]){newRunState("MT","KURO",[],null,{another:A});const L=[];
      AREAS.forEach((ar,i)=>{const s=G.map.findIndex(row=>row[0].a===i);G.row=s+1;for(const k of [ar.pool[0],ar.elite,ar.boss]){startBattleState(k);const h=B.e.maxhp;const sv=ANOTHER_HP[A];ANOTHER_HP[A]=1;startBattleState(k);const h0=B.e.maxhp;ANOTHER_HP[A]=sv;L.push([k,h,h0])}});o.r[A]=L}
    newRunState("MT","KURO",[],null,{another:"A3"});G.row=G.map.length-1;startBattleState("zan_ya");o.z3=B.e.maxhp;
    newRunState("MT","KURO",[],null,{night:8});G.row=G.map.length-1;startBattleState("boss3");o.b3=B.e.maxhp;
    for(const n of [6,7,8]){newRunState("MT","KURO",[],null,{night:n});G.row=1;startBattleState("van");o.main[n]=[B.e.maxhp,anotherHp()]}
    return o}""")
  b.close()
R["v"]={k:v[k] for k in ("tab","zan","z3","b3","main")}
W={"A1":1.75,"A2":1.25,"A3":1.0}
if v["tab"]!=W:R["ng"].append(["tab",v["tab"]])
if v["zan"]!=560:R["ng"].append(["zan",v["zan"]])
if v["z3"]!=v["b3"]:R["ng"].append(["z3",v["z3"],v["b3"]])
for A,L in v["r"].items():
  for k,h,h0 in L:
    if abs(h-h0*W[A])>1.5:R["ng"].append(["mul",A,k,h,h0])
if any(x[1]!=1 for x in v["main"].values()):R["ng"].append(["main",v["main"]])
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
