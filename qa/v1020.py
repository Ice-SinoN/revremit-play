# ★v1.0.20 design 30-7（v0.11.242）・AD v2.53（graphics-hq v3.04）。強さは変えない。python qa/v1020.py <html>
# (A) OWN_ONLY に4枚（ku_bagurase・ku_kurosystem・l_hoshiyomi・f_s_sokkyouonkai）＝ほかの子の持ちこみに入らない／KURO では costGear のカードは打てない（YUKI は打てる）
#     BUG-103：KURO で敵「空転」の登場の1行が「空転 があらわれた。（動くたびに攻撃 +1）」（YUKI は今のまま）
# (B) KURO 用の枠の絵（METER.kuroFrame）と1拍の絵4枚（max は 180 から）の中身・場所。(C) 波のメーターは数字の 2px 手前で止まる（width 82px）。
import sys,json,pathlib,hashlib
from playwright.sync_api import sync_playwright
hp=pathlib.Path(sys.argv[1]).resolve();root=hp.parent;R={"ng":[]};errs=[]
ART={"assets/c2/ui/c2/newfour/revremit_ui_kuro_beat_high.png":"77a68c67","assets/c2/ui/c2/newfour/revremit_ui_kuro_beat_low.png":"12703925","assets/c2/ui/c2/newfour/revremit_ui_kuro_beat_max.png":"cddf4638","assets/c2/ui/c2/newfour/revremit_ui_kuro_beat_mid.png":"aee5adf1","assets/c2/ui/c2/revremit_ui_meter_c2_frame_kuro.png":"f38379c5"}
man=json.loads((root/"assets/manifest.json").read_text(encoding="utf-8"))
for p_,h in ART.items():
  f=root/p_
  if not f.exists() or hashlib.sha256(f.read_bytes()).hexdigest()[:8]!=h:R["ng"].append(["絵",p_])
  if p_[len("assets/"):] not in man:R["ng"].append(["一覧",p_])
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();pg.on("pageerror",lambda e:errs.append(str(e)[:200]))
  pg.goto(hp.as_uri());pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  a=pg.evaluate("""()=>{const N4=["ku_bagurase","ku_kurosystem","l_hoshiyomi","f_s_sokkyouonkai"],r={};r.own=N4.map(id=>[id,!!(CARDS[id]&&CARDS[id].own_only)]);
    r.carry={};for(const ch of CHAR_ORDER){newRunState('MT',ch,[{char:"ZZ",rank:"S",cards:N4.map(id=>({id}))}]);r.carry[ch]=G.deck.filter(c=>c.mc).map(c=>c.id).sort()}
    const cg=Object.keys(CARDS).filter(id=>CARDS[id].costGear&&!CARDS[id].gen);r.cg=cg;r.play={};
    for(const ch of ["KURO","YUKI"]){newRunState('MT',ch,[]);startBattleState('kei');B.gas=9;r.play[ch]=cg.map(id=>preview(inst(id)).ok)}
    r.kuuten={};for(const ch of ["KURO","YUKI"]){newRunState('MT',ch,[]);startBattleState('kuuten');r.kuuten[ch]=B.log.find(x=>x.startsWith("空転 があらわれた"))||null}
    return r}""")
  R["a"]=a
  if not all(x[1] for x in a["own"]):R["ng"].append(["OWN_ONLY",a["own"]])
  own={"ku_bagurase":"KURO","ku_kurosystem":"KURO","l_hoshiyomi":"LUNA","f_s_sokkyouonkai":"SORA"}
  for ch,got in a["carry"].items():
    want=sorted(i for i,o in own.items() if o==ch)
    if got!=want:R["ng"].append(["持ちこみ",ch,got,want])
  if not a["cg"] or any(a["play"]["KURO"]) or not all(a["play"]["YUKI"]):R["ng"].append(["costGear",a["cg"],a["play"]])
  if a["kuuten"]["KURO"]!="空転 があらわれた。（動くたびに攻撃 +1）" or not (a["kuuten"]["YUKI"] or "").startswith("空転 があらわれた。（回転を上げてくる"):R["ng"].append(["BUG-103",a["kuuten"]])
  try:pg.wait_for_function("typeof METER!=='undefined'&&!!METER.blank",timeout=20000)
  except Exception:pass
  m=pg.evaluate("""()=>{if(!(typeof METER!=='undefined'&&METER.blank&&METER.frame))return{skip:1};const M=METER;if(!M.kuroFrame)return{noFrame:1};
    PRF().unlock.chars=CHAR_ORDER.slice();newRunState('MT','KURO',[]);startBattleState('kei');enterBattle();
    const cv=document.createElement('canvas');cv.width=M.W;cv.height=M.H;const g=cv.getContext('2d');meterBike(g,0,0);const d=g.getImageData(0,0,M.W,M.H).data,e=M.kuroFrame.getContext('2d').getImageData(0,0,M.W,M.H).data;let n=0;
    for(let y=0;y<M.H;y++)for(let x=0;x<117;x++){const q=(y*M.W+x)*4;if(d[q]!==e[q]||d[q+1]!==e[q+1]||d[q+2]!==e[q+2])n++}/* 盤の側（燃料のコマは別に描く） */
    const art=[60,99,100,139,140,179,180,200].map(h=>kuroBeatArt(h));
    const u=document.querySelector('#ui');const t=document.createElement('div');t.className='a3staff';Object.assign(t.style,{left:'184px',top:'236px'});u.appendChild(t);B.hr=190;ALLY3.skin(u);
    const bt=u.querySelector('.a3beat'),bp=u.querySelector('.a3bpm');const r1=bt.getBoundingClientRect(),r2=bp.getBoundingClientRect(),sc=r1.width/parseFloat(getComputedStyle(bt).width);
    return{diff:n,art,w:getComputedStyle(bt).width,gap:(r2.left-r1.right)/sc,beat:bt.dataset.beat,col:getComputedStyle(bp).color}}""")
  R["meter"]=m
  if m.get("noFrame"):R["ng"].append(["KURO の枠の絵が読めない"])
  elif not m.get("skip"):
    if m["diff"] or m["art"]!=["low","low","mid","mid","high","high","max","max"] or m["w"]!="82px" or m["gap"]<1.9 or m["beat"]!="max" or m["col"]!="rgb(255, 64, 64)":R["ng"].append(["メーター",m])
  b.close()
R["errs"]=errs[:3]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
