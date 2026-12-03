# ★v0.22.207 audio v0.42・BUG-74（スタッフロールの途中で閉じて続きから＝リザルトから）。python qa/v22207.py <html>
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":1280,"height":720});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  q=pg.evaluate
  q("()=>{qaSetProgress({slot:1,nightMax:11,tutorial:true,chars:['HINA','MOMO','NANA','SORA','KAEDE','RIN','LUNA','KURO','MIO']});OPTS.banter=false}")
  a=q("()=>[AUDIO.VERSION,AUDIO.cue('highway_boss_pre',0)]")
  R["audio"]=a
  if not (a and a[1] is True and tuple(int(x) for x in str(a[0]).split("."))>=(0,42)):R["ng"].append(["audio",a])  # ★v0.22.286 audio v0.51：0.42 から上なら OK
  r=q("""async()=>{PRF().char='YUKI';qaNewRun({mode:'MT',night:11});G.zeroDone=1;showScene('zero_ed',()=>{});await new Promise(r=>setTimeout(r,600));
    const st=(loadRun()||{}).stage;continueRun();await new Promise(r=>setTimeout(r,1500));return [st&&st.s,window.SCREEN]}""")
  R["74"]=r
  if r[0]!="zdone" or r[1]!="result":R["ng"].append(["BUG-74",r])
  pg.close();b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
