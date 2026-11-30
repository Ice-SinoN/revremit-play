# ★v0.22.208 ③v2.6 ld 71：RIN の弓の倍率の表 +50（25/50/75/100/100）・決まりの文を数で埋める。python qa/v22208.py <html>
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("()=>[CHARS.RIN.rule.bowPct,CHARS.RIN.ruleTxt||'']")
  R["rin"]=v
  if v[0]!=[25,50,75,100,100] or "+100%" not in v[1] or "{" in v[1]:R["ng"].append(["rin",v])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
