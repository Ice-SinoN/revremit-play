# ★v0.22.217（v0.22.220：1ファイルの版で読めない絵 0・③の partsOK） ③のカード・話の絵を「読んでみる」ときの 404（QA の気になる）：ART_HAVE にない絵は読みに行かない。python qa/v22217.py <html>
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[];bad=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();pg.on("pageerror",lambda e:errs.append(str(e)));pg.on("requestfailed",lambda r:bad.append(r.url.split('/')[-1]))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000);pg.wait_for_timeout(4000)
  v=pg.evaluate("()=>[ALLY3.cardArt.length,ALLY3.storyArt.length,descOf('k_dig1'),!!ALLY3.partsOK]")
  R["v"]=v;R["bad"]=bad[:5]
  cards=[x for x in bad if "card_art" in x or "story_" in x]
  if cards:R["ng"].append(["404",cards[:5]])
  if "次のアタック +4" not in v[2]:R["ng"].append(["text86",v[2]])
  if "proto" in sys.argv[1] and (bad or not v[3]):R["ng"].append(["v22220 1ファイルの版の絵（embedfix）",bad[:5],v[3]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
