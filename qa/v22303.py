# ★v0.22.303 AN-3 KURO アナザーの話と演出（文のいらない所）。python qa/v22303.py <html>
#  ①色かえのボス6枚・残夜2枚の絵（ART_SRC・読みこめる・第2形態の絵に変わる）②残夜の第2形態：dawn_break → zanya_phase・bgmDuck(2.4)・bgmPhase(2,{cut})
#  ③ランのはじめ：本編の KURO の op／run_start は出さず、アナザーのはじめ（文がなければ短い版 82-4）④色かえのボスの前後は会話なし・残夜の前（会話なしの回）は zanya_enter
#  ⑤夜の終わり：A1・A2 はリザルトへ／A3 は another_ed（なければ短い版・another_end の短いジングル）⑥全クリアで一枚絵を図鑑に（82-3 の行・2回目は出さない・練習はつけない）
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
SPR8=["boss1_ak","boss2_ak","hb_boss_ak","hb_boss_p2_ak","hw_boss_ak","hw_boss_p2_ak","zan_ya","zan_ya_p2"]
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  o={}
  pg.evaluate("()=>{const p=PRF();p.tutorial=1;const r=clearRecOf(p);['YUKI','HINA','MOMO','NANA','SORA','KAEDE','RIN','LUNA','MIO','KURO'].forEach(c=>{(r[c+'|MT']=r[c+'|MT']||[]).push(10)});p.unlock.nightMax=10;anotherCheck();p.another.kuro.seen=1;SAVE.auto()}")
  o["src"]=pg.evaluate("(K)=>K.map(k=>[k,!!ART_SRC[k],ART_SRC[k]&&ART_HAVE.has(ART_SRC[k].sheet)])",SPR8)
  pg.evaluate("async(K)=>{await ensureSpr(K)}",SPR8)
  o["spr"]=pg.evaluate("(K)=>K.filter(k=>!(SPR[k]&&!SPR[k].proc))",SPR8)
  # ② 第2形態
  o["phase"]=pg.evaluate("""async()=>{const se=[],au=[];const s0=SND.se;SND.se=function(id){se.push(id);return s0.apply(this,arguments)};
    const A=window.AUDIO,d0=A.bgmDuck,p0=A.bgmPhase;A.bgmDuck=function(){au.push(["duck",...arguments]);return d0.apply(this,arguments)};A.bgmPhase=function(){au.push(["phase",JSON.stringify([...arguments])]);return p0.apply(this,arguments)};
    newRunState("MT","KURO",[],null,{another:"A3"});G.row=G.map.length-1;G.path[G.row]=0;startBattleState("zan_ya");enterBattle();await new Promise(r=>setTimeout(r,300));
    B.e.hp=Math.floor(B.e.maxhp*0.45);B.ev=[];checkPhase();const art0=null;afterAct("turn",null);
    await new Promise(r=>setTimeout(r,3400));SND.se=s0;A.bgmDuck=d0;A.bgmPhase=p0;return{se,au,phased:B.e.phased}}""")
  # ③ ④ ⑤ 場面の行き先
  o["scenes"]=pg.evaluate("""()=>{newRunState("MT","KURO",[],null,{another:"A2"});showScene("run_start_kuro",()=>{});const k1=S.sc&&S.sc.key;S.sc=null;seenSet("another_a2_first");newRunState("MT","KURO",[],null,{another:"A2"});showScene("run_start_kuro",()=>{});const k2=S.sc&&S.sc.key;delete PRF().seen.another_a2_first;return{scr:SCREEN,k1,k2,bg:A.bgKey}}""")
  pg.evaluate("()=>{G=null;showTitle()}")
  o["route"]=pg.evaluate("""()=>{const W0=window.showScene,sr=window.showResult;let keys=[],res=0;
    window.showScene=function(k,d){keys.push(k);d&&d()};window.showResult=function(){res++};const out={};
    try{const run=(A,clr)=>{const k=anotherProf();k.clear=clr.slice();keys=[];newRunState("MT","KURO",[],null,{another:A});G.row=G.map.length-1;G.path[G.row]=0;nextRow();return keys.slice()};
     const sv=JSON.stringify(PRF().seen||{});
     out.a1first=run("A1",[]);out.a1again=run("A1",["A1"]);out.a2first=run("A2",[]);
     out.a3first=run("A3",[]);PRF().seen.another_boss_post=1;PRF().seen.another_ed=1;out.a3again=run("A3",["A3"]);out.res=res;
     window.showScene=W0;
     newRunState("MT","KURO",[],null,{another:"A1"});const k0=[];W0("boss1_ak_pre",()=>k0.push("done_ak"));
     PRF().seen.another_boss_pre=1;newRunState("MT","KURO",[],null,{another:"A3"});W0("zan_ya_pre",()=>k0.push("done_zan"));out.k0=k0;out.zen=S.anZEnter;
     PRF().seen=JSON.parse(sv);anotherProf().clear=[];return out}finally{window.showScene=W0;window.showResult=sr}}""")
  o["data"]=pg.evaluate("""()=>{const K=["another_a1_first","another_a1_end","another_a2_first","another_a2_end","another_a3_first","another_boss_pre","another_boss_phase2","another_boss_post","another_ed","another_ed_short","another_a1_first_short","another_a2_first_short","another_a3_first_short","roadlog_another_1","roadlog_another_2","roadlog_another_3"];
    const n={};K.forEach(k=>n[k]=TEXT.scenes[k]?TEXT.scenes[k].lines.length:-1);const sc=TEXT.scenes;
    const comm=k=>sc[k].lines.map((l,i)=>l.comm?i:-1).filter(i=>i>=0),cq=k=>sc[k].lines.map((l,i)=>l.cq?i:-1).filter(i=>i>=0),noc=k=>sc[k].lines.map((l,i)=>l.nocomm?i:-1).filter(i=>i>=0);
    return{n,c1:comm("another_a2_first"),cq1:cq("another_a2_first"),cpre:comm("another_boss_pre"),cqpre:cq("another_boss_pre"),noc:noc("another_a1_first"),bg1:[sc.another_a1_first.bg,sc.another_a1_first.bgs],bg2:sc.another_a2_end.bg,bg8:sc.another_boss_post.bgs,bg9:sc.another_ed.bgs,
      t3:sc.roadlog_another_2.title,ser:sc.another_a1_first.lines[9][2],kin:TEXT.names.KURO_IN,zd:TEXT.edesc.zan_ya,best:anT("another_res_best"),
      mc:(()=>{const s={sc:sc.another_a1_first,i:4};return mioComm(s,4)})(),mc2:(()=>{const s={sc:sc.another_boss_pre,i:1};return mioComm(s,1)})()}}""")
  pg.wait_for_timeout(300)
  # ⑥ 一枚絵
  o["cg"]=pg.evaluate("""()=>{const c=RR2.cx();const had=!!(c.img&&c.img.another_cg2);newRunState("MT","KURO",[],null,{another:"A2"});G.st.bosses=3;S.runEndG=null;runEnd(true,"A");
    const g1=(S.runGot||[]).filter(t=>/一枚絵/.test(t));const on=!!(RR2.cx().img||{}).another_cg2;
    newRunState("MT","KURO",[],null,{another:"A2"});G.st.bosses=3;runEnd(true,"S");const g2=(S.runGot||[]).filter(t=>/一枚絵/.test(t));
    newRunState("MT","KURO",[],null,{another:"A1"});G.practice=true;G.st.bosses=3;runEnd(true,"S");const pr=!!(RR2.cx().img||{}).another_cg1;
    const L=cdxItems("img").filter(x=>/^another_/.test(x.id)).map(x=>[x.id,!!x.seen]);
    return{had,g1,on,g2,pr,L}}""")
  b.close()
