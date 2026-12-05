# ★v0.22.301 AN-1 KURO アナザー（design 27-5・27-6・27-7）：データと開発用の入口。python qa/v22301.py <html>
#  ①表（ANOTHER_KURO・ANOTHER_HP）②借りる夜（G.night・夜の顔なし・3エリア 13/14/15・ボスとエリートの差しかえ）③色かえの敵は、もとと同じ数（体力も同じ式）
#  ④ANOTHER_HP がその夜の敵にかかる ⑤残夜（2形態・番の終わりの防御 +8・最大 +16）⑥ランの終わり（本編の印に入れない・clear／best・練習はつけない・ランの記録の直しも数えない）
#  ⑦anotherCheck（10人 × NIGHT 10）⑧開発用の入口（フラグなしで出ない・フラグで A1〜A3 → マップ）⑨本編の夜はそのまま
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
WANT={"A1":[6,["street","touge","harbor"],["boss1_ak","boss2_ak","hb_boss_ak"],["another_wraith","another_downhill","another_hb_quay"]],
      "A2":[7,["highway","harbor","street"],["hw_boss_ak","hb_boss_ak","boss1_ak"],["another_hw_long","another_hb_quay","another_wrecker"]],
      "A3":[8,["harbor","highway","circuit"],["hb_boss_ak","hw_boss_ak","zan_ya"],["another_hb_quay","another_hw_long","another_wrecker"]]}
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  v=pg.evaluate("""()=>{const o={tab:{},runs:{},bad:[],clone:[]};
    for(const[A,a]of Object.entries(ANOTHER_KURO))o.tab[A]=[a.night,a.areas,a.boss,a.elite];o.hp=Object.assign({},ANOTHER_HP);
    // ③ もとと同じ数（絵と akOf だけちがう）
    const strip=E=>{const x=JSON.parse(JSON.stringify(E));delete x.art;delete x.akOf;if(x.phase)delete x.phase.art;return JSON.stringify(x)};
    [["boss1_ak","boss1"],["boss2_ak","boss2"],["hw_boss_ak","hw_boss"],["hb_boss_ak","hb_boss"],["another_wraith","wraith"],["another_downhill","downhill"],["another_wrecker","wrecker"],["another_hw_long","hw_long"],["another_hb_quay","hb_quay"]].forEach(([k,b])=>{
      if(!ENEMIES[k])o.clone.push([k,"none"]);else if(strip(ENEMIES[k])!==strip(ENEMIES[b])||ENEMIES[k].akOf!==b||ENEMIES[k].art!==k)o.clone.push([k,"diff"])});
    o.zan=ENEMIES.zan_ya&&{hp:ENEMIES.zan_ya.hp,spd:ENEMIES.zan_ya.spd,pat:ENEMIES.zan_ya.pat,ph:ENEMIES.zan_ya.phase,rank:ENEMIES.zan_ya.rank,wg:ENEMIES.zan_ya.weakGear||null};
    // ② ④
    for(const A of Object.keys(ANOTHER_KURO)){newRunState("MT","KURO",[],null,{another:A,night:2});const r={night:G.night,another:G.another,areas:AREAS.map(x=>x.key),rows:AREAS.map(x=>x.rows),boss:AREAS.map(x=>x.boss),elite:AREAS.map(x=>x.elite),face:(nightFace(G.night)||{}).n,mapRows:G.map.length,hpEq:[],mul:[]};
      AREAS.forEach((ar,i)=>{const s=G.map.findIndex(row=>row[0].a===i);G.row=s+1;const bk=ar.boss,ek=ar.elite;
        for(const k of[bk,ek]){startBattleState(k);const h=B.e.maxhp;const base=ENEMIES[k].akOf;
          if(base){const sv=ar.boss,se=ar.elite;if(k===bk)ar.boss=base;else ar.elite=base;startBattleState(base);const h0=B.e.maxhp;ar.boss=sv;ar.elite=se;r.hpEq.push([k,h,h0])}
          const hv=ANOTHER_HP[A];ANOTHER_HP[A]=hv*1.2;startBattleState(k);const h2=B.e.maxhp;ANOTHER_HP[A]=hv;r.mul.push([k,h,h2])}});
      o.runs[A]=r}
    // ⑤ 残夜
    {newRunState("MT","KURO",[],null,{another:"A3"});G.row=G.map.length-1;startBattleState("zan_ya");const e=B.e;const z={hp:e.maxhp};e.hp=Math.floor(e.maxhp*0.45);checkPhase();z.ph=[e.phased,e.spd,JSON.stringify(e.pat)];
      const bl=[];G.hp=99999;G.maxhp=99999;for(let i=0;i<4;i++){enemyStep();bl.push(e.block)}z.bl=bl;e.block=0;enemyStep();z.after0=e.block;
      // 第1形態では足さない
      startBattleState("zan_ya");B.e.block=0;G.hp=99999;const b1=[];for(let i=0;i<3;i++){enemyStep();b1.push(B.e.block)}z.p1=b1;o.zan2=z}
    // ⑥ ランの終わり
    {const p=PRF(),cr0=JSON.stringify(clearRecOf(p)),nm0=p.unlock.nightMax||0,ch0=JSON.stringify(p.unlock.chars),pts0=(treeData("KURO").pts||0),log0=p.log||0;
      newRunState("MT","KURO",[],null,{another:"A1"});G.st.bosses=3;S.runEndG=null;runEnd(true,"S");
      const k=p.another&&p.another.kuro;o.end1={clear:k&&k.clear.slice(),best:k&&Object.assign({},k.best),cr:JSON.stringify(clearRecOf(p))===cr0,nm:(p.unlock.nightMax||0)===nm0,chars:JSON.stringify(p.unlock.chars)===ch0,pts:(treeData("KURO").pts||0)-pts0,log:(p.log||0)-log0};
      newRunState("MT","KURO",[],null,{another:"A1"});G.st.bosses=3;runEnd(true,"A");o.best2=p.another.kuro.best.A1;
      newRunState("MT","KURO",[],null,{another:"A2"});G.st.bosses=1;runEnd(false,"C");o.lose=p.another.kuro.clear.includes("A2");
      newRunState("MT","KURO",[],null,{another:"A3"});G.practice=true;G.st.bosses=3;runEnd(true,"SSS");o.prac=p.another.kuro.clear.includes("A3");
      // ランの記録の直し（clearRecRepair）はアナザーを数えない
      const L=typeof rlList==="function"?rlList():null;o.rlKind=L?"ok":typeof p.runlog;
      if(L){const x={at:Date.now()+9e9,res:"clear",night:8,char:"KURO",mode:"MT",another:"A3",farm:0};L.unshift(x);clearRecRepair(p);o.rep={cr:JSON.stringify(clearRecOf(p))===cr0,nm:(p.unlock.nightMax||0)===nm0};const i=L.indexOf(x);if(i>=0)L.splice(i,1)}}
    // ⑦ anotherCheck
    {const p=PRF(),sv=JSON.stringify(p.clearRec||{}),svA=JSON.stringify(p.another||{});p.another={kuro:{open:0,at:0,seen:0,clear:[],best:{}}};const r=clearRecOf(p);const ten=["YUKI","HINA","MOMO","NANA","SORA","KAEDE","RIN","LUNA","MIO","KURO"];
      ten.slice(0,9).forEach(c=>{(r[c+"|"+(c==="MIO"?"AT":"MT")]=r[c+"|"+(c==="MIO"?"AT":"MT")]||[]).push(10)});const c9=anotherCheck(p);
      (r["KURO|MT"]=r["KURO|MT"]||[]).push(11);const c10=anotherCheck(p),k=p.another.kuro,again=anotherCheck(p);o.chk={c9,c10,open:k.open,seen:k.seen,at:k.at>0,again,build:window.RR_BUILD};
      p.clearRec=JSON.parse(sv);p.another=JSON.parse(svA)}
    // ⑨ 本編
    newRunState("MT","KURO",[],null,{night:6});o.main={another:G.another,areas:AREAS.map(x=>x.key),boss:AREAS.map(x=>x.boss),face:(nightFace(6)||{}).n};
    newRunState("MT","KURO",[],null,{night:3});o.n3rows=G.map.length;newRunState("MT","KURO",[],null,{night:8});G.row=G.map.length-1;startBattleState("boss3");o.b3n8=B.e.maxhp;
    o.dev0=!!document.querySelector("#ui .anDev");return o}""")
  # ⑧ 開発用の入口
  pg.evaluate("()=>{localStorage.setItem('rr_another_dev','1');G=null;B=null;showTitle()}")
  pg.wait_for_timeout(300)
  d=pg.evaluate("()=>({n:document.querySelectorAll('#ui .anDev .anDevB').length,labels:[...document.querySelectorAll('#ui .anDev .anDevB')].map(x=>x.textContent)})")
  pg.click("#ui .anDev .anDevB[data-a='A3']")
  ok=True
  try:pg.wait_for_function("typeof G!=='undefined'&&G&&G.another==='A3'",timeout=8000)
  except Exception as e:ok=False
  # エリアの入り口の話・札を進める
  for i in range(30):
    if pg.evaluate("window.SCREEN")=="map":break
    pg.mouse.click(427,300);pg.wait_for_timeout(250)
  d2=pg.evaluate("()=>({scr:window.SCREEN,an:G&&G.another,ch:G&&G.char,night:G&&G.night,areas:AREAS.map(a=>a.key),spr:['another_hb_quay','another_hw_long','another_wrecker'].map(k=>!!(SPR[k]&&!SPR[k].proc))})")
  pg.evaluate("()=>localStorage.removeItem('rr_another_dev')")
  b.close()
