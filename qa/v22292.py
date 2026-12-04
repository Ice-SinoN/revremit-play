# ★v0.22.292 design 26-57：N11 の NIGHT_HP 1.45・ZERO 前の回復 30%（zero.js HEAL・ボットも）・text-add 79章 N1 の夜の説明。python qa/v22292.py <html>
import sys,json,pathlib,re
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[];root=pathlib.Path(__file__).resolve().parent.parent
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""async()=>{const o={};o.hp=[10,11].map(n=>NIGHT_HP[n]);o.rule11=nightRules(11).hpMul;o.add1=NIGHTS[0].add;o.add11=NIGHTS[10].add;o.f1=TEXT.ui.night_face_1_d;
    newRunState("MT","YUKI",[],null,{night:11});G.hp=10;const mx=G.maxhp;window.__zs=0;const zs=window.zeroStart;FARM.on=true;const s0=startBattleState,e0=enterBattle;let got=null;
    window.startBattleState=function(k){got=G.hp;return s0.apply(this,arguments)};try{zeroLink()}catch(e){o.err=String(e)}window.startBattleState=s0;FARM.on=false;
    o.heal=got-10;o.want=Math.round(mx*0.30);o.mx=mx;return o}""")
  R["v"]=v
  if v["hp"]!=[1.85,1.45] or v["rule11"]!=1.45:R["ng"].append(["hp",v["hp"],v["rule11"]])
  if v["add1"]!="敵の体力 ×0.8・はじめの夜（足される決まりは、まだない）・ブローなし":R["ng"].append(["add1",v["add1"]])
  if not v["add11"].startswith("敵の体力 ×1.45・"):R["ng"].append(["add11",v["add11"]])
  if v["f1"]!="はじめの夜。足される決まりは、まだない。":R["ng"].append(["f1",v["f1"]])
  if v.get("heal")!=v["want"]:R["ng"].append(["heal",v])
  b.close()
bp=(root/"qa/beta-policy.js").read_text()
if ("G.maxhp*0.30" not in bp and "charZeroHeal(G.char,0.30)" not in bp) or "G.maxhp*0.15" in bp:R["ng"].append(["bot_heal"])
z=(root/"js/zero.js").read_text()
if "回復 15%" in z.split("\n")[3]:R["ng"].append(["zero_comment"])
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
