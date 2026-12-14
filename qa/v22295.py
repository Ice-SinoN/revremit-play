# ★v0.22.295 design 26-63（直し2）：CHAR_NIGHT_HP を [から, まで, 倍率] の並びに（HINA N2〜N8・MIO N5 ×1.05・KURO N2 ×1.25／N4 ×1.20・RIN N5〜N7 ×0.95）。v22293 と同じ見方で、表・NIGHT_HP がそのまま・ZERO にもかかることも。
#  ①10人 × N1〜N11 × 敵（雑魚・エリート・ボス全部・零号・ZERO）で、倍率を外したときとの比が表の mul（範囲の夜だけ・YUKI／RIN／N1 は 1）
#  ②夜の窓の「敵の体力 ×…」は夜の数だけ（子でかわらない）③数は1か所（③の上書きなし）。python qa/v22293.py <html>
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
WANT={"HINA":[[2,8,1.12]],"MIO":[[2,4,1.09],[5,5,1.05],[6,7,1.09]],"SORA":[[2,10,1.13]],"KAEDE":[[2,10,1.15]],"LUNA":[[2,10,1.12]],
  "KURO":[[2,3,1.25],[4,4,1.20],[5,10,1.15]],"MOMO":[[2,11,1.06]],"NANA":[[2,10,1.10]],"RIN":[[5,7,0.95]]}  # ★v0.22.295 design 26-63 の表（★v1.0.19 design 30-6：KURO の N3 1.15 → 1.25）
def want(ch,n):
  for a,b2,m in WANT.get(ch,[]):
    if a<=n<=b2:return m
  return 1.0
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{const o={tab:JSON.parse(JSON.stringify(CHAR_NIGHT_HP)),hp:[1,2,3,4,5,6,7,8,9,10,11].map(n=>NIGHT_HP[n]),hp7:NIGHT_HP[7],add:NIGHTS.map(x=>(x.add.match(/敵の体力 ×([0-9.]+)/)||[])[1]),r:{},bad:[]};
    const keys=Object.keys(ENEMIES).filter(k=>k!=="__tut"&&k!=="__ghost"),bosses=keys.filter(k=>ENEMIES[k].rank==="boss"),mobs=["van","sedan","coupe","touring"].filter(k=>ENEMIES[k]),elites=keys.filter(k=>ENEMIES[k].rank==="elite");
    const list=[...mobs,...elites,...bosses];o.n=list.length;o.hasZero=bosses.includes("zero");o.hasB3=bosses.includes("boss3");
    const real=window.charNightHp;
    for(const ch of CHAR_ORDER){o.r[ch]={};for(let n=1;n<=11;n++){newRunState(ch==="MIO"?"AT":"MT",ch,[],null,{night:n});G.row=Math.min(3,G.map.length-1);
      let mn=9,mx=0,cnt=0;for(const k of list){startBattleState(k);const h1=B.e.maxhp;window.charNightHp=()=>1;try{startBattleState(k)}finally{window.charNightHp=real}const h0=B.e.maxhp;
        if(h0>=40){const q=h1/h0;mn=Math.min(mn,q);mx=Math.max(mx,q);cnt++}}
      o.r[ch][n]=[+mn.toFixed(4),+mx.toFixed(4),cnt,real(ch,n)]}}
    // 夜の窓の文は子でかわらない（NIGHTS の文は1つ）
    return o}""")
  R["tab"]=v["tab"];R["n"]=v["n"]
  if v["hp7"]!=1.5:R["ng"].append(["hp7",v["hp7"]])
  if v["add"][6]!="1.5":R["ng"].append(["add7",v["add"]])
  if not v["hasZero"] or not v["hasB3"]:R["ng"].append(["zero/boss3 がない"])
  if v["tab"]!=WANT:R["ng"].append(["tab",v["tab"]])
  if v["hp"]!=[0.8,1.2,1.25,1.3,1.42,1.38,1.5,1.65,1.75,1.85,1.45]:R["ng"].append(["NIGHT_HP",v["hp"]])
  for ch,nn in v["r"].items():
    for n,(mn,mx,cnt,fn) in nn.items():
      n=int(n);w=want(ch,n)
      if fn!=w or abs(mn-w)>0.02 or abs(mx-w)>0.02 or cnt<5:R["ng"].append([ch,n,w,[mn,mx,cnt,fn]])
  R["sample"]={ch:v["r"][ch] for ch in ("YUKI","RIN","KURO","MIO")}
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
