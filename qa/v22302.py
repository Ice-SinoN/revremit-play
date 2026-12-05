# ★v0.22.302 AN-2 KURO アナザーの走る流れ（design 27-5・27-7・text-add 58・62・82章）。python qa/v22302.py <html>
#  ①開く前：タイトルに札なし・図鑑のイラストに another_ なし ②本編の全クリアで10人そろう → 「開いたもの」の行（解放：ANOTHER：KURO が開いた）
#  ③タイトルの最初の1回：58-1 の知らせ → 札が光って NEW・2回目から光らない ④前のセーブ（10人そろっている・印なし）はタイトルで開く／9人なら開かない
#  ⑤札 → 確かめの小窓 → A1〜A3 の画面（3行・はじめから3つとも選べる）→ 準備（夜の行が A・チケットの行なし）→ 走る → KURO・自転車・ANOTHER の顔
#  ⑥リザルト：曲 result_another_kuro・clear／best の行・本編の印は増えない ⑦図鑑：開いたら「ANOTHER：KURO」の段 ⑧つづきからの札
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
TEN=["YUKI","HINA","MOMO","NANA","SORA","KAEDE","RIN","LUNA","MIO","KURO"]
SETUP="""(n)=>{const p=PRF();p.clearRec={};const r=clearRecOf(p);%s.slice(0,n).forEach(c=>{const m=c==="KURO"?"BIKE":c==="MIO"?"CVT":"MT";(r[c+"|"+m]=r[c+"|"+m]||[]).push(10)});
  p.tutorial=1;p.unlock.nightMax=10;%s.forEach(c=>{if(!p.unlock.chars.includes(c))p.unlock.chars.push(c)});delete p.another;S.anUnlockShown=0;S.anGlow=0;SAVE.auto();return 1}"""%(json.dumps(TEN),json.dumps(TEN))
def skip_scene(pg):
  for i in range(10):
    if pg.evaluate("window.SCREEN")!="scene":return
    pg.evaluate("()=>{const s=[...document.querySelectorAll('button')].find(b=>b.textContent.includes('とばす'));if(s)s.click();else document.querySelector('#ui').click()}");pg.wait_for_timeout(300)
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  o={}
  # ① 開く前
  pg.evaluate(SETUP,9);pg.evaluate("()=>showTitle()");pg.wait_for_timeout(200)
  o["pre"]=pg.evaluate("()=>({scr:SCREEN,tag:!!document.querySelector('#ui .anTag'),img:cdxImgs().filter(x=>/^another_/.test(x.id)).length,open:anotherOpen()})")
  # ② 本編の全クリアで10人目 → 開いたもの
  o["unlock"]=pg.evaluate("""()=>{newRunState("BIKE","KURO",[],null,{night:10});G.st.bosses=3;S.runEndG=null;S.runGot=null;runEnd(true,"A");const k=PRF().another&&PRF().another.kuro;
    return{got:(S.runGot||[]).filter(t=>/ANOTHER/.test(t)),open:k&&k.open,seen:k&&k.seen,jingle:S.anJingle}}""")
  # ③ タイトルの最初の1回
  pg.evaluate("()=>{G=null;B=null;showTitle()}");pg.wait_for_timeout(300)
  o["first"]=pg.evaluate("()=>({scr:SCREEN,seen:PRF().another.kuro.seen})")
  skip_scene(pg);pg.wait_for_timeout(300)
  o["glow"]=pg.evaluate("()=>({scr:SCREEN,tag:!!document.querySelector('#ui .anTag'),glow:!!document.querySelector('#ui .anTag.glow'),nw:(document.querySelector('#ui .anTag .anNew')||{}).textContent||'',tx:(document.querySelector('#ui .anTag .anTx')||{}).textContent||''})")
  pg.evaluate("()=>showTitle()");pg.wait_for_timeout(200)
  o["second"]=pg.evaluate("()=>({scr:SCREEN,tag:!!document.querySelector('#ui .anTag'),glow:!!document.querySelector('#ui .anTag.glow')})")
  o["dex"]=pg.evaluate("()=>cdxImgs().filter(x=>/^another_/.test(x.id)).map(x=>[x.id,x.g])")
  # ④ 前のセーブ：10人そろっていて印なし → タイトルで開く／9人 → 開かない
  pg.evaluate(SETUP,10);pg.evaluate("()=>showTitle()");pg.wait_for_timeout(300)
  o["old10"]=pg.evaluate("()=>({scr:SCREEN,open:anotherOpen()})");skip_scene(pg)
  pg.evaluate(SETUP,9);pg.evaluate("()=>showTitle()");pg.wait_for_timeout(200)
  o["old9"]=pg.evaluate("()=>({scr:SCREEN,open:anotherOpen(),tag:!!document.querySelector('#ui .anTag')})")
  # ⑤ 札 → 小窓 → 選ぶ画面 → 準備 → 走る
  pg.evaluate(SETUP,10);pg.evaluate("()=>{anotherCheck();PRF().another.kuro.seen=1;PRF().char='YUKI';showTitle()}");pg.wait_for_timeout(200)
  pg.click("#ui .anTag");pg.wait_for_timeout(200)
  o["cf"]=pg.evaluate("()=>({h:(document.querySelector('#modal .h')||{}).textContent,btn:[...document.querySelectorAll('#modal button')].map(b=>b.textContent)})")
  pg.evaluate("()=>[...document.querySelectorAll('#modal button')].find(b=>b.textContent==='始める').click()");pg.wait_for_timeout(300)
  o["sel"]=pg.evaluate("()=>({scr:SCREEN,rows:[...document.querySelectorAll('#ui .anRow')].map(r=>r.querySelector('.anL').textContent),dis:[...document.querySelectorAll('#ui .anRow')].filter(r=>r.disabled).length,ch:PRF().char})")
  pg.evaluate("()=>document.querySelectorAll('#ui .anRow')[1].click()");pg.wait_for_timeout(300)
  o["ready"]=pg.evaluate("()=>({scr:SCREEN,an:S.flow&&S.flow.another,rdn:(document.querySelector('#ui .rdn')||{}).textContent,tk:!!document.querySelector('#ui .rdtk'),mode:S.flow&&S.flow.mode})")
  pg.evaluate("()=>anotherReadyNight(1)");o["ready2"]=pg.evaluate("()=>(document.querySelector('#ui .rdn')||{}).textContent")
  pg.evaluate("()=>readyGo()")
  ok=True
  try:pg.wait_for_function("typeof G!=='undefined'&&G&&G.another==='A3'",timeout=15000)
  except Exception:ok=False
  for i in range(40):
    sc=pg.evaluate("window.SCREEN")
    if sc=="map":break
    if sc=="scene":skip_scene(pg)
    else:pg.mouse.click(427,300)
    pg.wait_for_timeout(300)
  o["run"]=pg.evaluate("()=>({ok:%s,scr:SCREEN,an:G&&G.another,ch:G&&G.char,mode:G&&G.mode,night:G&&G.night,face:(nightFace(G.night)||{}).n,areas:AREAS.map(a=>a.key),lab:loadRun()?runLabel(loadRun()):null})"%("true" if ok else "false"))
  # ⑥ リザルト
  o["res"]=pg.evaluate("""()=>{const p=PRF(),cr=JSON.stringify(p.clearRec),nm=p.unlock.nightMax;const ids=[];const a0=AUDIO.bgm;AUDIO.bgm=function(id){ids.push(id);return a0.apply(this,arguments)};
    try{SND.bgm("result")}finally{AUDIO.bgm=a0}G.st.bosses=3;S.runEndG=null;runEnd(true,"SS");
    return{bgm:ids,got:(S.runGot||[]).slice(0,3),clear:p.another.kuro.clear,best:p.another.kuro.best,cr:JSON.stringify(p.clearRec)===cr,nm:p.unlock.nightMax===nm}}""")
  b.close()
