# ★v0.22.277（278：text 76章＝% なし・近 ±0%・ランの外のツリーの長押しに夜の数） ③ v3.22（ld 87・LD 11-181）：RIN の弓の倍率を夜ごとに（N2〜N4 +37・N5〜N6 +25・ほか +50）。ランの中はその夜の数（決まりの文・弓の枝の上・長押し）。ランの外は今の数＋「（NIGHT 2〜4 だけ どれも −13%・NIGHT 5〜6 だけ どれも −25%）」（前のランの G が残っていても）。python qa/v22277.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{const o={},t=()=>(TREE.RIN||[]).find(b=>b.id==="r_nui");
    for(const n of [1,2,4,5,6,7,8,11]){newRunState("MT","RIN",[],null,{night:n});setScreen("battle");o["n"+n]=[CHARS.RIN.rule.bowPct.slice(0,4),ruleTxtOf("RIN"),t().top,t().tip]}
    newRunState("MT","RIN",[],null,{night:3});setScreen("title");o.outG=[CHARS.RIN.rule.bowPct.slice(0,4),ruleTxtOf("RIN"),t().top,t().tip];G=null;o.out=[CHARS.RIN.rule.bowPct.slice(0,4),ruleTxtOf("RIN")];return o}""")
  R["v"]={k:x[0] for k,x in v.items()}
  W={"n1":[25,50,75,100],"n2":[12,37,62,87],"n4":[12,37,62,87],"n5":[0,25,50,75],"n6":[12,37,62,87],"n7":[12,37,62,87],"n8":[25,50,75,100],"n11":[25,50,75,100]}
  for k,w in W.items():
    if v[k][0]!=w:R["ng"].append(["pct",k,v[k][0]])
    if ("遠 +%d%%・中 +%d%%・近め +%d%%・近 %s%%。"%(w[3],w[2],w[1],("±0" if w[0]==0 else "+%d"%w[0]))) not in v[k][1] or "NIGHT" in v[k][1]:R["ng"].append(["in",k,v[k][1]])
    if "遠 +%d%%・中 +%d%%）が" %(w[3],w[2]) not in v[k][3]:R["ng"].append(["tip",k,v[k][3]])
  A="遠 +100%・中 +75%・近め +50%・近 +25%（NIGHT 2〜4・6〜7 だけ どれも −13・NIGHT 5 だけ どれも −25）。番の終わり"  # v0.22.283 ③ v3.24：N7 も +37・同じ数の夜はまとめる  # v0.22.278 text 76章：% なし
  for k in ["outG","out"]:
    if v[k][0]!=[25,50,75,100] or A not in v[k][1] or v[k][1].count("NIGHT")!=2:R["ng"].append([k,v[k]])
  if "遠 +150%" not in v["outG"][2] or "NIGHT" in v["outG"][2]:R["ng"].append(["top_out",v["outG"][2]])
  if not v["outG"][3].endswith("NIGHT 2〜4・6〜7 は、どの間合いも 13 ずつ小さい（遠 +87%）。NIGHT 5 は 25 ずつ（遠 +75%）。"):R["ng"].append(["tip_out",v["outG"][3]])  # v0.22.278 text 76章の長押し
  for k in ["n3x"]:pass
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