R["v"]={k:v.get(k) for k in ("b3n8","rlKind","tab","hp","zan","zan2","end1","best2","lose","prac","rep","chk","main","dev0","clone")};R["runs"]={A:{k:x[k] for k in ("night","another","areas","rows","face","mapRows")} for A,x in v["runs"].items()};R["dev"]=[d,d2,ok]
for A,w in WANT.items():
  if v["tab"].get(A)!=w:R["ng"].append(["tab",A,v["tab"].get(A)])
  r=v["runs"][A]
  if r["night"]!=w[0] or r["another"]!=A or r["areas"]!=w[1] or r["boss"]!=w[2] or r["elite"]!=w[3] or r["rows"]!=[13,14,15] or r["face"]!="ANOTHER" or r["mapRows"]!=v["n3rows"]:R["ng"].append(["run",A,r])
  for k,h,h0 in r["hpEq"]:
    if h!=h0:R["ng"].append(["hp!=orig",A,k,h,h0])
  for k,h,h2 in r["mul"]:
    if abs(h2-h*1.2)>2.5:R["ng"].append(["ANOTHER_HP",A,k,h,h2])
if v["hp"]!={"A1":1.75,"A2":1.25,"A3":1}:  # ★v0.22.304 AN-4 LD 11-210
 R["ng"].append(["ANOTHER_HP",v["hp"]])
