# ★v0.22.224 BUG-77：セーブを開いて仲間が足される話のとき、タイトルの「設定」「図鑑」が話の上に残らない。python qa/v22224.py <html>
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000);pg.wait_for_timeout(1500)
  v=pg.evaluate("()=>{const u=PRF().unlock;u.nightMax=Math.max(4,u.nightMax||0);u.chars=(u.chars||['YUKI']).filter(c=>c!=='SORA');showTitle();return [SCREEN,document.querySelectorAll('#ui .optT,#ui .cdxBtn').length]}")
  pg.wait_for_timeout(800);v.append(pg.evaluate("()=>[SCREEN,document.querySelectorAll('#ui .optT,#ui .cdxBtn').length]"))
  for i in range(12):
    if pg.evaluate("()=>SCREEN")=="title":break
    pg.evaluate("()=>{try{sceneEnd()}catch(e){}}");pg.wait_for_timeout(400)
  v.append(pg.evaluate("()=>[SCREEN,document.querySelectorAll('#ui .optT,#ui .cdxBtn').length,charsOpen().includes('SORA')]"))
  R["v"]=v
  if v[0]!="scene" or v[2][1]!=0 or v[3][0]!="title" or v[3][1]!=2:R["ng"].append(["btn",v])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
