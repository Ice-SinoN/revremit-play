# ★v0.22.252 ③ v3.11＝ld 78：KURO のエリアのボス ×0.75 を N8 からだけ（N7 まで ×1.0）。python qa/v22252.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000);pg.evaluate("()=>{window.charNightHp=()=>1}")  # ★v0.22.293 子ごとの倍率（design 26-59）は v22293 が見る。ここではボスの倍率だけ
  v=pg.evaluate("""()=>{const o={};const hp=(ch,n,k)=>{newRunState(csModes(ch)[0],ch,[],null,{night:n});startBattleState(k);return B.e.maxhp};
    o.k=[2,7,8,11].map(n=>RULE&&(newRunState("BIKE","KURO",[],null,{night:n}),RULE().areaBossHp));
    o.ratio=[7,8].map(n=>hp("KURO",n,'boss1')/hp("YUKI",n,'boss1'));return o}""")
  R["v"]=v
  if v["k"][1] not in (0,1,None) or v["k"][2]!=0.75 or v["k"][3]!=0.75:R["ng"].append(["rule",v["k"]])
  if abs(v["ratio"][0]-1)>0.02 or abs(v["ratio"][1]-0.75)>0.02:R["ng"].append(["hp",v["ratio"]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
