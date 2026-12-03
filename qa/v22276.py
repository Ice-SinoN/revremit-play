# ★v0.22.276 BUG-82：デッキの画面のキャラの決まりの札（カードを選ぶ前）で、文字の大きさが効いたあとに入りきらないときも「▼ つづき」が出る（文字 小中大 × 667・1280 × KURO・LUNA・YUKI）。python qa/v22276.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch()
  for vw,vh in [(667,375),(1280,720)]:
    pg=b.new_page(viewport={"width":vw,"height":vh});pg.on("pageerror",lambda e:errs.append(str(e)));pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
    pg.evaluate("()=>{qaSetProgress({slot:1,nightMax:11,tutorial:true});PRF().unlock.chars=CHAR_ORDER.slice()}")
    out={}
    for fz in ["s","m","l"]:
      for ch in ["KURO","LUNA","YUKI","RIN","HINA"]:
        pg.evaluate("([fz,ch])=>{OPTS.fsz=fz;try{saveOpts&&saveOpts()}catch(e){};PRF().char=ch;G=null;setScreen('title');showDeck()}",[fz,ch])
        pg.wait_for_timeout(350)
        r=pg.evaluate("()=>{const D=document.querySelector('.dkdet'),M=document.querySelector('.dkmore');return [D.scrollHeight,D.clientHeight,!!(M&&M.classList.contains('on')),parseFloat(getComputedStyle(D.querySelector('.small')).fontSize),curChar()]}")
        out[fz+ch]=r
        over=r[0]>r[1]+2
        if over!=r[2] or r[4]!=ch:R["ng"].append([vw,fz,ch,r])
    R[str(vw)]=out;pg.close()
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
