# ★v1.0.6 ★虎雪 12-08 16:24「いつも ふつう 足して」：設定の「奥義の演出」に「いつも ふつう」。
# 8サイズ × 文字3つで行がはみ出さない／初期値は「ふつう」／選ぶとセーブ（profile.ogFxAlways）・端末・読みなおし・引き継ぎコードに残る／
# 演出：ふつう＝2回目から短く・いつも ふつう＝毎回カットイン → 12コマ・短く＝いつも短く・フルオートは出さない。python qa/v106.py <html>
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[],"n":0};errs=[]
import hashlib  # ★v1.0.6 RIN の加入の一枚絵 join_rin（腕がペンとひざの版・受け渡し 1796717189-2d09）
_jr=pathlib.Path(sys.argv[1]).resolve().parent/"assets/c2/story/c2/revremit_story_join_rin.png"
if not _jr.exists() or hashlib.sha256(_jr.read_bytes()).hexdigest()[:16]!="39beb30b37d9211e":R["ng"].append(["join_rin"])
ROW="""()=>{const r=[...document.querySelectorAll('#modal .oprow')].find(r=>/^奥義の演出/.test((r.firstElementChild||{}).textContent||''));if(!r)return null;const box=document.querySelector('#modal .box').getBoundingClientRect(),rr=r.getBoundingClientRect();
  const bs=[...r.querySelectorAll('.opbtns button')];const lh=bs.map(b=>{const t=b.getBoundingClientRect();return [Math.round(t.height),b.scrollWidth>b.clientWidth+1]});
  const lab=r.firstElementChild.getBoundingClientRect();return{n:bs.length,names:bs.map(b=>b.textContent),sel:bs.filter(b=>b.classList.contains('main')).map(b=>b.dataset.og),
   out:bs.some(b=>{const t=b.getBoundingClientRect();return t.right>box.right-1||t.right>rr.right+1||t.left<lab.right-1}),h:lh,labH:Math.round(lab.height)}}"""
with sync_playwright() as p:
  b=p.chromium.launch()
  for vw,vh in [(1280,720),(1920,1080),(1536,864),(1366,768),(2560,1440),(844,390),(667,375),(956,440)]:
    pg=b.new_page(viewport={"width":vw,"height":vh});pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000);pg.evaluate("document.fonts.ready.then(()=>1)")
    for fz in ["s","m","l"]:
      pg.evaluate(f"()=>{{OPTS.fsz='{fz}';try{{fsAll()}}catch(e){{}};newRunState('MT','YUKI',[]);showMap();showOpts();try{{fsAll()}}catch(e){{}}}}");pg.wait_for_timeout(150)
      v=pg.evaluate(ROW);R["n"]+=1
      hs=set(x[0] for x in v["h"]) if v else set()
      if not v or v["n"]!=3 or v["out"] or any(x[1] for x in v["h"]) or max(hs)>min(hs)+1 or v["labH"]>v["h"][0][0]+2:R["ng"].append([vw,fz,v])
      pg.evaluate("()=>{try{optsClose()}catch(e){closeModal()}}")
    pg.close()
  # 初期値・選ぶ・残る・引き継ぎ・演出
  ctx=b.new_context(viewport={"width":1280,"height":720});pg=ctx.new_page();pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v0=pg.evaluate("()=>{delete OPTS.ogAlways;OPTS.ogFx='full';optsSave();if(SAVE.cur)delete SAVE.cur.profile.ogFxAlways;newRunState('MT','YUKI',[]);showMap();showOpts();return [ogFxMode(),[...document.querySelectorAll('#modal button.main')].map(b=>b.dataset.og).filter(Boolean)]}")
  R["default"]=v0
  if v0!=["full",["full"]]:R["ng"].append(["default",v0])
  ST="""(mode)=>{const D=CARDS.y_og_frz,out={};newRunState('MT','YUKI',[]);G.fullAuto=false;G.ogSeen={};const st1=mOugi({id:'y_og_frz'},D).length,st2=mOugi({id:'y_og_frz'},D).length;G.fullAuto=true;const fa=mOugi({id:'y_og_frz'},D).length;G.fullAuto=false;
    try{ogCutHide()}catch(e){};return{mode:ogFxMode(),st1,st2,fa}}"""
  e0=pg.evaluate(ST,"full")
  pg.evaluate("()=>{const b=document.querySelector('#modal button[data-og=\"always\"]');b.click()}");pg.wait_for_timeout(200)
  v1=pg.evaluate("()=>[ogFxMode(),OPTS.ogFx,OPTS.ogAlways,SAVE.cur&&SAVE.cur.profile.ogFxAlways,[...document.querySelectorAll('#modal button.main')].map(b=>b.dataset.og).filter(Boolean)]")
  R["pick"]=v1
  if v1!=["always","full",1,1,["always"]]:R["ng"].append(["pick",v1])
  e1=pg.evaluate(ST,"always")
  code=pg.evaluate("async()=>{const c=await XFER.make(SAVE.slot);const r=await XFER.parse(c);return [!!c,r.ok,r.s&&r.s.profile&&r.s.profile.ogFxAlways]}")
  R["xfer"]=code
  if code!=[True,True,1]:R["ng"].append(["xfer",code])
  pg.evaluate("()=>{try{closeModal()}catch(e){};SAVE.auto()}");pg.reload();pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v2=pg.evaluate("()=>[ogFxMode(),SAVE.cur&&SAVE.cur.profile.ogFxAlways]");R["reload"]=v2
  if v2[0]!="always":R["ng"].append(["reload",v2])
  pg.evaluate("()=>{newRunState('MT','YUKI',[]);showMap();showOpts();document.querySelector('#modal button[data-og=\"short\"]').click()}");pg.wait_for_timeout(150)
  e2=pg.evaluate(ST,"short")
  pg.evaluate("()=>{document.querySelector('#modal button[data-og=\"full\"]').click()}");pg.wait_for_timeout(150)
  v3=pg.evaluate("()=>[ogFxMode(),OPTS.ogFx,OPTS.ogAlways,SAVE.cur&&SAVE.cur.profile.ogFxAlways]");R["back"]=v3
  if v3!=["full","full",0,0]:R["ng"].append(["back",v3])
  R["fx"]=[e0,e1,e2]
  # ふつう：1回目は長い・2回目は短い（1つ）／いつも ふつう：2回目も長い／短く：1回目から短い／フルオート：出さない
  L,S=e0["st1"],e0["st2"]  # 長い（カットイン → 12コマ → ダメージ）と短い（カットイン → ダメージ）の段の数
  if not(L>S>0):R["ng"].append(["full fx",e0])
  if not(e1["st1"]==L and e1["st2"]==L):R["ng"].append(["always fx",e1])
  if not(e2["st1"]==S and e2["st2"]==S):R["ng"].append(["short fx",e2])
  if any(x["fa"]!=0 for x in [e0,e1,e2]):R["ng"].append(["fullauto fx",[e0,e1,e2]])
  ctx.close();b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
