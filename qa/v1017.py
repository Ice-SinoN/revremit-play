# ★v1.0.17 (A) design 30-4（v0.11.239）：KURO（car.type==="bike"）では回転をまるごと通さない＝費用 0・回転 0 のまま・帯／レッド／リミット／オーバーレブ／ブローなし・
#   番の終わりの −3000 とログなし・タコメーター（数字・ギアの倍率）なし・回転の効果は何もしない（ログもなし）・持ちこみの10枚から回転・ギア・シフトが条件のカードを外す（パーツは入る）。
#   ほかの9人は今のまま。(B) LUNA の戦闘シート作り直し（AD v2.51・受け渡し 904d1fbb＝1797248157-1f06・8064×224 の帯を 6×6 にならべ直し、画素はそのまま）。python qa/v1017.py <html>
import sys,json,pathlib,hashlib
from playwright.sync_api import sync_playwright
hp=pathlib.Path(sys.argv[1]).resolve();root=hp.parent;R={"ng":[]};errs=[]
from PIL import Image
f=root/"assets/c2/characters/LUNA/c2/revremit_chr_LUNA_c2_sheet.png"
if hashlib.sha256(f.read_bytes()).hexdigest()[:16]!="4fca277d5b2dae82" or Image.open(f).size!=(1344,1344):R["ng"].append(["LUNA sheet"])
IDS="braking slip pitboard drift pitin blip backfire cooldown oilchange dblclutch qshift clutchk ebrake heeltoe fuelcut".split()
BAD="回転|帯！|ブロー|オーバーレブ|リミット|シフト"
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(hp.as_uri());pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  one=pg.evaluate("""([IDS,BAD])=>IDS.map(id=>{newRunState('MT','KURO',[]);startBattleState('kei');B.e.hp=B.e.maxhp=999;B.e.next=999;
    B.hand=[inst(id)];B.draw=[...Array(6)].map(()=>inst('pitboard'));B.gas=9;const r0=B.rpm,L0=B.log.length,p=preview(B.hand[0]);playCard(0,false);const L=B.log.slice(L0);
    const card=L.find(x=>x.startsWith('▶'))||'';return{id,ok:p.ok,txt:p.txt,danger:p.danger||null,r0,r1:B.rpm,cost:costOf(inst(id)),bad:L.filter(x=>new RegExp(BAD).test(x)),over:!!B.over,
      onlyCard:['clutchk','ebrake','heeltoe','fuelcut'].includes(id)?L.length===1:null,card}})""",[IDS,BAD])
  for o in one:
    if o["r0"]!=0 or o["r1"]!=0 or o["cost"]!=0 or o["bad"] or o["over"] or o["danger"] or "回転" in (o["txt"] or "") or o["onlyCard"] is False:R["ng"].append(["15枚",o])
    if (o["id"]=="qshift")==o["ok"]:R["ng"].append(["打てる／打てない",o["id"],o["ok"]])
  R["one"]=len(one)
  five=pg.evaluate("""(BAD)=>{newRunState('MT','KURO',[]);startBattleState('kei');B.e.hp=B.e.maxhp=9999;const r=[];
    for(let t=0;t<5&&!B.over;t++){B.e.next=1e9;B.hand=['slip','pitin','braking'].map(i=>inst(i));B.draw=[...Array(9)].map(()=>inst('braking'));B.gas=9;const L0=B.log.length,pt=B.pTurns;
      for(let k=0;k<3&&!B.over&&B.pTurns===pt&&B.hand.length;k++)playCard(0,false);const mid=B.rpm;if(B.pTurns===pt)turnEnd(false);
      r.push({mid,after:B.rpm,over:!!B.over,hp:G.hp,bad:B.log.slice(L0).filter(x=>new RegExp(BAD).test(x))})}
    const h=G.hp;ENEMY_OPS.rev(B.e,3000);return{r,erev:B.rpm,eover:!!B.over}}""",BAD)
  if len(five["r"])!=5 or any(x["mid"] or x["after"] or x["over"] or x["bad"] for x in five["r"]) or five["erev"]:R["ng"].append(["5番",five])
  ui=pg.evaluate("""()=>{PRF().unlock.chars=CHAR_ORDER.slice();newRunState('MT','KURO',[]);startBattleState('kei');enterBattle();renderBattle();
    const k={noRev:noRev(),tachn:!!document.querySelector('#ui .tachn'),tachm:!!document.querySelector('#ui .tachm'),red:inRed()};
    let called=0;const mb=meterBike;meterBike=function(){called++;return mb.apply(this,arguments)};try{if(window.METER&&METER.blank)meterC2(document.createElement('canvas').getContext('2d'),0,0);else called=-1}finally{meterBike=mb}k.bike=called;
    newRunState('MT','YUKI',[]);startBattleState('kei');enterBattle();renderBattle();k.yTachm=!!document.querySelector('#ui .tachm');k.yNoRev=noRev();return k}""")
  R["ui"]=ui
  if not ui["noRev"] or ui["tachn"] or ui["tachm"] or ui["red"] or ui["bike"]==0 or not ui["yTachm"] or ui["yNoRev"]:R["ng"].append(["メーター",ui])
  mc=pg.evaluate("""()=>{const m={char:'YUKI',rank:'S',cards:[{id:'qshift'},{id:'rinkai'},{id:'tsurara'},{id:'braking'},{id:'slip'}],part:'turbo'};
    newRunState('MT','KURO',[m]);const k=G.deck.filter(c=>c.mc).map(c=>c.id),kp=G.parts.includes('turbo');
    newRunState('MT','HINA',[m]);const h=G.deck.filter(c=>c.mc).map(c=>c.id);return{k,kp,h,cond:['qshift','rinkai','tsurara'].map(id=>[id,revCondCard(id)])}}""")
  R["mc"]=mc
  if sorted(mc["k"])!=["braking","slip"] or not mc["kp"] or len(mc["h"])!=5 or not all(c for _,c in mc["cond"]):R["ng"].append(["持ちこみ",mc])
  oth=pg.evaluate("""()=>CHAR_ORDER.filter(c=>c!=='KURO').map(ch=>{newRunState('MT',ch,[]);startBattleState('kei');B.e.hp=B.e.maxhp=999;B.e.next=999;const r0=B.rpm;
    B.hand=[inst('slip')];B.draw=[...Array(4)].map(()=>inst('pitboard'));B.gas=9;const L0=B.log.length;playCard(0,false);const r1=B.rpm;turnEnd(false);
    return{ch,noRev:noRev(),r0,up:r1-r0,cost:costOf(inst('slip')),endLog:B.log.slice(L0).some(x=>x.startsWith('ターン終わり：回転'))}})""")
  R["others"]=[o["ch"] for o in oth]
  for o in oth:
    if o["noRev"] or o["cost"]<=0 or o["up"]<=0 or not o["endLog"]:R["ng"].append(["ほかの子",o])
  if len(oth)!=9:R["ng"].append(["ほかの子の数",len(oth)])
  b.close()
R["errs"]=errs[:3]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
