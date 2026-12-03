# ★v0.22.282 KURO の奥義カットイン douke の差しかえ（頭まわりを v5b に）：奥義のカードが douke の絵を指し、カットインで新しい絵（x1＝640×180）が読めて出る。python qa/v22282.py dist/x.html [shotdir]
import sys,json,pathlib,hashlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();shot=sys.argv[2] if len(sys.argv)>2 else None;R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""async()=>{qaSetProgress({slot:1,nightMax:11,tutorial:true});PRF().char='KURO';qaNewRun({mode:'MT',night:1});startBattleState('kei');enterBattle();
    const id=Object.keys(CARDS).find(k=>CARDS[k].og==='ougi_kuro_douke');const D=CARDS[id],A0=OUGI_ART[D.og]||{};
    ogCutShow(A0,D,(TEXT.og||{})[D.og]||{},false);await new Promise(r=>setTimeout(r,500));const im=document.querySelector('#ogcut img.band');
    if(im&&!im.complete)await new Promise(r=>{im.onload=r;im.onerror=r});
    const c=document.createElement('canvas');c.width=8;c.height=8;let px=null;try{c.getContext('2d').drawImage(im,320,90,8,8,0,0,8,8);px=Array.from(c.getContext('2d').getImageData(0,0,1,1).data)}catch(e){}
    return {id,og:D.og,cutin:A0.cutin,cutin1:A0.cutin1,shown:!!im,nw:im&&im.naturalWidth,nh:im&&im.naturalHeight,px}}""")
  R["v"]=v
  if shot:pg.screenshot(path=f"{shot}/douke_cutin.png")
  if not v["shown"] or v["nw"]!=640 or v["nh"]!=180 or "kuro_douke_cutin" not in (v["cutin1"] or ""):R["ng"].append(["cutin",v])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
