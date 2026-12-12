# ★v1.0.13 顔なしカードの3回目（受け渡し 224f759d＝1797063133-9041・AD v2.43 OK・同じファイル名の差しかえだけ）：LUNA 13枚。
# 中身（sha の頭8けた）が受け渡しのとおりで、絵の一覧にあり、ゲームで読める。python qa/v1013.py <html>
import sys,json,pathlib,hashlib
from playwright.sync_api import sync_playwright
hp=pathlib.Path(sys.argv[1]).resolve();root=hp.parent;R={"ng":[]};errs=[]
NEW={"f_l_hoshinochizu":"788503cb","f_l_reiuchi":"bba40186","f_l_ryuuseinoyoru":"da031391","f_l_sakunokasa":"fef25c7d","f_l_suiseinosen":"7457fba1","f_l_tennofuriko":"78b591ea","l_dig1":"53618e6a","l_dig2":"096dc9e9","l_hoshiyomi":"97cb4173","l_mangetsu":"db4186a5","l_seizu":"e13d6504","l_tenkyuu":"bdd6433a","l_tsukigasa":"6d3df557"}
man=json.loads((root/"assets/manifest.json").read_text(encoding="utf-8"))
P=lambda n:f"c2/cards/c2/revremit_card_art_c2_{n}_50x38.png"
for n,h in NEW.items():
  f=root/"assets"/P(n)
  if not f.exists() or hashlib.sha256(f.read_bytes()).hexdigest()[:8]!=h:R["ng"].append(["card",n])
  if P(n) not in man:R["ng"].append(["manifest",n])
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(hp.as_uri());pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("(L)=>Promise.all(L.map(([k,p])=>new Promise(r=>{const i=new Image();i.onload=()=>r([k,!!CARDS[k],i.naturalWidth]);i.onerror=()=>r([k,!!CARDS[k],0]);i.src='assets/'+p})))",[[n,P(n)] for n in NEW]);b.close()
for k,has,w in v:
  if not has or w!=50:R["ng"].append(["load",k,has,w])
R["errs"]=errs[:3]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
