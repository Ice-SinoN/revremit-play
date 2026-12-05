# ★v0.22.297（強さの変えなし）：①YUKI 白猫一閃の12コマ＝案B（7・8コマ目 ×1.19・虎雪 12-05 08:49・受け渡し 1796428181-c4cc）。ゲームで読む絵がこの絵と同じ（大きさ・画素の和）・json は同じ（12コマ）
#  ②text-add 81章のフレーバー：盤の外「駒は、盤に残したまま。手は、外から打つものよ。」・終夜楽章「夜どおし鳴らした音は、朝まで、鳴りやまない。」（図鑑の cdxFlav）。python qa/v22297.py <html>
import sys,json,pathlib,hashlib,re
from PIL import Image
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[];root=pathlib.Path(__file__).resolve().parent.parent
P="assets/c2/characters/YUKI/c2/revremit_chr_YUKI_c2_og_shironeko_sheet.png"
if hashlib.sha256((root/P).read_bytes()).hexdigest()!="75479b416b484d9c8f818ff95f8c2141d853f7fdb240c7f624b84fed376f191b":R["ng"].append(["sha"])
im=Image.open(root/P).convert("RGBA");d=im.tobytes();sig=[im.size[0],im.size[1],sum(d[3::4])]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  g=pg.evaluate("""async(f)=>{const im=new Image();im.src=artSrc(f);await new Promise((r,j)=>{im.onload=r;im.onerror=j});const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height).data;let a=0;for(let i=3;i<d.length;i+=4)a+=d[i];return[c.width,c.height,a]}""",P)
  fl=pg.evaluate("()=>[cdxFlav('r_dig1'),cdxFlav('s_nt2'),cdxFlav('r_nt2')]")
  b.close()
R["g"]=g;R["fl"]=fl
if g!=sig:R["ng"].append(["sheet",g,sig])
strip=lambda s:re.sub(r"<br>|\n","",s or "")
if strip(fl[0])!="駒は、盤に残したまま。手は、外から打つものよ。":R["ng"].append(["r_dig1",fl[0]])
if strip(fl[1])!="夜どおし鳴らした音は、朝まで、鳴りやまない。":R["ng"].append(["s_nt2",fl[1]])
if "ふたつ上へ" not in (fl[2] or ""):R["ng"].append(["r_nt2",fl[2]])
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
