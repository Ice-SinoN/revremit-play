# ★v1.0.19 design 30-6（v0.11.241）：(1) CHAR_NIGHT_HP.KURO の N3 1.15 → 1.25（[[2,3,1.25],[4,4,1.20],[5,10,1.15]]・ほかの子はそのまま）。
# (2) KURO の心拍の4色（境は hrMul から）：資源の行の心拍の数字が 99→100・139→140・179→180 で 白→黄→橙→赤。印の線（markKuroCol）と同じ。python qa/v1019.py <html>
import sys,json,pathlib
from playwright.sync_api import sync_playwright
hp=pathlib.Path(sys.argv[1]).resolve();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();pg.on("pageerror",lambda e:errs.append(str(e)[:200]))
  pg.goto(hp.as_uri());pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  t=pg.evaluate("()=>({k:JSON.stringify(CHAR_NIGHT_HP.KURO),n:[1,2,3,4,5,10,11].map(n=>charNightHp('KURO',n)),y:charNightHp('YUKI',3),l:charNightHp('LUNA',3),m:charNightHp('MIO',3)})")
  R["hp"]=t
  if t["k"]!="[[2,3,1.25],[4,4,1.2],[5,10,1.15]]" or t["n"]!=[1,1.25,1.25,1.2,1.15,1.15,1] or t["y"]!=1 or t["l"]!=1.12 or t["m"]!=1.09:R["ng"].append(["CHAR_NIGHT_HP",t])
  c=pg.evaluate("""()=>{PRF().unlock.chars=CHAR_ORDER.slice();newRunState('MT','KURO',[]);startBattleState('kei');enterBattle();const out=[];
    for(const hr of [60,99,100,139,140,179,180,200]){B.hr=hr;renderBattle();const ic=document.querySelector('#ui .a3band img[src*="kuro_heart_icon"],#ui .a3band .gl');const b=ic&&ic.closest('.it').querySelector('b');
      out.push([hr,b?b.textContent:null,b?getComputedStyle(b).color:null,markKuroCol(hr),kuroBeatArt(hr)])}
    newRunState('MT','YUKI',[]);startBattleState('kei');enterBattle();renderBattle();return{out,y:document.querySelectorAll('#ui [data-hr-tier]').length}}""")
  R["col"]=c
  hexrgb=lambda h:"rgb(%d, %d, %d)"%(int(h[1:3],16),int(h[3:5],16),int(h[5:7],16))
  want=["#F7F9F5","#F7F9F5","#FFD34D","#FFD34D","#FF8A40","#FF8A40","#FF4040","#FF4040"]
  for (hr,txt,col,mk,art),w in zip(c["out"],want):
    if txt!=str(hr) or col!=hexrgb(w) or mk!=w:R["ng"].append(["色",hr,txt,col,mk,w])
  if c["y"]:R["ng"].append(["YUKI に色",c["y"]])
  b.close()
R["errs"]=errs[:3]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
