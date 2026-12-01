# ★v0.22.239 text 66章：夜の窓の「つづいている決まり」（night_carry_head・_note・_1〜10）・NIGHT 2 の決まりに分かれ道。python qa/v22239.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{const o={};const mt=n=>{showNightInfo(n);const m=document.querySelector('#modal');const r=[m.textContent,[...m.querySelectorAll('.nc')].map(e=>e.textContent)];const bx=m.querySelector('.box').getBoundingClientRect();r.push(bx.bottom);closeModal();return r};
    o.n6=mt(6);o.n11=mt(11);o.n1=mt(1);o.add2=NIGHTS[1].add;return o}""")
  R["v"]=v
  if v["n6"][1]!=["NIGHT 2：エリートのマスが出やすい・分かれ道が1つ","NIGHT 3：ブローあり","NIGHT 5：ボスのあとの回復 10%"]:R["ng"].append(["n6",v["n6"][1]])
  if "これまでの夜の決まりも、つづいている" not in v["n6"][0] or "夜の顔と敵の体力は、その夜だけ。" not in v["n6"][0]:R["ng"].append(["head",v["n6"][0]])
  if not any("残光の体力 −10%" in x for x in v["n11"][1]) or v["n11"][2]>480:R["ng"].append(["n11",v["n11"]])
  if "つづいている" in v["n1"][0]:R["ng"].append(["n1",v["n1"][0]])
  if v["add2"]!="敵の体力 ×2.0・エリートのマスが出やすい・分かれ道が1つ（雨のエリートはスプラッシュ）":R["ng"].append(["add2",v["add2"]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
