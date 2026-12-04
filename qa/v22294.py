# ★v0.22.294 design 26-62：①NIGHT_HP N5 1.42・N6 1.38（夜の説明も）②ZERO 前の回復を子ごとに（CHAR_ZERO_HEAL＝MIO 0.40・ほか 0.30・ボットも同じ表）
#  ③③ v3.33 の11枚の数と文（ld 90〜92）④text-add 80章：逆漕ぎの文（グリッチ +1 は打ったとき1回）・月下の成りのフレーバー「ふたつ上へ」。python qa/v22294.py <html>
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[];root=pathlib.Path(__file__).resolve().parent.parent
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{const o={hp:[1,2,3,4,5,6,7,8,9,10,11].map(n=>NIGHT_HP[n]),add:[4,5].map(i=>NIGHTS[i].add),heal:{}};
    const s0=startBattleState;
    for(const ch of CHAR_ORDER){newRunState(ch==="MIO"?"AT":"MT",ch,[],null,{night:11});G.hp=1;let got=null;window.startBattleState=function(k){got=G.hp;return s0.apply(this,arguments)};FARM.on=true;try{zeroLink()}catch(e){o.err=String(e)}window.startBattleState=s0;FARM.on=false;o.heal[ch]=[got-1,G.maxhp]}
    const C=id=>{const c=CARDS[id]||{};return{d:c.d,v:c.v,vu:c.vu,gas:c.gas,hr:c.hr,fx:JSON.stringify(c.fx),lp:c.lp,flav:typeof cdxFlav==="function"?cdxFlav(id):c.flav}};
    o.c={};["f_r_itteseki","l_nt2","r_nt1","f_mi_souteinai","ku_nt1","r_nt2","mi_dig2","f_ku_nimaijita","ku_dig1","f_s_rendahaku","mi_dig1"].forEach(id=>o.c[id]=C(id));
    const A3x=globalThis.ALLY3;o.dg=A3x&&A3x.T4?A3x.T4.dgGearsAdd:null;return o}""")
  R["v"]={k:v[k] for k in ("hp","add","heal","dg")}
  if v["hp"]!=[0.8,1.2,1.25,1.3,1.42,1.38,1.5,1.65,1.75,1.85,1.45]:R["ng"].append(["hp",v["hp"]])
  if not v["add"][0].startswith("敵の体力 ×1.42") or not v["add"][1].startswith("敵の体力 ×1.38"):R["ng"].append(["add",v["add"]])
  for ch,(h,mx) in v["heal"].items():
    import math;w=math.floor(mx*(0.40 if ch=="MIO" else 0.30)+0.5)
    if h!=w:R["ng"].append(["heal",ch,h,w,mx])
  c=v["c"];chk=[
   ("f_r_itteseki",c["f_r_itteseki"]["gas"]==1),
   ("l_nt2",'"ntShapesK","v",8' in c["l_nt2"]["fx"] and "数 ×8" in c["l_nt2"]["d"]),
   ("r_nt1",c["r_nt1"]["d"]=="弓・{v} ダメージを2回。" and not c["r_nt1"]["lp"] and "ntBow2n" in c["r_nt1"]["fx"]),
   ("f_mi_souteinai",(c["f_mi_souteinai"]["v"],c["f_mi_souteinai"]["vu"])==(4,6)),
   ("ku_nt1",c["ku_nt1"]["hr"]==-15 and "心拍 −15" in c["ku_nt1"]["d"]),
   ("r_nt2",'"ntPromoteN",2' in c["r_nt2"]["fx"] and c["r_nt2"]["gas"]==0 and "2段上げる" in c["r_nt2"]["d"] and "ふたつ上へ" in (c["r_nt2"]["flav"] or "") and "ひとつ" not in (c["r_nt2"]["flav"] or "")),
   ("mi_dig2",(c["mi_dig2"]["v"],c["mi_dig2"]["vu"])==(3,5)),
   ("f_ku_nimaijita","グリッチ +2" in c["f_ku_nimaijita"]["d"] and '"kGl",2' in c["f_ku_nimaijita"]["fx"]),
   ("ku_dig1",c["ku_dig1"]["d"]=="心拍 −50・グリッチ +1。この番のアタックは、心拍の帯 ×1.0。" and '"kGl",1' in c["ku_dig1"]["fx"]),
   ("f_s_rendahaku",(c["f_s_rendahaku"]["v"],c["f_s_rendahaku"]["vu"])==(5,8)),
   ("mi_dig1","倍率 +0.4" in c["mi_dig1"]["d"] and v["dg"]==0.4)]
  for k,ok in chk:
    if not ok:R["ng"].append(["card",k,c[k]])
  b.close()
bp=(root/"qa/beta-policy.js").read_text()
if "charZeroHeal(G.char,0.30)" not in bp:R["ng"].append(["bot_heal"])
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
