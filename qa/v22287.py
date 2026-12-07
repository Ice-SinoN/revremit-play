# ★v0.22.287：①KURO の車の名前「ミニベロ」（③ v3.27・text 78章）と文4か所・「モールトン」が画面の文に残っていない。②タイトルの版の行：全員の版は「v0.22.287・こゆき」（3エリア・試作・β2 を出さない）・BUILD="beta" は前のまま。python qa/v22287.py dist/x.html
import sys,json,pathlib,re
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""async()=>{qaSetProgress({slot:1,nightMax:11,tutorial:true});PRF().unlock.chars=CHAR_ORDER.slice();PRF().char='YUKI';showTitle();await new Promise(r=>setTimeout(r,200));
    const t3=()=>(document.querySelector('#ui .t3')||{}).textContent||'';const o={full:t3()};const B0=window.BUILD;window.BUILD="beta";showTitle();o.beta=t3();window.BUILD=B0;
    PRF().char='KURO';showTitle();o.kuro=t3();
    const all=JSON.stringify(TEXT);o.molton=(all.match(/モールトン/g)||[]).length;o.car=CHARS.KURO.carName;
    const L=(k,i)=>((TEXT.scenes[k]||{}).lines||[])[i];o.j31=(L('join_kuro',30)||[])[1];o.op1=(L('kuro_op',0)||[])[1];o.op7=(L('kuro_op',6)||[])[1];
    o.mc=JSON.stringify((TEXT.ally3||{}).run||{}).match(/クロのミニベロ[^"]*/);o.ver=VERSION_NO();return o}""")
  R["v"]=v
  if v["full"]!=v["ver"]+"・"+"こゆき" or "エリア" in v["full"] or "試作" in v["full"]:R["ng"].append(["title_full",v["full"]])
  if not v["beta"].endswith("・3エリア") or not v["beta"].startswith(v["ver"]):R["ng"].append(["title_beta",v["beta"]])  # ★v1.0 版の名前から「試作」がなくなった＝β の行は版の名前で始まる
  if "クロ" not in v["kuro"] and "KURO" not in v["kuro"]:R["ng"].append(["title_kuro",v["kuro"]])
  if v["car"]!="ミニベロ" or v["molton"]:R["ng"].append(["kuro_car",v["car"],v["molton"]])
  for k,w in [("j31","ミニベロの記録なら"),("op1","タイヤの小さな自転車"),("op7","ミニベロの記録が光"),("mc","ミニチャリ")]:
    if not v[k] or w not in str(v[k]):R["ng"].append([k,v[k]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
