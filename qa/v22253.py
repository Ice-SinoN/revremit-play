# ★v0.22.253 ③ v3.12＝ld 79：SORA のシフトアップの白の音符 +1（グッド 1→2・パーフェクト 2→3・全部の夜）。python qa/v22253.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{const o={step:ALLY3.LD.step};const w=(n,g)=>{newRunState("MT","SORA",[],null,{night:n});startBattleState('van');B.staff=[];onShiftUp(g);return B.staff.filter(x=>x==="w").length};
    o.g=[1,8,11].map(n=>w(n,"good"));o.p=[1,8].map(n=>w(n,"perfect"));o.txt=CHARS.SORA.ruleTxt;
    newRunState("MT","YUKI",[],null,{night:1});startBattleState('van');B.staff=[];onShiftUp("good");o.yuki=(B.staff||[]).length;return o}""")
  R["v"]=v
  if v["step"]<79:R["ng"].append(["step",v["step"]])
  if v["g"]!=[2,2,2] or v["p"]!=[3,3]:R["ng"].append(["white",v["g"],v["p"]])
  if v["yuki"]!=0:R["ng"].append(["yuki",v["yuki"]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
