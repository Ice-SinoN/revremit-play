# ★v0.22.240 design 26-28 の直し：パーキングのガソリン N8 から 1 は MIO（CVT）を除く AT だけ。アナザーのエリート色かえ5体の絵。python qa/v22240.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""async()=>{const o={};const pk=(ch,mode,n)=>{newRunState(mode,ch,[],null,{night:n});startBattleState('van');B.htTurn=false;return [G.mode,parkCost()]};
    o.yuki=[pk("YUKI","AT",7),pk("YUKI","AT",8)];o.hina=pk("NANA","AT",9)/* v0.22.242 design 26-31：HINA はパーク 2 のまま→NANA で確かめる */;o.mio=[pk("MIO","CVT",7),pk("MIO","CVT",8),pk("MIO","CVT",11)];
    const ld=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i.naturalWidth);i.onerror=()=>r(0);i.src=src});
    o.art=[];for(const k of ["wraith","downhill","hb_quay","hw_long","wrecker"]){const f="assets/c2/characters/enemy/c2/revremit_chr_enemy_another_"+k+"_c2_sheet.png";const s=(window.ART_EMBED&&ART_EMBED[f])||f;o.art.push(await ld(s))}return o}""")
  R["v"]=v
  if [x[1] for x in v["yuki"]]!=[2,1] or v["hina"][1]!=1:R["ng"].append(["at",v["yuki"],v["hina"]])
  if [x[1] for x in v["mio"]]!=[2,2,2]:R["ng"].append(["mio",v["mio"]])
  if not all(v["art"]):R["ng"].append(["art",v["art"]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
