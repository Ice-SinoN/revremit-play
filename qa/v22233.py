# ★v0.22.233 design 26-22 の3つ目：ナイトレイスの「動くたびに攻撃 +1」を N9 から「2回動くごとに +1」に。QA：夜の説明（NIGHTS[].add）を準備の画面で夜の名前のタップで出す。python qa/v22233.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{const o={};const up=n=>{newRunState("MT","YUKI",[],null,{night:n});startBattleState('wraith');const e=B.e,r=[];for(let i=0;i<4;i++){B.over=false;try{enemyStep()}catch(x){}r.push(e.atkUp)}return [r,e.gimTxt]};
    o.n8=up(8);o.n9=up(9);o.n11=up(11);
    newRunState("MT","YUKI",[],null,{night:9});startBattleState('van');o.van=[B.e.rageEvery||0,B.e.gimTxt||''];
    showNightInfo(9);o.m9=(document.querySelector('#modal')||{}).textContent||'';closeModal();
    showNightInfo(6);o.m6=(document.querySelector('#modal')||{}).textContent||'';closeModal();return o}""")
  R["v"]=v
  if v["n8"][0]!=[1,2,3,4] or "動くたびに" not in v["n8"][1]:R["ng"].append(["n8",v["n8"]])
  if v["n9"][0]!=[0,1,1,2] or "2回動くごとに" not in v["n9"][1]:R["ng"].append(["n9",v["n9"]])
  if v["n11"][0]!=[0,1,1,2]:R["ng"].append(["n11",v["n11"]])
  if v["van"][0]:R["ng"].append(["van",v["van"]])
  if "ナイトレイスの攻撃の上がりは2回に1回" not in v["m9"] or "NIGHT 9" not in v["m9"]:R["ng"].append(["m9",v["m9"]])
  if "エリートの体力と攻撃 +10%" not in v["m6"]:R["ng"].append(["m6",v["m6"]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
