# ★v0.22.312 ③ v3.39（ld 97）取りこみ：奥義を上げる6枚と夜宴道化（design 26-65／26-66・LD 11-215）・文2枚（シナリオ 84章）。python qa/v22312.py <html>
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
W={"s_og_kyouon":[5,7,74,110],"r_og_kime":[16,23,122,168],"l_og_yozora":[8,10,138,183],"mi_og_kaigan":[9,12,91,122],"ku_og_kodou":[30,46,None,None],"ku_og_denno":[7,9,69,92],"ku_og_douke":[2,3,3,5]}  # ★v0.22.314 ③ v3.45 の数
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""(K)=>{newRunState('MT','KURO',[],null,{night:3});const o={};K.forEach(id=>{const c=CARDS[id];o[id]=[c.v,c.vu,c.k??null,c.ku??null]});
    o.d0=descOf({id:'ku_og_douke'},false);o.d1=descOf({id:'ku_og_douke'},true);o.ch=descOf({id:'f_ku_akaikusariwana'},false);o.old=[CARDS.r_og_yumi.v,CARDS.r_og_koma.v,CARDS.l_og_tsuki.v];return o}""",list(W))
  b.close()
R["v"]=v
for k,w in W.items():
  if v[k]!=w:R["ng"].append([k,v[k]])
if not v["d0"].startswith("グリッチ +3。") or not v["d1"].startswith("グリッチ +5。"):R["ng"].append(["douke",v["d0"],v["d1"]])
if not v["ch"].startswith("グリッチ 3 以上：") or "×1.7。" not in v["ch"]:R["ng"].append(["chain",v["ch"]])
if v["old"]!=[9,9,22]:R["ng"].append(["v3.40 の数",v["old"]])  # ★v0.22.313
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