if v["clone"]:R["ng"].append(["clone",v["clone"]])
z=v["zan"]
if not z or z["hp"]!=560 or z["spd"]!=14 or z["pat"]!=[["atk",22],["multi",9,3],["blk",26]] or z["rank"]!="boss" or z["wg"] or z["ph"]["at"]!=0.5 or z["ph"]["spd"]!=15 or z["ph"]["pat"]!=[["atk",30],["blk",30],["multi",11,3]] or z["ph"]["endBlk"]!=[8,16]:R["ng"].append(["zan_ya",z])
z2=v["zan2"]
if z2["ph"][0]!=True or z2["ph"][1]!=15:R["ng"].append(["zan phase",z2])
# 第2形態：手（atk30・blk30・multi）のあとに +8。blk の番は 30+8。防御は次の番のはじめに消える（防御の持ちこしなし）＝+8 の残りだけ持ちこす（最大 16）
if max(z2["bl"])>30+16 or min(z2["bl"])<8:R["ng"].append(["zan endBlk",z2["bl"]])
if any(x>0 and x<8 for x in z2["p1"]) or 0 not in z2["p1"]:R["ng"].append(["zan p1",z2["p1"]])
e=v["end1"]
if e["clear"]!=["A1"] or e["best"]!={"A1":"S"} or not e["cr"] or not e["nm"] or not e["chars"] or e["pts"]<=0 or e["log"]<=0:R["ng"].append(["end1",e])
if v["best2"]!="S":R["ng"].append(["best2",v["best2"]])
if v["lose"]:R["ng"].append(["lose marked"])
if v["prac"]:R["ng"].append(["practice marked"])
if not v.get("rep") or (not v["rep"]["cr"] or not v["rep"]["nm"]):R["ng"].append(["repair",v["rep"]])
c=v["chk"]
if c["c9"] or not c["c10"] or c["open"]!=1 or c["seen"]!=0 or not c["at"] or c["again"]:R["ng"].append(["check",c])
m=v["main"]
if m["another"] is not None or m["areas"]!=["street","touge","highway","circuit"] or m["face"]=="ANOTHER":R["ng"].append(["main",m])
if v["dev0"]:R["ng"].append(["dev shown without flag"])
if d["n"]!=3 or d["labels"]!=["A1","A2","A3"]:R["ng"].append(["dev bar",d])
if not ok or d2["scr"]!="map" or d2["an"]!="A3" or d2["ch"]!="KURO" or d2["night"]!=8 or d2["areas"]!=["harbor","highway","circuit"] or not all(d2["spr"]):R["ng"].append(["dev start",d2,ok])
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
open("/tmp/v22301.json","w").write(json.dumps(R,ensure_ascii=False))
print(json.dumps(R,ensure_ascii=False))
