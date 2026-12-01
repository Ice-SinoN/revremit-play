# ★v0.22.238 design 26-28：AT のパーキングのガソリン N8 から 1。design 26-29：NIGHT 2 のスプラッシュは雨のマスのエリートだけ・夜の窓に「これまでの夜の決まり」。text 65章。ku_dig_bugged の絵。python qa/v22238.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  pg.wait_for_timeout(1500)
  v=pg.evaluate("""()=>{const o={};const pk=(mode,n,ht)=>{newRunState(mode,"YUKI",[],null,{night:n});startBattleState('van');B.htTurn=!!ht;return parkCost()};
    o.park=[pk("AT",7),pk("AT",8),pk("AT",11),pk("AT",8,1),pk("AT",7,1)];
    let rainEl=0,rainSp=0,othEl=0,othSp=0;for(let i=0;i<60;i++){newRunState("MT","YUKI",[],null,{night:2});G.map.forEach(r=>r.forEach(nd=>{if(nd.k!=="elite")return;const sp=/^splash/.test(nodeEnemy(nd));if(nd.wx==="rain"){rainEl++;if(sp)rainSp++}else{othEl++;if(sp)othSp++}}))}
    o.splash=[rainEl,rainSp,othEl,othSp];
    o.add2=NIGHTS[1].add;o.add9=NIGHTS[8].add;o.d=[3,4,10,11].map(n=>TEXT.ui["night_face_"+n+"_d"]);
    const mt=n=>{showNightInfo(n);const t=[...document.querySelectorAll('#modal .nc')].map(e=>e.textContent);return t};
    o.c1=mt(1);closeModal();o.c2=mt(2);closeModal();o.c3=mt(3);closeModal();o.c11=mt(11);
    const bx=document.querySelector('#modal .box').getBoundingClientRect();o.box=[bx.top,bx.bottom];
    o.art=!!(window.ART_HAVE&&[...(ART_HAVE.has?ART_HAVE:new Set(Object.keys(ART_HAVE)))].some(k=>String(k).includes('ku_dig_bugged')));return o}""")
  pg.screenshot(path="/tmp/n11_238.png")
  R["v"]=v
  if v["park"]!=[2,1,1,0,1]:R["ng"].append(["park",v["park"]])
  if v["splash"][1]!=v["splash"][0] or v["splash"][3]!=0 or v["splash"][0]==0 or v["splash"][2]==0:R["ng"].append(["splash",v["splash"]])
  if "スプラッシュ" not in v["add2"] or "残光の体力 −10%" not in v["add9"]:R["ng"].append(["add",v["add2"],v["add9"]])
  if "ブロー" in v["d"][0] or "報酬に" not in v["d"][1] or "ときどき" not in v["d"][2] or "エリアのボス" not in v["d"][3]:R["ng"].append(["face",v["d"]])
  if v["c1"] or v["c2"]!=["NIGHT 1：ブローなし"] or v["c3"]!=["NIGHT 2：エリートのマスが出やすい・分かれ道が1つ"] or len(v["c11"])!=7:R["ng"].append(["carry",v["c1"],v["c2"],v["c3"],v["c11"]])
  if v["box"][0]<0 or v["box"][1]>480:R["ng"].append(["box",v["box"]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
