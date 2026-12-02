# ★v0.22.257 ③ v3.16＝ld 82：SORA の AT は最高ギアのまま始まる番（最初の番はのぞく）に白の音符 +1・MT は変わらない。text 71章（決まりの文・戦闘の記録）。python qa/v22257.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{const o={step:ALLY3.LD.step};const t=(mode,top,first)=>{newRunState(mode,"SORA",[],null,{night:8});startBattleState('van');B.e.hp=99999;B.staff=[];B.gear=top?car().gears-1:1;B.rpm=5500;const L0=B.log.length;startPlayerTurn(!!first);return [B.staff.filter(x=>x==="w").length,B.log.slice(L0).filter(x=>/白の音符/.test(String(x)))]};
    o.at=t("AT",1);o.atLow=t("AT",0);o.mt=t("MT",1);
    PRF().lastMode="AT";o.rAT=ruleTxtOf("SORA");PRF().lastMode="MT";o.rMT=ruleTxtOf("SORA");return o}""")
  R["v"]=v
  if v["step"]<82:R["ng"].append(["step",v["step"]])
  if v["at"][0]<1 or v["at"][1]!=["最高ギアの番：白の音符 +1"]:R["ng"].append(["at",v["at"]])
  if v["atLow"][1] or v["mt"][1]:R["ng"].append(["other",v["atLow"],v["mt"]])
  if "（パーフェクトは +3）・AT：最高ギアのまま始まる番は、白の音符 +1" not in v["rAT"] or "最高ギア" in v["rMT"]:R["ng"].append(["rule",v["rAT"],v["rMT"]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
