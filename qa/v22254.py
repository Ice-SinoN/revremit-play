# ★v0.22.254 ③ v3.13＝ld 80：KURO のバグらせちゃえの1発 ×5→×6（強化後 ×6→×7）を N8 から（N7 までは今のまま）。一枚絵8枚。python qa/v22254.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""async()=>{const o={step:ALLY3.LD.step};const c=CARDS.ku_bagurase;window.SCREEN="battle";/* v0.22.259 ランの中の数を見る */o.vv=[1,7,8,11].map(n=>{newRunState("BIKE","KURO",[],null,{night:n});return [c.v,c.vu]});
    const ld=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i.naturalWidth);i.onerror=()=>r(0);i.src=src});o.art=[];
    for(const k of ["ending_kaede","join_kuro","ending_sora","ending_luna","join_kaede","another_cg1","another_cg2","another_cg3"]){const f="assets/c2/story/c2/revremit_story_"+k+".png";o.art.push(await ld((window.ART_EMBED&&ART_EMBED[f])||f))}return o}""")
  R["v"]=v
  if v["step"]<80:R["ng"].append(["step",v["step"]])
  if v["vv"]!=[[5,6],[5,6],[6,7],[6,7]]:R["ng"].append(["bug",v["vv"]])
  if not all(v["art"]):R["ng"].append(["art",v["art"]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
