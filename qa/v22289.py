# ★v0.22.289：奥義12コマ 5本の差しかえ（虎雪 12-04 07:17・AD v2.21・json は同じ）。ゲームの中で読む絵が新しい絵と同じ（大きさと画素の和）。python qa/v22289.py dist/x.html
import sys,json,pathlib
from PIL import Image
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[];root=pathlib.Path(__file__).resolve().parent.parent
P=["assets/c2/ougi/c2/revremit_og_mio_kaigan_sheet.png","assets/c2/ougi/c2/revremit_og_kuro_kodou_sheet.png","assets/c2/ougi/c2/revremit_og_rin_kime_sheet.png","assets/c2/ougi/c2/revremit_og_mio_saiteki_sheet.png","assets/c2/characters/YUKI/c2/revremit_chr_YUKI_c2_og_shironeko_sheet.png"]
def sig(p):
  im=Image.open(root/p).convert("RGBA");d=im.tobytes();return [im.size[0],im.size[1],sum(d[3::4]),sum(d[0::4])%1000003]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  for f in P:
    g=pg.evaluate("""async(f)=>{const im=new Image();im.src=artSrc(f);await new Promise((r,j)=>{im.onload=r;im.onerror=j});const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height).data;let a=0,r=0;for(let i=0;i<d.length;i+=4){a+=d[i+3];r=(r+d[i])%1000003}return[c.width,c.height,a,r]}""",f)
    s=sig(f);R[f.split("/")[-1]]=g
    if g[:3]!=s[:3] or abs(g[3]-s[3])>0 and g[2]!=s[2]:R["ng"].append([f,g,s])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
