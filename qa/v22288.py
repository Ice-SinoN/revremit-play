# ★v0.22.288：①奥義カットインの暗い帯 .tbg（AD v2.18：字の左はし−12〜右はし+24・名前と一言が入る高さ・黒 65%・字の下）を全員の奥義で。②資源の帯（幅 175）の左はし x3・右はし ≤x178。③MIO のラン：mio_op の2行目（こゆきの通信）で comm_open が1回だけ・その行は comm_blip・3行目で comm_close（audio v0.52・③ v3.28）。python qa/v22288.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
OG="""async(id)=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const ch=CARDS[id].own;
  newRunState('MT',ch,[]);G.night=3;G.row=1;G.ogSeen={};startBattleState('kei');enterBattle();await w(400);B.e.next=999;B.e.hp=B.e.maxhp=999;B.gas=9;B.hand=[inst(id),inst('slip')];B.rpm=1000;B.gear=0;renderBattle();
  doPlay(0,false);let o=null;const t0=performance.now();
  while(performance.now()-t0<3000){await w(40);const c=document.getElementById('ogcut');if(c&&c.classList.contains('in')){await w(120);const bg=c.querySelector('.tbg'),T=[c.querySelector('.nm'),c.querySelector('.ln')].filter(e=>e&&e.textContent.trim());
      if(!bg){o={nobg:1};break}const r=e=>{const b=e.getBoundingClientRect(),s=c.getBoundingClientRect(),k=c.offsetWidth/s.width;return[(b.left-s.left)*k,(b.top-s.top)*k,(b.right-s.left)*k,(b.bottom-s.top)*k]};
      const g=r(bg),tx=T.map(r),cs=getComputedStyle(bg),kids=[...c.children];
      o={g,L:Math.min(...tx.map(a=>a[0])),Rr:Math.max(...tx.map(a=>a[2])),Tp:Math.min(...tx.map(a=>a[1])),Bt:Math.max(...tx.map(a=>a[3])),bgi:cs.backgroundImage,order:kids.indexOf(bg)<kids.indexOf(c.querySelector('.nm')),nm:T[0].textContent};break}}
  while(busy()&&performance.now()-t0<6000)await w(40);return o}"""
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  ids=pg.evaluate("""()=>{const o={};for(const ch of CHAR_ORDER){const L=Object.keys(CARDS).filter(k=>CARDS[k].own===ch&&/og/.test(k)&&CARDS[k].ougi!==false);if(L.length)o[ch]=L[0]}if(CARDS.n_og_crown)o.RIN_koma='n_og_crown';return o}""")
  R["ids"]=ids;R["og"]={}
  if len(ids)<5:R["ng"].append(["og_ids",ids])
  for ch,id in ids.items():
    try:o=pg.evaluate(OG,id)
    except Exception as e:o={"err":str(e)[:200]}
    R["og"][ch]=o
    if not o or "g" not in o:R["ng"].append(["og_nocut",ch,id,o]);continue
    g=o["g"]
    if abs(g[0]-max(0,o["L"]-12))>1.5 or abs(g[2]-(o["Rr"]+24))>1.5 or g[1]>o["Tp"]+.5 or g[3]<o["Bt"]-.5:R["ng"].append(["og_band",ch,[round(x) for x in g],[round(o[k]) for k in("L","Tp","Rr","Bt")]])
    if "0.65" not in o["bgi"] or not o["order"]:R["ng"].append(["og_style",ch,o["bgi"][:80],o["order"]])
  # 資源の帯
  band=pg.evaluate("""async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const out={};for(const ch of CHAR_ORDER){newRunState('MT',ch,[]);G.night=3;G.row=1;startBattleState('kei');enterBattle();await w(300);
    const e=document.querySelector('#ui .band.art'),st=e&&e.style;out[ch]=e?[parseFloat(st.left),parseFloat(st.width)]:null}return out}""")
  R["band"]=band;n175=0
  for ch,v in band.items():
    if v and v[1]==175:
      n175+=1
      if v[0]!=3 or v[0]+v[1]>178:R["ng"].append(["band",ch,v])
    elif v and v[0]!=4:R["ng"].append(["band_other",ch,v])
  if not n175:R["ng"].append(["band_none175",band])
  # MIO の mio_op の通信の音
  snd=pg.evaluate("""async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));newRunState('MT','MIO',[]);const log=[];const o=SND.se;SND.se=function(x,p){log.push([S.sc?S.sc.i:-1,x]);return o.apply(this,arguments)};
    const L=TEXT.scenes.mio_op.lines;let end=false;showScene('mio_op',()=>{end=true});for(let k=0;k<80&&!end;k++){await w(140);sceneTap()}SND.se=o;return{log:log.filter(a=>/^comm_|belt_whip/.test(a[1])),n:L.length,l1:L[1]&&[L[1][0],L[1][1],!!L[1].comm],end}}""")
  R["snd"]={"l1":snd["l1"],"end":snd["end"],"n":snd["n"]}
  lg=snd["log"];c=lambda i,x:sum(1 for a in lg if a[0]==i and a[1]==x)
  R["snd"]["l1cnt"]={x:c(1,x) for x in("comm_open","comm_blip","comm_close")};R["snd"]["l2close"]=c(2,"comm_close");R["snd"]["open_all"]=sum(1 for a in lg if a[1]=="comm_open")
  if not snd["l1"] or not snd["l1"][2]:R["ng"].append(["mio_op_l1",snd["l1"]])
  if c(1,"comm_open")!=1 or c(1,"comm_blip")<1 or c(2,"comm_close")!=1 or R["snd"]["open_all"]!=1:R["ng"].append(["mio_op_snd",R["snd"],lg[:20]])
  if not any(a[1]=="belt_whip" for a in lg):R["ng"].append(["belt_whip",lg[:20]])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