R["o"]=o
if any(not x[1] or not x[2] for x in o["src"]):R["ng"].append(["src",o["src"]])
if o["spr"]:R["ng"].append(["spr not loaded",o["spr"]])
ph=o["phase"]
if not ph["phased"] or "dawn_break" not in ph["se"] or "zanya_phase" not in ph["se"] or not any(a[0]=="duck" and a[1]==2.4 for a in ph["au"]) or not any(a[0]=="phase" and '"cut":true' in a[1] for a in ph["au"]):R["ng"].append(["phase",ph])
if o["scenes"]["scr"]!="scene" or o["scenes"]["k1"]!="another_a2_first" or o["scenes"]["k2"]!="another_a2_first_short" or o["scenes"]["bg"]!="highway":R["ng"].append(["start",o["scenes"]])
rt=o["route"]
if rt["a1first"]!=["another_a1_end","roadlog_another_1"] or rt["a1again"]!=[] or rt["a2first"]!=["another_a2_end","roadlog_another_2"] or rt["a3first"]!=["another_boss_post","roadlog_another_3","another_ed"] or rt["a3again"]!=["another_ed_short"] or rt["res"]!=5 or rt["k0"]!=["done_ak","done_zan"] or rt["zen"]!=1:R["ng"].append(["route",rt])
d=o["data"]
W={"another_a1_first":14,"another_a1_end":5,"another_a2_first":5,"another_a2_end":9,"another_a3_first":7,"another_boss_pre":7,"another_boss_phase2":4,"another_boss_post":6,"another_ed":15,"another_ed_short":1,"another_a1_first_short":1,"another_a2_first_short":1,"another_a3_first_short":1,"roadlog_another_1":5,"roadlog_another_2":5,"roadlog_another_3":5}
if d["n"]!=W or sum(d["n"][k] for k in list(W)[:9])!=72:R["ng"].append(["scenes",d["n"]])
if d["c1"]!=[1,3] or d["cq1"]!=[1,3] or d["cpre"]!=[1,2] or d["cqpre"]!=[] or d["noc"]!=[4,12] or d["mc"] or not d["mc2"]:R["ng"].append(["comm",d])
if d["bg1"]!=["opening",[[2,"another_cg1"],[4,"opening"]]] or d["bg2"]!="another_cg2" or d["bg8"]!=[[4,"another_cg3"]] or d["bg9"]!=[[7,"ending_garage"]]:R["ng"].append(["bg",d])
if d["t3"]!="PROJECT ZERO - ROAD LOG No.012" or d["ser"]!="serious" or d["kin"]!="クロ" or not d["zd"] or d["best"]!="自己ベスト":R["ng"].append(["data",d])
c=o["cg"]
if c["had"] or len(c["g1"])!=1 or "黒塗りの3行目" not in c["g1"][0] or not c["on"] or c["g2"] or c["pr"] or ["another_cg2",True] not in c["L"] or ["another_cg1",False] not in c["L"]:R["ng"].append(["cg",c])
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
open("/tmp/v22303.json","w").write(json.dumps(R,ensure_ascii=False))
print(json.dumps(R,ensure_ascii=False))
