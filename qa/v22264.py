# ★v0.22.264〜266 design 26-43・26-44（LD 11-176 A）：仲間のエリアのボス ×0.75 を夜でかけない（RIN N5〜N8・MIO N5〜N7・NANA N5〜N8）。ほかの夜・ほかの子はそのまま。python qa/v22264.py dist/x.html [版]
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();V=int(sys.argv[2]) if len(sys.argv)>2 else 274;R={"ng":[]};errs=[]
NS=[2,4,5,6,7,8,9,11]
def want(lo,hi):return [1 if lo<=n<=hi else 0.75 for n in NS]
W={"RIN":(want(2,7) if V>=271 else want(5,8)),"MIO":([0.95 if 2<=n<=4 else 1 if 5<=n<=7 else 0.75 for n in NS] if V>=274 else want(5,7) if V>=265 else want(0,0)),"NANA":(want(2,8) if V>=272 else want(5,8) if V>=266 else want(0,0)),"HINA":([0.95 if 2<=n<=4 else 1 if 5<=n<=7 else 0.75 for n in NS] if V>=273 else want(5,7)),"KAEDE":([0.9 if 5<=n<=7 else 0.75 for n in NS] if V>=268 else want(0,0)),"LUNA":want(0,0)}
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000);pg.evaluate("()=>{window.charNightHp=()=>1}")  # ★v0.22.293 子ごとの倍率（design 26-59）は v22293 が見る。ここではボスの倍率だけ
  v=pg.evaluate("""(a)=>{const[NS,CH]=a;const hp=(ch,n,k)=>{newRunState("MT",ch,[],null,{night:n});startBattleState(k);return B.e.maxhp};
    const r=(ch,n,k)=>Math.round(hp(ch,n,k)/hp("YUKI",n,k)*100)/100;const o={};CH.forEach(c=>o[c]=NS.map(n=>r(c,n,'boss1')));
    o.elite=["RIN","MIO","NANA"].map(c=>r(c,6,'wraith'));return o}""",[NS,list(W)])
  R["v"]=v
  for c,w in W.items():
    if v[c]!=w:R["ng"].append([c,v[c],w])
  if v["elite"]!=[1,1,1]:R["ng"].append(["elite",v["elite"]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
