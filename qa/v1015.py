# ★v1.0.15 顔なしカードの5回目＝最後（受け渡し 2a96ddb0＝1797225005-2d82・AD v2.45〜v2.47 OK・同じファイル名の差しかえだけ）：RIN の直し2枚・nt 20枚。
# 中身（sha の頭8けた）が受け渡しのとおりで、絵の一覧にあり、ゲームで読める。python qa/v1015.py <html>
import sys,json,pathlib,hashlib
from playwright.sync_api import sync_playwright
hp=pathlib.Path(sys.argv[1]).resolve();root=hp.parent;R={"ng":[]};errs=[]
NEW={"f_r_kuronekorenya":"c92bf4b3","f_r_tooya":"7618e2c8","h_nt1":"b70c1b04","h_nt2":"4848c8bc","k_nt1":"bb2b28b3","k_nt2":"651be659","ku_nt1":"3bf15314","ku_nt2":"787dd5a5","l_nt1":"54652b1a","l_nt2":"c6033b7c","m_nt1":"f18c2d04","m_nt2":"8ee1b37f","mi_nt1":"c819aa9c","mi_nt2":"958fa3ff","n_nt1":"07881b7e","n_nt2":"0ecb9431","r_nt1":"2ae5ec23","r_nt2":"f34a24ef","s_nt1":"3b0a863b","s_nt2":"c61e62cb","y_nt1":"616e0b15","y_nt2":"838f37bb"}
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
