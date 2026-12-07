# ★v0.22.313 ③ v3.40（ld 98）取りこみ：黒曜の伏矢 9（強化 13）・朔夜 22（強化 32）（LD 11-216・11-217）。ほかの奥義は v3.39 のまま。python qa/v22313.py <html>
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
W={"r_og_yumi":[9,13],"l_og_tsuki":[22,32],"r_og_koma":[13,19],"r_og_kime":[12,17],"l_og_yozora":[6,8],"ku_og_douke":[2,3]}
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("(K)=>{const o={};K.forEach(id=>o[id]=[CARDS[id].v,CARDS[id].vu]);o.d=[descOf({id:'r_og_yumi'},false),descOf({id:'l_og_tsuki'},true)];return o}",list(W))
  b.close()
R["v"]=v
for k,w in W.items():
  if v[k]!=w:R["ng"].append([k,v[k]])
if "×9" not in v["d"][0] or "32" not in v["d"][1]:R["ng"].append(["desc",v["d"]])
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
