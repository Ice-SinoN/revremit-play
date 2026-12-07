# ★v0.22.314 ③ v3.45（ld 102）取りこみ＝v3.41〜v3.45：奥義を上げる4枚の最後の1段と金冠成駒（design 26-65・26-67・LD 11-217／11-218・text-add 85章）。python qa/v22314.py <html>
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
W={"r_og_kime":[16,23,122,168],"l_og_yozora":[8,10,138,183],"mi_og_kaigan":[9,12,91,122],"ku_og_kodou":[30,46,None,None],"r_og_koma":[9,14,None,None],"r_og_yumi":[9,13,None,None],"l_og_tsuki":[22,32,None,None]}
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""(K)=>{const o={};K.forEach(id=>{const c=CARDS[id];o[id]=[c.v,c.vu,c.k??null,c.ku??null]});o.j=[CARDS.r_og_koma.j,CARDS.r_og_koma.ju,(window.A3||window.ALLY3||{}).T4?.komaOgT];
    o.d=descOf({id:'r_og_koma'},false);o.du=descOf({id:'r_og_koma'},true);o.op=typeof OPS!=="undefined"&&typeof OPS.ogKomaN==="function";return o}""",list(W))
  b.close()
R["v"]=v
for k,w in W.items():
  if v[k]!=w:R["ng"].append([k,v[k]])
if v["d"]!="場の駒をクイーンにする（あと 1 番、残る）。駒の段 ×9 ダメージ。" or "×14" not in v["du"]:R["ng"].append(["koma text",v["d"],v["du"]])
if v["j"][:2]!=[1,1] or not v["op"]:R["ng"].append(["koma j",v["j"],v["op"]])
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
