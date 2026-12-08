# ★v1.0.5 BUG-99：アーティファクト（絵の束）で UI の部品の絵（パネル・見出しの帯・ボタンの枠・値札など）が出なかった。
# アーティファクトと同じ形をここで作って確かめる：assets/ を束（assets/bundles/index.json ＋ <束>.txt＝base64）にまとめ、
# window.RR_BUNDLED=1、束と manifest.json のほかの assets/ は 404（アーティファクトには置いていない）。
# 主な画面（ハブ・戦闘・マップ・ショップ・ガレージ（休憩）・設定・リザルト）で、UI の部品の絵が束の blob から出ているか。python qa/art105.py <html>
import sys,json,pathlib,base64,os,tempfile,mimetypes
from playwright.sync_api import sync_playwright
hp=pathlib.Path(sys.argv[1]).resolve();root=hp.parent;R={"ng":[]};errs=[]
tmp=pathlib.Path(tempfile.mkdtemp(prefix="art105_"))
EXT={".png":"image/png",".jpg":"image/jpeg",".webp":"image/webp",".json":"application/json",".gif":"image/gif"}
files={};groups={};cur={}
for p in sorted((root/"assets").rglob("*")):
  if not p.is_file() or p.suffix not in EXT or p.name=="manifest.json" or "bundles" in p.parts:continue
  rel=p.relative_to(root).as_posix();top=(p.relative_to(root/"assets").parts+("x",))[0:3];g0="_".join(top[:2]) if top[0]=="c2" else top[0]
  n=cur.get(g0,0);gname=f"{g0}_{n}";buf=groups.setdefault(gname,bytearray())
  if len(buf)>6_000_000:n+=1;cur[g0]=n;gname=f"{g0}_{n}";buf=groups.setdefault(gname,bytearray())
  b=p.read_bytes();files[rel]=[gname,len(buf),len(b),EXT[p.suffix]];buf+=b
(tmp/"assets/bundles").mkdir(parents=True)
for g,buf in groups.items():(tmp/f"assets/bundles/{g}.txt").write_text(base64.b64encode(bytes(buf)).decode())
lazy=lambda g:any(x in g for x in ["story","ougi","chr_","characters"])
(tmp/"assets/bundles/index.json").write_text(json.dumps({"v":"test","eager":[g for g in groups if not lazy(g)],"files":files}))
R["bundle"]=[len(groups),len(files)]
O="https://art.test/"
def route(rt):
  u=rt.request.url[len(O):].split("?")[0].split("#")[0] or "index.html"
  if u.startswith("assets/bundles/"):f=tmp/u
  elif u.startswith("assets/") and u!="assets/manifest.json":return rt.fulfill(status=404,body="not in artifact")
  else:f=root/u
  if not f.exists():return rt.fulfill(status=404,body="nf")
  ct=mimetypes.guess_type(str(f))[0] or "application/octet-stream"
  if f.suffix==".js":ct="text/javascript"
  rt.fulfill(status=200,body=f.read_bytes(),headers={"content-type":ct})
CHK="""async(name)=>{const urls=new Set(),bad=[];let n=0;const REV=Object.fromEntries(Object.entries(window.ART_BLOB||{}).map(([k,v])=>[v,k]));const els=[...document.querySelectorAll('#ui *, #modal *')];
  for(const e of els){if(!e.offsetParent&&getComputedStyle(e).position!=='fixed')continue;const cs=getComputedStyle(e);for(const v of [cs.borderImageSource,cs.backgroundImage]){const m=String(v).match(/url\\("?([^")]+)"?\\)/g)||[];
    for(const x of m){const u=x.replace(/^url\\("?|"?\\)$/g,'');if(/ui640_|blob:/.test(u)||/assets\\//.test(u)){urls.add(u);if(/ui640_/.test(u)||u.includes(location.origin+'/blob:')||(/assets\\//.test(u)&&!u.startsWith('blob:')))bad.push(u.slice(-50))}
      if(/^blob:/.test(u)&&/ui640_/.test(REV[u]||''))n++}}}
  const load=u=>new Promise(r=>{const i=new Image();i.onload=()=>r(i.naturalWidth>0);i.onerror=()=>r(false);i.src=u});const blobs=[...urls].filter(u=>u.startsWith('blob:'));const fail=[];for(const u of blobs)if(!(await load(u)))fail.push(u.slice(-20));
  const vp=getComputedStyle(document.documentElement).getPropertyValue('--u-panel');return{name,u640:document.body.classList.contains('u640'),parts:n,blobs:blobs.length,bad:[...new Set(bad)].slice(0,4),fail,vp:vp.slice(0,16)}}"""
with sync_playwright() as p:
  b=p.chromium.launch();ctx=b.new_context(viewport={"width":1280,"height":720});ctx.route(O+"**",route);ctx.add_init_script("window.RR_BUNDLED=1")
  pg=ctx.new_page();pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(O+"index.html");pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=180000);pg.wait_for_timeout(1500)
  R["bundled"]=pg.evaluate("()=>!!window.bundleURL&&!!window.bundleHas&&bundleHas('assets/c2/ui/c2/revremit_ui640_panel.png')")
  if not R["bundled"]:R["ng"].append(["no bundle mode"])
  SC=[("title","G=null;B=null;showTitle()"),("hub","G=null;B=null;showHub()"),
      ("battle","newRunState('MT','YUKI',[]);startBattleState('kei');enterBattle();renderBattle()"),
      ("map","newRunState('MT','YUKI',[]);showMap()"),
      ("shop","newRunState('MT','YUKI',[]);G.money=999;showShop(0)"),
      ("garage","newRunState('MT','YUKI',[]);showRest()"),
      ("opts","newRunState('MT','YUKI',[]);showMap();showOpts()"),
      ("result","newRunState('MT','YUKI',[]);B=null;showResult(false)")]
  out=[]
  for name,js in SC:
    try:pg.evaluate("()=>{try{closeModal()}catch(e){};"+js+"}")
    except Exception as e:R["ng"].append([name,"open",str(e)[:120]]);continue
    pg.wait_for_timeout(1200);v=pg.evaluate(CHK,name);out.append(v)
    if not v["u640"] or v["bad"] or v["fail"] or not v["vp"].startswith('url("blob:'):R["ng"].append([name,v])
    if name in("hub","shop","garage","result") and v["parts"]<1:  # マップ・設定・戦闘は play でも ui640 の部品を使っていない
     R["ng"].append([name,"no ui parts",v])
  R["screens"]=out
  b.close()
import shutil;shutil.rmtree(tmp,ignore_errors=True)
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
