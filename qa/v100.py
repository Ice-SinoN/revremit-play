# ★v1.0（masterup 10）：版の名前・開発用の入口を切った・古い合成カードの絵12枚を外した・オートは製品・BUG-95 戦闘の説明の窓の「▼ つづき」。python qa/v100.py <html>
import sys,json,pathlib,re
from playwright.sync_api import sync_playwright
hp=pathlib.Path(sys.argv[1]).resolve();html=hp.as_uri();R={"ng":[]};errs=[]
OLD="f_k_kouranzenkai f_k_ookaminooofuri f_k_souhatsugiri f_ku_nukemichinokoumori f_ku_shoukyuushi f_ku_uranokaraburi f_l_getsureiuchi f_mi_naminokaigansen f_mi_saitekiobiuchi f_mi_sangonoshiokaze f_r_ittesaki f_r_tsumenoisshi".split()
man=hp.parent/"assets/manifest.json"
if man.exists():
  m=json.loads(man.read_text(encoding="utf-8"));left=[f for f in m if any("_"+x+"_" in f for x in OLD)];R["manifest"]=[len(m),len(left)]
  if left:R["ng"].append(["manifest old",left[:3]])
W=lambda pg:pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":1280,"height":720});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.add_init_script("try{localStorage.setItem('rr_another_dev','1')}catch(e){}")
  pg.goto(html+"?another_dev=1&dbg=ogall");W(pg)
  v=pg.evaluate("""()=>{G=null;B=null;showTitle();return{ver:VERSION,no:VERSION_NO(),title:document.title,dev:anotherDevOn(),anDev:!!document.querySelector('#ui .anDev'),og:!!(window.DBG&&DBG.ogAll),
    line:(document.querySelector('#ui .logo .t3')||{}).textContent||'',auto:FEATURES.auto}}""")
  R["v"]=v
  if not re.fullmatch(r"v1\.0(\.\d+)?",v["ver"]) or v["no"]!=v["ver"] or v["ver"] not in v["title"] or "試作" in v["title"]:R["ng"].append(["ver",v["ver"],v["title"]])  # ★v1.0.1 v1.0.x もR["ng"].append(["ver",v["ver"],v["title"]])
  if v["dev"] or v["anDev"]:R["ng"].append(["another dev open",v["dev"],v["anDev"]])
  if v["og"]:R["ng"].append(["dbg=ogall works"])
  if not v["auto"]:R["ng"].append(["auto off"])
  # QA の口は残る
  q=pg.evaluate("()=>{window.RR_ANOTHER_DEV=1;G=null;B=null;showTitle();const n=document.querySelectorAll('#ui .anDev .anDevB').length;delete window.RR_ANOTHER_DEV;return [n,typeof anotherDevStart]}")
  R["qa"]=q
  if q!=[3,"function"]:R["ng"].append(["qa hook",q])
  # BUG-95
  def det(fsz,cid,up=False):
    pg.evaluate("""([f,id,up])=>{OPTS.fsz=f;newRunState('MT','YUKI',[]);startBattleState('van');enterBattle();B.hand[0]={id,up};S.sel=0;renderBattle();try{fsAll()}catch(e){}}""",[fsz,cid,up]);pg.wait_for_timeout(250)
    return pg.evaluate("""()=>{const d=document.querySelector('#ui .detail'),t=d&&d.querySelector('.dtx'),m=d&&d.querySelector('.dtmore');if(!t)return null;
      const over=t.scrollHeight>t.clientHeight+2,on=!!(m&&m.classList.contains('on'));let r=null;if(m&&on){const a=m.getBoundingClientRect(),c=t.getBoundingClientRect();r=[Math.round(a.bottom-c.bottom),Math.round(a.top-c.top)]}
      t.scrollTop=t.scrollHeight;return{over,on,r}}""")
  out={}
  for f,c in [("l","r_og_koma"),("l","ku_og_douke"),("m","r_og_koma"),("m","hakusen"),("s","hakusen")]:
    a=det(f,c);pg.wait_for_timeout(120);a["after"]=pg.evaluate("()=>!!document.querySelector('#ui .detail .dtmore.on')");out[f+":"+c]=a
    if a["over"]!=a["on"]:R["ng"].append(["mark",f,c,a])
    if a["on"] and (abs(a["r"][0])>1):R["ng"].append(["mark pos",f,c,a["r"]])
    if a["after"]:R["ng"].append(["mark stays after scroll",f,c])
  R["det"]=out
  if not out["l:ku_og_douke"]["over"]:R["ng"].append(["l douke should overflow (test lost its case)"])
  ab=pg.evaluate("()=>!!document.querySelector('#ui .autob')");R["autob"]=ab
  if not ab:R["ng"].append(["auto button"])
  pg.evaluate("()=>{OPTS.fsz='m';optsSave()}")
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
