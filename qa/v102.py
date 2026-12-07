# ★v1.0.2（AD・シナリオの最後の見回し）：ボスの字の暗い帯・設定の行・キャラ選びの説明・night3_first を KURO／アナザーで出さない・リザルトの2行目・マップの名前。python qa/v102.py <html>
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[],"n":0};errs=[]
OV="""(a,b)=>a.left<b.right-0.5&&b.left<a.right-0.5&&a.top<b.bottom-0.5&&b.top<a.bottom-0.5"""
def page(b,vw,vh,fz):
  pg=b.new_page(viewport={"width":vw,"height":vh});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000);pg.evaluate("document.fonts.ready.then(()=>1)")
  pg.evaluate(f"()=>{{OPTS.fsz='{fz}';try{{fsAll()}}catch(e){{}}}}");return pg
with sync_playwright() as p:
  b=p.chromium.launch()
  for vw,vh in [(1280,720),(844,390),(667,375)]:
    for fz in ["m","l"]:
      pg=page(b,vw,vh,fz);k=[vw,fz]
      # 1 ボス
      for key in ["boss2","boss1","boss3"]:
        v=pg.evaluate("""([key,OVs])=>{const OV=eval(OVs);newRunState('MT','YUKI',[]);startBattleState(key);enterBattle();renderBattle();try{fsAll()}catch(e){}
          const q=s=>{const e=document.querySelector('#ui '+s);return e?e.getBoundingClientRect():null},g=q('.gim.boss'),w=q('.weakt'),it=q('.intent'),cn=[...document.querySelectorAll('#ui .small.dim.ra')].map(e=>e.getBoundingClientRect()).find(r=>r.top<it.top+20);
          const bg=s=>{const e=document.querySelector('#ui '+s);return e?getComputedStyle(e).backgroundImage.includes('gradient'):true};
          return{gw:g&&w?w.top>=g.bottom-0.5:true,band:bg('.gim.boss')&&bg('.weakt'),cnt:cn?!OV(cn,it):true}}""",[key,OV]);R["n"]+=1
        pg.wait_for_timeout(50)
        if not all(v.values()):R["ng"].append(k+["boss",key,v])
      # 2 設定
      if vw<1280:
        v=pg.evaluate("""(OVs)=>{const OV=eval(OVs);newRunState('MT','YUKI',[]);startBattleState('kei');enterBattle();renderBattle();showOpts();try{fsAll()}catch(e){}
          const sc=document.querySelector('#modal .opscroll'),mo=document.querySelector('#modal .opmore');const over=sc.scrollHeight>sc.clientHeight+2;
          const lab=[...sc.querySelectorAll('.oprow>span:first-child')].filter(e=>e.getBoundingClientRect().height>parseFloat(getComputedStyle(e).lineHeight)*1.5+1).map(e=>e.textContent);
          const on1=mo&&!mo.classList.contains('off');sc.scrollTop=sc.scrollHeight;return new Promise(r=>setTimeout(()=>{const last=[...sc.querySelectorAll('.oprow')].pop().getBoundingClientRect(),sr=sc.getBoundingClientRect();
            const row=document.querySelector('#modal .opts>.row').getBoundingClientRect();r({over,on1,off2:mo?mo.classList.contains('off'):null,lab,lastIn:last.bottom<=sr.bottom+1&&!OV(last,row)});try{optsClose()}catch(e){}},150))}""",OV);R["n"]+=1
        if v["lab"] or not v["lastIn"] or (v["over"] and (not v["on1"] or not v["off2"])):R["ng"].append(k+["opts",v])
      # 3 キャラ選び（10人）
      v=pg.evaluate("""async(OVs)=>{const OV=eval(OVs);PRF().unlock.chars=CHAR_ORDER.slice();const out=[];for(const c of CHAR_ORDER){PRF().char=c;S.csSel=c;showCharSel();try{fsAll()}catch(e){};await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
          const ln=document.querySelector('#ui .csdesc .csline'),dk=document.querySelector('#ui .csdesc .csdeck'),car=document.querySelector('#ui .cscar');if(!ln)continue;
          const clamp=ln.classList.contains('csclamp'),cut=!clamp&&ln.scrollHeight>ln.clientHeight+1,hit=OV(ln.getBoundingClientRect(),dk.getBoundingClientRect());
          const lh=parseFloat(getComputedStyle(car).lineHeight)||14,carW=car.scrollWidth>car.clientWidth+1,car2=car.getBoundingClientRect().height>lh*1.5*(document.querySelector('#stage').getBoundingClientRect().height/360)+1;
          if(cut||hit||carW||car2)out.push([c,{cut,hit,carW,car2}])}return out}""",OV);R["n"]+=1
      if v:R["ng"].append(k+["chars",v])
      pg.close()
  # 4 night3_first：KURO・アナザーでは出ない／YUKI は出る
  pg=page(b,1280,720,"m")
  v=pg.evaluate("""async()=>{const r={};const sh=window.showScene;let seen=[];window.showScene=(k,d)=>{seen.push(k);d&&d()};
    try{for(const [c,o] of [['YUKI',{}],['KURO',{}],['KURO',{another:'A1'}]]){seen=[];delete SAVE.cur.profile.seen.night3_first;newRunState('MT',c,[],undefined,Object.assign({},runOpts(),{night:6},o));G.night=6;let done=0;blowIntro(()=>{done=1});r[c+(o.another||'')]=[seen.slice(),done]}}finally{window.showScene=sh}return r}""")
  R["blow"]=v
  if "night3_first" not in v["YUKI"][0] or v["KURO"][0] or v["KUROA1"][0] or not v["KURO"][1] or not v["KUROA1"][1]:R["ng"].append(["blowIntro",v])
  # 5 リザルト：2行目
  v=pg.evaluate("""()=>{const o={};for(const [c,a] of [['YUKI',null],['KURO',null],['KURO','A1']]){newRunState('MT',c,[],undefined,Object.assign({},runOpts(),{night:6},a?{another:a}:{}));B=null;showResult(false);
     const l=[...document.querySelectorAll('#ui .rsl')].map(e=>e.textContent);o[c+(a||'')]=[l[1]||'',[...document.querySelectorAll('#ui .rsl')].every(e=>getComputedStyle(e).backgroundImage.includes('gradient'))]}return o}""")
  R["res"]=v
  if "シフト" not in v["YUKI"][0] or "NIGHT" not in v["YUKI"][0] or "シフト" in v["KURO"][0] or "夜 A1" not in v["KUROA1"][0] or "NIGHT" in v["KUROA1"][0] or not all(x[1] for x in v.values()):R["ng"].append(["result",v])
  pg.close()
  # 6 マップの名前：点の幅に入る・となりと重ならない
  for vw,vh in [(844,390),(667,375),(1280,720)]:
    for fz in ["m","l"]:
      pg=page(b,vw,vh,fz)
      for ch,nt in [("MOMO",4),("YUKI",8),("KURO",10)]:
        v=pg.evaluate("""([ch,nt,OVs])=>{const OV=eval(OVs);PRF().unlock.chars=CHAR_ORDER.slice();newRunState('MT',ch,[],undefined,Object.assign({},runOpts(),{night:nt}));showMap();try{fsAll()}catch(e){}
          const L=[...document.querySelectorAll('#ui .node .nl')],r=L.map(e=>e.getBoundingClientRect());const wide=L.filter(e=>e.scrollWidth>e.clientWidth+1||e.getBoundingClientRect().width>e.parentNode.getBoundingClientRect().width+1).map(e=>e.textContent);
          const hit=[];for(let i=0;i<r.length;i++)for(let j=i+1;j<r.length;j++)if(OV(r[i],r[j]))hit.push([L[i].textContent,L[j].textContent]);
          const bg=L.every(e=>getComputedStyle(e).backgroundColor!=='rgba(0, 0, 0, 0)');return{n:L.length,wide,hit,bg}}""",[ch,nt,OV]);R["n"]+=1
        if v["wide"] or v["hit"] or not v["bg"] or v["n"]<5:R["ng"].append([vw,fz,"map",ch,nt,v])
      pg.close()
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
