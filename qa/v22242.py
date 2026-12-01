# ★v0.22.242 design 26-31：HINA・RIN は AT のパーキング N8 からも 2。③の見つけ：MT で打てるカードが1枚もない番は、ギアによらず1枚引く。python qa/v22242.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{const o={};const pk=(ch,n)=>{newRunState("AT",ch,[],null,{night:n});startBattleState('van');B.htTurn=false;return parkCost()};
    o.park={};for(const ch of ["YUKI","NANA","MOMO","KAEDE","LUNA","SORA","HINA","RIN"])o.park[ch]=[pk(ch,7),pk(ch,8),pk(ch,11)];
    const stuck=(ch,gear)=>{newRunState("MT",ch,[],null,{night:10});startBattleState('van');B.gear=Math.min(gear,car().gears-1);const c=inst("qshift");B.hand=[c];B.gas=0;const ok=preview(c).ok;const n0=B.hand.length;try{startPlayerTurn(false)}catch(e){return["err",String(e)]}return[ok,n0,B.hand.length]};
    o.top=stuck("SORA",99);o.top2=stuck("YUKI",99);return o}""")
  R["v"]=v
  for ch,x in v["park"].items():
    want=[2,2,2] if ch in("HINA","RIN") else [2,1,1]
    if x!=want:R["ng"].append(["park",ch,x])
  # ★v0.22.247 design 26-33：救済は1速だけにもどした＝いちばん上のギアでは引かない（シフトダウンで引ける＝qa/v22247.py）
  for k in ("top","top2"):
    x=v[k]
    if x[0]=="err" or x[2]!=x[1]:R["ng"].append([k,x])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