R["o"]=o
if o["pre"]["tag"] or o["pre"]["img"] or o["pre"]["open"]:R["ng"].append(["pre",o["pre"]])
u=o["unlock"]
if u["got"]!=["解放：ANOTHER：KURO が開いた"] or u["open"]!=1 or u["seen"]!=0 or not u["jingle"]:R["ng"].append(["unlock",u])
if o["first"]["scr"]!="scene" or o["first"]["seen"]!=1:R["ng"].append(["first",o["first"]])
g=o["glow"]
if g["scr"]!="title" or not g["tag"] or not g["glow"] or g["nw"]!="NEW" or g["tx"]!="ANOTHER：KURO":R["ng"].append(["glow",g])
if not o["second"]["tag"] or o["second"]["glow"]:R["ng"].append(["second",o["second"]])
if sorted(x[0] for x in o["dex"])!=["another_cg1","another_cg2","another_cg3"] or any(x[1]!="ANOTHER：KURO" for x in o["dex"]):R["ng"].append(["dex",o["dex"]])
if o["old10"]["scr"]!="scene" or not o["old10"]["open"]:R["ng"].append(["old10",o["old10"]])
if o["old9"]["open"] or o["old9"]["tag"]:R["ng"].append(["old9",o["old9"]])
if o["cf"]["h"]!="ANOTHER：KURO を始めますか？" or "始める" not in o["cf"]["btn"] or "もどる" not in o["cf"]["btn"]:R["ng"].append(["cf",o["cf"]])
s=o["sel"]
if s["scr"]!="runok" or s["rows"]!=["夜 A1「朝の端」","夜 A2「裏の夜」","夜 A3「3行目」"] or s["dis"] or s["ch"]!="KURO":R["ng"].append(["sel",s])
r=o["ready"]
if r["an"]!="A2" or r["rdn"]!="夜 A2「裏の夜」" or r["tk"] or r["mode"]!="BIKE":R["ng"].append(["ready",r])
if o["ready2"]!="夜 A3「3行目」":R["ng"].append(["ready2",o["ready2"]])
x=o["run"]
if not x["ok"] or x["scr"]!="map" or x["an"]!="A3" or x["ch"]!="KURO" or x["mode"]!="MT" or x["night"]!=8 or x["face"]!="ANOTHER" or x["areas"]!=["harbor","highway","circuit"] or not (x["lab"] or "").startswith("ANOTHER A3・") or "港" not in (x["lab"] or ""):R["ng"].append(["run",x])
q=o["res"]
if "result_another_kuro" not in q["bgm"] or not q["got"] or not q["got"][0].startswith("ANOTHER：夜 A3「3行目」クリア") or "SS" not in q["got"][0] or "A3" not in q["clear"] or q["best"].get("A3")!="SS" or not q["cr"] or not q["nm"]:R["ng"].append(["res",q])
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
open("/tmp/v22302.json","w").write(json.dumps(R,ensure_ascii=False));print(json.dumps(R,ensure_ascii=False))
