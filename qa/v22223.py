# ★v0.22.223 ③の6人のカードの絵 180枚（受け渡し 1796083588-a4ec）：③の6人のカード（奥義は og のキー）で絵のないものが 0。python qa/v22223.py <html>
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000);pg.wait_for_timeout(2500)
  v=pg.evaluate("""()=>{const ch=["SORA","KAEDE","RIN","LUNA","MIO","KURO"];const own=Object.keys(CARDS).filter(id=>ch.includes(CARDS[id].own)&&!CARDS[id].gen&&CARDS[id].r!=="SK");
    const miss=own.filter(id=>!cardArtTag(id));return [own.length,miss]}""")
  R["v"]=v
  if v[0]<150 or v[1]:R["ng"].append(["miss",v[1][:10]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
