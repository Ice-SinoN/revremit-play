# ★v1.0.12 顔なしカードの2回目（受け渡し 224f759d＝1797059883-0347・AD v2.42 OK・同じファイル名の差しかえだけ）：KURO の残り5枚・MIO 13枚。
# 中身（sha の頭8けた）が受け渡しのとおりで、絵の一覧にあり、ゲームで読める。python qa/v1012.py <html>
import sys,json,pathlib,hashlib
from playwright.sync_api import sync_playwright
hp=pathlib.Path(sys.argv[1]).resolve();root=hp.parent;R={"ng":[]};errs=[]
NEW={"f_ku_nukemichikoumori":"2f7a1e6a","f_ku_uranokarafuri":"a1304518","f_mi_kaisekidebug":"b5e5b364","f_mi_naminokaigan":"b6952918","f_mi_saitekiobi":"d7108427","f_mi_sangoshiokaze":"b4c0eebc","f_mi_souteinai":"2c33ad8d","f_mi_zenkaienzan":"163a772f","ku_dancing":"8f999b0c","ku_dig1":"e34ee459","ku_dig2":"714d7dbb","mi_debug":"0131fcaa","mi_dig1":"14341963","mi_dig2":"3b206dc5","mi_emerald":"21267cab","mi_enzan":"534246cf","mi_rironjou":"f8766446","mi_souteigai":"a3e59bd8"}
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
