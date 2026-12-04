# ★v0.22.261 design 26-39：N8 から「戦闘のお金 ×0.8」をやめる（はじめのお金 0 は残す）・70章の文。python qa/v22261.py <html>
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>({gm:[1,5,7,8,9,11].map(n=>nightRules(n).goldMul),m0:[7,8,11].map(n=>nightRules(n).money0),
    add8:NIGHTS.find(x=>x.n===8).add,c8:TEXT.ui.night_carry_8,c80:NIGHT_CARRY0["8"],
    any:JSON.stringify(NIGHTS)+JSON.stringify(TEXT.ui)})""")
  R["v"]={k:v[k] for k in v if k!="any"}
  if v["gm"]!=[1]*6:R["ng"].append(["goldMul",v["gm"]])
  if v["m0"]!=[None,0,0]:R["ng"].append(["money0",v["m0"]])
  if v["add8"]!="敵の体力 ×1.65・はじめのお金 0":R["ng"].append(["add8",v["add8"]])
  if v["c8"]!="NIGHT 8：はじめのお金 0" or v["c80"]!=v["c8"]:R["ng"].append(["carry8",v["c8"],v["c80"]])
  if "戦闘のお金" in v["any"] or "お金が少ない" in v["any"]:R["ng"].append(["old text"])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
