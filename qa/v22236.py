# ★v0.22.236 design 26-27：残光（boss1）の体力 ×0.85（N9〜N11 だけ・夜の表のあと）。text 64章：案内の札・夜の決まりの文11（体力を先頭）・図鑑の読点。python qa/v22236.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{const o={};const hp=(n,k)=>{newRunState("MT","YUKI",[],null,{night:n});startBattleState(k);return B.e.maxhp};
    o.b1=[8,9,10,11].map(n=>hp(n,'boss1'));o.b2=[8,9].map(n=>hp(n,'boss2'));
    o.exp=[8,9,10,11].map(n=>{newRunState("MT","YUKI",[],null,{night:n});const E=ENEMIES.boss1,AR=AREAS[0],nr=nightOf(n);return Math.round(E.hp*(AR.hpMul||1)*(AR.bossMul||1)*nr.bossMul*nr.hpMul*(n>=9?0.85:1)*heatMul())});
    o.b2exp=[8,9].map(n=>{newRunState("MT","YUKI",[],null,{night:n});const E=ENEMIES.boss2,AR=AREAS[1],nr=nightOf(n);return Math.round(E.hp*(AR.hpMul||1)*(AR.bossMul||1)*nr.bossMul*nr.hpMul*heatMul())});
    o.add=NIGHTS.map(x=>x.add);o.tap=TEXT.ui.night_info_tap;o.w=cdxRageNote('wraith');return o}""")
  R["v"]=v
  # boss2 の期待値はエリアの決まりで外れうるので、N8→N9 の比で見る
  if v["b1"]!=v["exp"]:R["ng"].append(["boss1",v["b1"],v["exp"]])
  r1=v["b1"][1]/v["b1"][0];r2=v["b2"][1]/v["b2"][0]
  if abs(r1/r2-0.85)>0.02:R["ng"].append(["ratio",r1,r2])
  if not all(a.startswith("敵の体力") for a in v["add"][1:]) or not v["add"][0].startswith("ふつうの夜"):R["ng"].append(["add",v["add"]])
  if v["tap"]!="夜の名前をタップで、くわしく":R["ng"].append(["tap",v["tap"]])
  if v["w"]!="（NIGHT 9 からは、2回動くごとに +1）":R["ng"].append(["w",v["w"]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
