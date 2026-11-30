# ★v0.22.209 新しい絵（受け渡し 1796001150-06d8）：高速の敵7・零号の3つの形・高速の背景と地図・扇カード18・話の絵2。python qa/v22209.py <html>
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""async()=>{const ks=["hw_trailer","hw_booster","hw_shadow","hw_lane","hw_long","hw_boss","hw_boss_p2","zero","zero_f2","zero_f3"];
   await ensureSpr(ks);const spr=ks.filter(k=>!(SPR[k]&&!SPR[k].proc));
   const og=["kaede_guren","kaede_haisui","kaede_sotosen","kuro_denno","kuro_douke","kuro_kodou","luna_hoshi","luna_tsuki","luna_yozora","mio_kaigan","mio_kaiseki","mio_saiteki","rin_kime","rin_koma","rin_yumi","sora_kyouon","sora_waon","sora_yoin"].filter(k=>!artHave(CARD_ART("ougi_"+k)));
   const bg=["","dawn_","fog_","rain_","snow_"].map(w=>`assets/c2/bg/c2/revremit_bg_highway_${w}base.png`).concat(["assets/c2/map/c2/revremit_map_bg_highway.png","assets/c2/ui/c2/revremit_ui_title_another_kuro.png","assets/c2/ui/c2/revremit_ui_title_another_kuro@2x.png"]).filter(p=>!artHave(p));
   const st=[storyBg("hw_boss_after|fx:win"),storyBg("zero_cg|boss3_after|fx:win")];
   const a=Object.assign({},A.E);A.E.set="zero";phaseArt({k:"phase",pal:"f_zero3"});const z3=[A.E.set,A.E.pal];phaseArt({k:"phase",pal:"f_zero9"});Object.assign(A.E,a);
   return {spr,og,bg,st,z3,area:AREA_BG.highway,stage:typeof STAGE_C2!=="undefined"}}""")
  R.update(v)
  if v["spr"] or v["og"] or v["bg"]:R["ng"].append("missing")
  if "highway_boss_after" not in v["st"][0] or "zero_cg" not in v["st"][1]:R["ng"].append(["story",v["st"]])
  if v["z3"]!=["zero_f3",None]:R["ng"].append(["zero",v["z3"]])
  if v["area"]!="highway":R["ng"].append(["area",v["area"]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
