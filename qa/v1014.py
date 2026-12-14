# ★v1.0.14 顔なしカードの4回目（受け渡し 48b24d66＝1797211273-8c38・AD v2.44 OK・同じファイル名の差しかえだけ）：RIN 13枚・SORA 19枚。
# 中身（sha の頭8けた）が受け渡しのとおりで、絵の一覧にあり、ゲームで読める。python qa/v1014.py <html>
import sys,json,pathlib,hashlib
from playwright.sync_api import sync_playwright
hp=pathlib.Path(sys.argv[1]).resolve();root=hp.parent;R={"ng":[]};errs=[]
NEW={"f_r_houimou":"a742b7c6","f_r_itteseki":"419e69b9","f_r_shironotsuru":"52436b95","f_r_tsumenoissi":"cc4717b2","f_s_beatdown":"82203403","f_s_echochamber":"196ed75d","f_s_longtone":"e26791ec","f_s_rendahaku":"074aebe0","f_s_sanwaon":"5c167790","f_s_sokkyouonkai":"47b4507f","r_castling":"6160343f","r_dig1":"800e5619","r_dig2":"88d06a2c","r_idling":"6aa02ffa","r_kanzashi":"1f655acb","r_kinya":"3ceb23fc","r_queens":"63851276","r_techou":"0d5df24f","r_yomisuji":"ad789950","s_blue":"f9357924","s_dig1":"1fc0ed12","s_dig2":"8309d5cc","s_dropbeat":"d7fc4097","s_headphone":"9f47b16b","s_hyoushi":"e98da625","s_kizami":"f54601c1","s_kyuufu":"06dfdf9f","s_metronome":"88d68286","s_onkai":"c521abcc","s_sokkyou":"48a8c3c1","s_soundcheck":"314befd8","s_tanbou":"357c9288"}
man=json.loads((root/"assets/manifest.json").read_text(encoding="utf-8"))
P=lambda n:f"c2/cards/c2/revremit_card_art_c2_{n}_50x38.png"
for n,h in NEW.items():
  f=root/"assets"/P(n)
  if not f.exists() or hashlib.sha256(f.read_bytes()).hexdigest()[:8]!=h:R["ng"].append(["card",n])
  if P(n) not in man:R["ng"].append(["manifest",n])
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(hp.as_uri());pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("(L)=>Promise.all(L.map(([k,p])=>new Promise(r=>{const i=new Image();i.onload=()=>r([k,!!CARDS[k],i.naturalWidth]);i.onerror=()=>r([k,!!CARDS[k],0]);i.src='assets/'+p})))",[[n,P(n)] for n in NEW]);b.close()
for k,has,w in v:
  if not has or w!=50:R["ng"].append(["load",k,has,w])
R["errs"]=errs[:3]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
