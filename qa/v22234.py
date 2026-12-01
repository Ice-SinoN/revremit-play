# ★v0.22.234 design 26-25 の6：ボスの体力 ×1.15（N9 から）を外す。QA：チューンの上限の知らせを出したらセーブにも書く（中断→再開で2回出ない）。python qa/v22234.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{const o={},rowOf=a=>G.map.findIndex(r=>r[0].a===a);
    o.bm=[5,8,9,11].map(n=>nightRules(n).bossMul);
    const hp=n=>{newRunState("MT","YUKI",[],null,{night:n});startBattleState('boss1');return B.e.maxhp};o.hp=[hp(8),hp(9)];
    o.add9=NIGHTS[8].add;
    newRunState("MT","YUKI",[],null,{night:5});G.row=rowOf(3);saveRun({s:'map'});o.s0=SAVE.cur.run.G.tuneCapN||5;showMap();return o}""")
  pg.wait_for_timeout(1500)
  v["s1"]=pg.evaluate("()=>[G.tuneCapN,SAVE.cur.run.G.tuneCapN,(JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>/save|rr/i.test(k))||'x')||'null')||{})&&1]")
  R["v"]=v
  if v["bm"]!=[1,1,1,1]:R["ng"].append(["bossMul",v["bm"]])
  if "ボスの体力" in v["add9"]:R["ng"].append(["add9",v["add9"]])
  if v["s0"]!=5 or v["s1"][0]!=6 or v["s1"][1]!=6:R["ng"].append(["save",v["s0"],v["s1"]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
