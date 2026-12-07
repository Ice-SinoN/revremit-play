# ★v0.22.310 MOMO・HINA の戦闘のシート（緑の点を消した版・AD OK・受け渡し 1796623265-9f95）。json はそのまま。python qa/v22310.py <html>
import sys,json,pathlib,hashlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
root=pathlib.Path(__file__).resolve().parent.parent
for c,h in [("HINA","387cd4983ce5"),("MOMO","f8d30c4a86d1")]:
  if hashlib.sha256((root/f"assets/c2/characters/{c}/c2/revremit_chr_{c}_c2_sheet.png").read_bytes()).hexdigest()[:12]!=h:R["ng"].append(["sha",c])
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""async()=>{await ensureSpr(["HINA","MOMO"]);const o={};for(const c of ["HINA","MOMO"]){const S=SPR[c];let g=0;
    for(const f of S.frames){const x=f.getContext?f.getContext("2d"):null;if(!x)continue;const d=x.getImageData(0,0,f.width,f.height).data;for(let i=0;i<d.length;i+=4)if(d[i+3]&&d[i+1]>200&&d[i]<80&&d[i+2]<80)g++}
    o[c]={n:S.frames.length,tags:Object.keys(S.tags||{}).length,g}}return o}""")
  b.close()
R["v"]=v
for c in ["HINA","MOMO"]:
  if v[c]["n"]<30 or v[c]["g"]:R["ng"].append([c,v[c]])
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
