# ★v0.22.279 KURO の立ち絵 v5b（4表情）：話の場面で KURO の行に4表情とも出て、絵が読めている（256×256・下は y251）。本物の KURO の場面（kuro_op）でも立ち絵が出る。python qa/v22279.py dist/x.html [shotdir]
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();shot=sys.argv[2] if len(sys.argv)>2 else None;R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  pg.evaluate("""()=>{qaSetProgress({slot:1,nightMax:11,tutorial:true});PRF().unlock.chars=CHAR_ORDER.slice();newRunState("MT","KURO",[],null,{night:1});
    TEXT.scenes.__qa_kuro={bg:"opening",lines:[["KURO","ふつう。","normal"],["KURO","にこっ♪","smile"],["KURO","……まじめ。","serious"],["KURO","えっ！","surprise"]]}}""")
  out={}
  for i,f in enumerate(["normal","smile","serious","surprise"]):
    if i==0:pg.evaluate("()=>showScene('__qa_kuro',()=>{})")
    else:pg.evaluate("()=>{S.sc.i=%d;sceneLine();renderScene()}"%i)
    pg.wait_for_timeout(350)
    r=pg.evaluate("""()=>{const w=document.querySelector('#ui .scbw'),im=w&&w.querySelector('img.bust');if(!w||!im)return null;const m=(w.dataset.f||'').match(/bust_kuro_(\\w+)\\.png/);
      return new Promise(res=>{const go=()=>res([m&&m[1],im.naturalWidth,im.naturalHeight,im.getBoundingClientRect().height|0]);if(im.complete)go();else{im.onload=go;im.onerror=go}})}""")
    out[f]=r
    if shot:pg.screenshot(path=f"{shot}/kuro_{f}.png")
    if not r or r[0]!=f or r[1]!=256 or r[2]!=256:R["ng"].append([f,r])
  pg.evaluate("()=>{S.sc=null;showScene('kuro_op',()=>{})}");pg.wait_for_timeout(300)
  n=0
  for k in range(40):
    has=pg.evaluate("()=>{const l=S.sc&&S.sc.sc.lines[S.sc.i];const w=document.querySelector('#ui .scbw'),g=document.querySelector('#ui .scbgw'),bgp=(g&&g.dataset.f)||'';if(/revremit_story_(opening_road(_[a-z]+)?|ending_[a-z]+|join_[a-z_]+)\\.png/.test(bgp))return 'cg';return l&&l[0]==='KURO'?!!(w&&/bust_kuro_/.test(w.dataset.f||'')&&w.querySelector('img.bust')):null}")
    if has=="cg":out["cg"]=out.get("cg",0)+1;continue_=True
    if has is True:n+=1
    if has is False:R["ng"].append(["kuro_op_line",k])
    if not pg.evaluate("()=>{if(!S.sc)return false;const s=S.sc;if(s.i>=s.sc.lines.length-1)return false;s.i++;sceneLine();renderScene();return true}"):break
  out["kuro_op_lines_with_bust"]=n
  if n==0:R["ng"].append(["kuro_op",0])
  R["v"]=out;b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
