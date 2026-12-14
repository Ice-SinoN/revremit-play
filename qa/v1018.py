# ★v1.0.18 design 30-5（v0.11.240・QA 166章）：強さは変えない直し。python qa/v1018.py <html>
# (1) 持ちこみの10枚・報酬の持ちこみの枠：そのランの子で何も起きないカードは入らない（own_only＝本人だけ／KURO＝poolSkip・回転の条件・fx がぜんぶ NOREV_FX）。パーツは入る。
# (2) BUG-100：仕組みの値がなくても止まらない（全カード × 10人で打ってエラー 0・カードは片づく）。(3) BUG-101・気になる(2)：KURO のログに回転・シフト・ブローなどの言葉が出ない。
# (4) KURO のメーター：文字盤の円の中（目盛り・RPM・赤い線・数字の箱）は地の色だけ（枠の絵が来るまでの仮）。ほかの子は今のまま。★v1.0.20 から KURO 用の枠の絵があれば、その絵のとおりに描くか。
import sys,json,pathlib
from playwright.sync_api import sync_playwright
hp=pathlib.Path(sys.argv[1]).resolve();R={"ng":[]};errs=[]
RX="回転|シフト|ブロー|オーバーレブ|リミット|パーフェクト|ギア|レッド"
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();pg.on("pageerror",lambda e:errs.append(str(e)[:200]))
  pg.goto(hp.as_uri());pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  m=pg.evaluate("""()=>{const OO=OWN_ONLY_IDS,miss=OO.filter(id=>!CARDS[id]||!CARDS[id].own_only);
    const KX=["qshift","clutchk","ebrake","heeltoe","fuelcut","rinkai","tsurara","rikkamai","setsuka"],KEEP=["braking","slip","shironeko","muhyou","k_dig1","n_hiiro"];
    const all=[...OO,...KX,...KEEP].filter(id=>CARDS[id]);const res=[];
    for(const ch of CHAR_ORDER){const mc={char:"ZZ",rank:"S",cards:all.map(id=>({id})),part:"turbo"};newRunState('MT',ch,[mc]);const got=new Set(G.deck.filter(c=>c.mc).map(c=>c.id));
      const bad=[];all.forEach(id=>{const d=CARDS[id];let want=true;if(d.own_only&&d.own!==ch)want=false;if(ch==="KURO"&&KX.includes(id))want=false;if(got.has(id)!==want)bad.push([id,got.has(id),want])});
      res.push({ch,n:got.size,part:G.parts.includes("turbo"),bad})}
    const cp=RULES.carryCardP;RULES.carryCardP=1;const rc={};for(const ch of ["KURO","YUKI","LUNA"]){newRunState('MT',ch,[{char:"ZZ",rank:"S",cards:all.map(id=>({id}))}]);if(G.ul)Object.keys(CARDS).forEach(id=>{if(!G.ul.cards.includes(id))G.ul.cards.push(id)});
      const seen=new Set();for(let i=0;i<300;i++){rewardOptions("normal",3);if(REWARD_CARRY)seen.add(REWARD_CARRY)}rc[ch]=[...seen].filter(id=>!carryOK(id,ch,G.car))}RULES.carryCardP=cp;
    return{miss,n:OO.length,res,rc}}""")
  R["own_only"]=m["n"]
  if m["miss"] or m["n"]<30:R["ng"].append(["own_only",m["miss"],m["n"]])
  for x in m["res"]:
    if x["bad"] or not x["part"]:R["ng"].append(["持ちこみ",x])
  for ch,v in m["rc"].items():
    if v:R["ng"].append(["報酬の持ちこみの枠",ch,v])
  a=pg.evaluate("""(RX)=>{const ids=Object.keys(CARDS).filter(id=>!CARDS[id].gen&&CARDS[id].t!=="jam").concat(["oil"]);const out={thrown:[],stuck:[],kuroLog:[],n:0};const re=new RegExp(RX);
   for(const ch of CHAR_ORDER){for(const id of ids){newRunState('MT',ch,[]);startBattleState('kei');B.e.hp=B.e.maxhp=999;B.e.next=999;B.gas=9;B.hand=[inst(id)];B.draw=[...Array(6)].map(()=>inst('pitboard'));
     if(!preview(B.hand[0]).ok)continue;const u=B.hand[0].uid,L0=B.log.length;out.n++;try{playCard(0,false)}catch(e){out.thrown.push([ch,id,String(e).slice(0,80)]);continue}
     if(B.hand.some(c=>c.uid===u)&&!B.over)out.stuck.push([ch,id]);if(ch==="KURO")B.log.slice(L0).filter(x=>!/^[▶—]/.test(x)&&re.test(x)).forEach(x=>out.kuroLog.push([id,x]))}}
   const b100=["l_oracle","l_shingetsu","l_nt1","f_l_sakunokasa"].map(id=>{newRunState('MT','YUKI',[]);startBattleState('kei');B.e.hp=B.e.maxhp=999;B.e.next=999;B.gas=9;B.hand=[inst(id),inst('braking')];
     let err=null;try{playCard(0,false)}catch(e){err=String(e)}const inDisc=B.disc.some(c=>c.id===id);const h=B.block;let err2=null;try{playCard(0,false)}catch(e){err2=String(e)}return{id,err,err2,inDisc,blk2:B.block>h}});
   return{out,b100}}""",RX)
  o=a["out"];R["plays"]=o["n"]
  if o["thrown"] or o["stuck"]:R["ng"].append(["全カード×10人",o["thrown"][:5],o["stuck"][:5]])
  if o["kuroLog"]:R["ng"].append(["KURO のログ",o["kuroLog"][:8]])
  for x in a["b100"]:
    if x["err"] or x["err2"] or not x["inDisc"] or not x["blk2"]:R["ng"].append(["BUG-100",x])
  try:pg.wait_for_function("typeof METER!=='undefined'&&!!METER.blank",timeout=20000)
  except Exception:pass
  mt=pg.evaluate("""()=>{if(!(typeof METER!=='undefined'&&METER.blank&&METER.frame))return{skip:1};PRF().unlock.chars=CHAR_ORDER.slice();newRunState('MT','KURO',[]);startBattleState('kei');
    const cv=document.createElement('canvas');cv.width=METER.W;cv.height=METER.H;const g=cv.getContext('2d');meterBike(g,0,0);const M=METER,d=g.getImageData(0,0,M.W,M.H).data,k=(5*M.W+30)*4;let n=0;
    if(M.kuroFrame){/* ★v1.0.20 KURO 用の枠の絵が来た＝仮の隠しはやめて、その絵をそのまま描く */const e=M.kuroFrame.getContext('2d').getImageData(0,0,M.W,M.H).data;for(let y=0;y<M.H;y++)for(let x=0;x<117;x++){const q=(y*M.W+x)*4;if(d[q]!==e[q]||d[q+1]!==e[q+1]||d[q+2]!==e[q+2])n++}}else for(let y=5;y<=105;y++)for(let x=3;x<=116;x++){if(x<12&&y<12)continue;if(Math.hypot(x-M.cx,y-M.cy)>57.5)continue;const q=(y*M.W+x)*4;if(d[q]!==d[k]||d[q+1]!==d[k+1]||d[q+2]!==d[k+2])n++}
    let used=0;const mb=meterBike;meterBike=function(){used++;return mb.apply(this,arguments)};try{meterC2(g,0,0)}finally{meterBike=mb}
    newRunState('MT','YUKI',[]);startBattleState('kei');let used2=0;meterBike=function(){used2++;return mb.apply(this,arguments)};try{meterC2(g,0,0)}finally{meterBike=mb}return{left:n,used,used2}}""")
  R["meter"]=mt
  if not mt.get("skip") and (mt["left"] or mt["used"]!=1 or mt["used2"]!=0):R["ng"].append(["メーター",mt])
  b.close()
R["errs"]=errs[:3]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
