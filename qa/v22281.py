# ★v0.22.281 キャラ選びの KURO の顔（v5b から作った 52×52）：顔の部品の絵として出て、ほかの9人と大きさ・位置がそろう（854・667）。python qa/v22281.py dist/x.html [shotdir]
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();shot=sys.argv[2] if len(sys.argv)>2 else None;R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch()
  for vw,vh in [(854,480),(667,375)]:
    pg=b.new_page(viewport={"width":vw,"height":vh});pg.on("pageerror",lambda e:errs.append(str(e)));pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
    pg.evaluate("()=>{qaSetProgress({slot:1,nightMax:11,tutorial:true});PRF().unlock.chars=CHAR_ORDER.slice();showCharSel()}");pg.wait_for_timeout(600)
    v=pg.evaluate("""()=>{const o={};document.querySelectorAll('#ui .csface').forEach(e=>{const card=e.closest('[data-ch],[onclick]');const r=e.getBoundingClientRect();const src=e.getAttribute('src')||'';
      const m=(e.dataset.ch||(card&&card.dataset&&card.dataset.ch)||((card&&card.getAttribute('onclick')||'').match(/'([A-Z]+)'/)||[])[1]||src);o[m]=[e.tagName,Math.round(r.width),Math.round(r.height),e.naturalWidth||0,e.complete!==false]});return o}""")
    R[str(vw)]=v
    if shot:pg.screenshot(path=f"{shot}/charsel_{vw}.png")
    sizes={(x[1],x[2]) for x in v.values()}
    tags={x[0] for x in v.values()}
    if len(v)<10 or len(sizes)!=1 or tags!={"IMG"} or any(x[3]!=52 for x in v.values()):R["ng"].append([vw,v])
    pg.close()
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
