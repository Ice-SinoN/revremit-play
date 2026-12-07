# ★v0.22.311 ③ v3.38（ld 96）取りこみ：奥義と赤い鎖罠を下げる4枚（design 26-65・LD 11-215）。python qa/v22311.py <html>
#  黒曜の伏矢 10（強化 15）・金冠成駒 13（19）・朔夜 26（38）・赤い鎖罠 強化 4・次のアタック +グリッチ ×1.7（四捨五入）・文
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{const o={};for(const id of ['r_og_yumi','r_og_koma','l_og_tsuki','f_ku_akaikusariwana'])o[id]=[CARDS[id].v,CARDS[id].vu];
    o.d=CARDS.f_ku_akaikusariwana.d;
    newRunState("MT","KURO",[],null,{night:3});G.row=1;G.path[1]=0;startBattleState("van");B.gl=7;B.atkAdd=0;const f=typeof OPS!=="undefined"&&OPS.kChainR;
    o.has=!!f;if(f){f({},1.7);o.add=B.atkAdd}return o}""")
  b.close()
R["v"]=v
W={"r_og_yumi":[9,13],"r_og_koma":[9,14],"l_og_tsuki":[22,32]}  # ★v0.22.314 ③ v3.45 で成駒 9／14  # ★v0.22.313 ③ v3.40 で伏矢・朔夜をもう1段
for k,w in W.items():
  if v[k]!=w:R["ng"].append([k,v[k]])
if v["f_ku_akaikusariwana"][1]!=4 or "グリッチ ×1.7。" not in v["d"] or "グリッチ ×2。" in v["d"]:R["ng"].append(["chain",v["f_ku_akaikusariwana"],v["d"]])
if not v.get("has") or v.get("add")!=12:R["ng"].append(["kChainR",v.get("add")])
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
