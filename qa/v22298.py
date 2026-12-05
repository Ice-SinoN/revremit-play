# ★v0.22.298 ③ v3.35：背水の火（f_k_haisuinohi）の1発 18 → 8（強化 27 → 12）。ほかの数・文・fx は v3.28 のまま。打ったときのダメージ＝8＋失った耐久の半分（30まで）、半分以下なら ×1.5。
#  フレーバー（盤の外・終夜楽章）は①と③で同じ文。python qa/v22298.py <html>
import sys,json,pathlib,re
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{const c=CARDS.f_k_haisuinohi,o={v:c.v,vu:c.vu,d:c.d,fx:JSON.stringify(c.fx),fl:[cdxFlav('r_dig1'),cdxFlav('s_nt2')]};
    const play=(hp)=>{newRunState("MT","KAEDE",[],null,{night:3});startBattleState("van");B.e.hp=B.e.maxhp=999;B.e.block=0;B.gas=9;B.rpm=1000;B.gear=0;G.hp=hp;B.hand=[inst("f_k_haisuinohi")];const h0=B.e.hp;doPlay(0,true);return h0-B.e.hp};
    newRunState("MT","KAEDE",[],null,{night:3});o.mx=G.maxhp;o.full=play(o.mx);o.half=play(Math.floor(o.mx/2));return o}""")
  b.close()
R["v"]=v
if (v["v"],v["vu"])!=(8,12):R["ng"].append(["v",v["v"],v["vu"]])
if v["d"]!="{v}＋失ったエンジン耐久の半分（30まで）。耐久が半分以下なら ×1.5。":R["ng"].append(["d",v["d"]])
if "fzHaisui2" not in v["fx"]:R["ng"].append(["fx",v["fx"]])
if not (0<v["full"]<v["half"]):R["ng"].append(["play",v["full"],v["half"]])
strip=lambda s:re.sub(r"<br>|\n","",s or "")
if strip(v["fl"][0])!="駒は、盤に残したまま。手は、外から打つものよ。" or strip(v["fl"][1])!="夜どおし鳴らした音は、朝まで、鳴りやまない。":R["ng"].append(["flav",v["fl"]])
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
