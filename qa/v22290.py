# ★v0.22.290 BUG-83：奥義の12コマ（1.2秒）が全員の奥義（①の4人 12本＋③の6人 18本）で動く。動きの名前が og_ でない③の絵（kaigan・kime など）も、12コマの動きで 1〜12コマ目まで進む。python qa/v22290.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
JS="""async(id)=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const ch=CARDS[id].own;
  newRunState('MT',ch,[]);G.night=3;G.row=1;G.ogSeen={};G.deck.push(inst(id));startBattleState('kei');enterBattle();await w(500);B.e.next=999;B.e.hp=B.e.maxhp=999;B.gas=9;B.hand=[inst(id),inst('slip')];B.rpm=1000;B.gear=0;renderBattle();
  const t0=performance.now();doPlay(0,false);const o={k:null,tag:null,len:0,fi:new Set(),fr:new Set()};
  while(performance.now()-t0<6000){await w(25);const kb=document.querySelector('#modal .kpb:not(.dis):not([disabled])');if(kb){kb.click();continue}/* KURO 夜宴道化：書きかえを選ぶ画面 */if(A.pOver){const S0=SPR[A.pOver];o.k=A.pOver;o.tag=A.P.tag;o.len=S0?tagLen(S0,A.P.tag):0;o.fi.add(A.P.fi);if(S0){const f=frameOf(S0,A.P.tag,A.P.fi);o.fr.add(f)}}if(!busy()&&performance.now()-t0>300)break}
  return{k:o.k,tag:o.tag,len:o.len,fi:[...o.fi].sort((a,b)=>a-b),nfr:o.fr.size}}"""
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":1280,"height":720});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  ids=pg.evaluate("()=>Object.keys(CARDS).filter(id=>CARDS[id].r==='OG')")
  R["n"]=len(ids);R["r"]={}
  if len(ids)<30:R["ng"].append(["og_count",len(ids)])
  for id in ids:
    r=pg.evaluate(JS,id);R["r"][id]=[r["tag"],r["len"],len(r["fi"]),r["nfr"]]
    if not r["k"] or r["len"]!=12 or len(r["fi"])<8 or r["nfr"]<8:R["ng"].append([id,r])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
