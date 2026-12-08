# ★v1.0.3：KURO の奥義カットイン kodou・denno を v5b の顔の版に（受け渡し 1796683404-7a51・虎雪「差し替えていいよ」）・スタッフロールの道具の行の「絵」。python qa/v103.py <html>
import sys,json,pathlib,hashlib
from playwright.sync_api import sync_playwright
hp=pathlib.Path(sys.argv[1]).resolve();html=hp.as_uri();R={"ng":[]};errs=[]
SHA={"kodou":"caffede7ff829bf3","kodou_x1":"3b1306deed2e96d7","denno":"5ed7188ca6c1a634","denno_x1":"5fb951e6ca66699c"}
P=lambda k:"assets/c2/ougi/c2/revremit_og_kuro_%s_cutin%s.png"%(k.replace("_x1",""),"_x1" if k.endswith("_x1") else "")
for k,h in SHA.items():
  f=hp.parent/P(k)
  if not f.exists():R["ng"].append(["file",k]);continue
  if hashlib.sha256(f.read_bytes()).hexdigest()[:16]!=h:R["ng"].append(["sha",k])
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":1280,"height":720});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""async(L)=>{const o={};for(const [k,p] of L){o[k]=await new Promise(r=>{const i=new Image();i.onload=()=>r([i.naturalWidth,i.naturalHeight]);i.onerror=()=>r(null);i.src=(typeof artURL==='function'?artURL(p):p)})}
    o.cred=CREDITS_TOOL_TXT.A;return o}""",[[k,P(k)] for k in SHA])
  b.close()
R["v"]=v
for k in SHA:
  if v[k]!=([1280,360] if not k.endswith("_x1") else [640,180]):R["ng"].append(["size",k,v[k]])
if "絵：ChatGPT（OpenAI）／ Gemini（Google）／ ドット絵：Aseprite" not in v["cred"] or "PixAI" in v["cred"]:R["ng"].append(["credits",v["cred"]])
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
