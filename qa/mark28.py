# ★design 28 キャラの後ろの印（印の層・RIN・SORA・v0.11.230 のずらし）。強さは変えない。python qa/mark28.py <html>
# 8サイズ × 文字3つ：設定の行「キャラの後ろの印 入／切」がはみ出さない。8サイズ：印の箱（高さ＝キャラ ×1.1・足元・敵の 16px 手前）、
# 画面の高さ 96px 未満では出さない、重なりの順（印 → 味方・敵）、消す時（会話の小窓・カットイン・第2形態）と戻る、入／切、RIN・SORA の動き。
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[],"n":0};errs=[]
SIZES=[(1280,720),(1920,1080),(1536,864),(1366,768),(2560,1440),(844,390),(667,375),(956,440)]
BAT="""(ch)=>{PRF().unlock.chars=CHAR_ORDER.slice();OPTS.markOn=1;newRunState('MT',ch,[]);startBattleState('kei');enterBattle();renderBattle();document.querySelectorAll('#ui .toast2,#ui .duo').forEach(e=>e.remove());if(A3x())0}""".replace("if(A3x())0","")
with sync_playwright() as p:
  b=p.chromium.launch()
  for vw,vh in SIZES:
    pg=b.new_page(viewport={"width":vw,"height":vh});pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000);pg.evaluate("document.fonts.ready.then(()=>1)")
    # 設定の行
    for fz in ["s","m","l"]:
      v=pg.evaluate(f"""()=>{{OPTS.fsz='{fz}';try{{fsAll()}}catch(e){{}};newRunState('MT','YUKI',[]);showMap();showOpts();try{{fsAll()}}catch(e){{}};const r=document.querySelector('#modal .markrow');if(!r)return null;
        const box=document.querySelector('#modal .box').getBoundingClientRect(),rr=r.getBoundingClientRect(),bs=[...r.querySelectorAll('button')];
        const out=bs.some(x=>{{const t=x.getBoundingClientRect();return t.right>box.right-1||t.right>rr.right+1}}),lab=r.firstElementChild.getBoundingClientRect(),h=bs.map(x=>Math.round(x.getBoundingClientRect().height));
        const res={{n:bs.length,out,labH:Math.round(lab.height),h,sel:bs.filter(x=>x.classList.contains('main')).map(x=>x.dataset.mark),txt:r.textContent}};try{{optsClose()}}catch(e){{closeModal()}}return res}}""");R["n"]+=1
      if not v or v["n"]!=2 or v["out"] or v["labH"]>v["h"][0]+2 or v["sel"]!=["1"] or "後ろの印" not in v["txt"]:R["ng"].append([vw,fz,"opts",v])
    pg.evaluate("()=>{OPTS.fsz='m';try{fsAll()}catch(e){}}")
    for ch in ["RIN","SORA","LUNA","KURO"]:  # ★v1.0.8 版2（LUNA・KURO）も同じ層・同じ置き方
      pg.evaluate(BAT,ch);pg.wait_for_timeout(500)
      v=pg.evaluate("""()=>{const bx=MARK.box,c=document.getElementById('cv'),k=c.getBoundingClientRect().height/RES.H;let h=0;try{const cv=frameOf(PSPR(),'stand',0),d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;let t=-1,bb=-1;for(let y=0;y<cv.height;y++){for(let i=0;i<cv.width;i++)if(d[(y*cv.width+i)*4+3]>40){if(t<0)t=y;bb=y;break}}h=bb-t+1}catch(e){}
        const H=Math.round(h*1.1);return{bx,H,px:H*k,ex:A.E.x,px0:A.P.x,foot:A.P.y,a:MARK.a,small:MARK.small}}""");R["n"]+=1
      # ★design v0.11.231 28-1b：96px 以上＝ふつう（0.45）・64〜96px＝小さい形（0.55）・64px 未満は出さない
      sm=pg.evaluate("()=>[MARK.small,MARK.al]");v["form"]=sm;R.setdefault("forms",{})[f"{vw}:{ch}"]=[round(v["px"]),sm]
      if v["px"]<64:
        if v["bx"]:R["ng"].append([vw,ch,"tiny shown",v])
        continue
      if (v["px"]<96)!=bool(sm[0]) or sm[1]!=(0.55 if v["px"]<96 else 0.45):R["ng"].append([vw,ch,"form",v])
      bx=v["bx"]
      # ★design v0.11.230：後ろ（敵と反対）へ幅の 0.4 倍ずらす・左はしは 4px で止める・右は敵の足元 −16
      want=max(v["px0"]-0.4*bx["w"],4+bx["w"]/2) if bx else 0
      if not bx or bx["h"]!=v["H"] or abs(bx["y"]+bx["h"]-v["foot"])>0.5 or bx["x"]+bx["w"]>v["ex"]-16+0.5 or bx["x"]<4-0.01 or abs(bx["mx"]-want)>0.5 or bx["w"]>bx["h"]+0.5 or v["a"]<0.99:R["ng"].append([vw,ch,"box",v]);continue
      # ★AD v2.30：左はしで切らない（ずらす量を減らして、印の左はしを画面の左から 4px に置く・幅は切らない）
      le=pg.evaluate("()=>{const x0=A.P.x;A.P.x=30;const b=markBox();A.P.x=x0;return b}")
      if not le or abs(le["x"]-4)>0.01 or abs(le["w"]-bx["w"])>0.01:R["ng"].append([vw,ch,"left edge",le])
      # 重なりの順：1フレームの中で 印 → キャラ（drawSprite）
      o=pg.evaluate("""()=>new Promise(r=>{const L=[],m=window.markDraw,s=window.drawSprite;window.markDraw=function(g){L.push('mark');return m.apply(this,arguments)};window.drawSprite=function(){L.push('spr');return s.apply(this,arguments)};
        setTimeout(()=>{window.markDraw=m;window.drawSprite=s;r(L.slice(0,6))},120)})""")
      if not o or o[0]!="mark" or o[1:3]!=["spr","spr"]:R["ng"].append([vw,ch,"order",o])
      if vw!=1280:continue
      # 消す時と戻る
      def hid(js,ms=260):
        pg.evaluate("()=>{"+js+"}");pg.wait_for_timeout(ms);return pg.evaluate("()=>[MARK.hid,+MARK.a.toFixed(2)]")
      h1=hid("toast2('みお：テストの会話',200,1500)");h1b=hid("document.querySelectorAll('#ui .toast2').forEach(e=>e.remove())")
      h2=hid("toast2('MT：パーフェクトで伸びる',200,1500)");pg.evaluate("()=>document.querySelectorAll('#ui .toast2').forEach(e=>e.remove())")
      h3=hid("const d=document.createElement('div');d.id='ogcut';document.getElementById('stage').appendChild(d)");h3b=hid("document.getElementById('ogcut').remove()")
      h4=hid("phaseSnd()",300);pg.wait_for_timeout(1200);h4b=pg.evaluate("()=>[MARK.hid,+MARK.a.toFixed(2)]")
      h5=hid("markSet(0)");pg.evaluate("()=>{try{closeModal()}catch(e){}}");h5v=pg.evaluate("()=>[OPTS.markOn,MARK.box]");h6=hid("markSet(1);try{closeModal()}catch(e){}")
      R.setdefault("hide",{})[ch]=[h1,h1b,h2,h3,h3b,h4,h4b,h5,h5v,h6]
      if h1!=["talk",0] or h1b[1]!=1 or h2[1]!=1 or h3!=["ogcut",0] or h3b[1]!=1 or h4!=["phase",0] or h4b[1]!=1 or h5[1]!=0 or h5v!=[0,None] or h6[1]!=1:R["ng"].append([ch,"hide",R["hide"][ch]])
      # 子ごとの動き（前の値との差）
      if ch in("LUNA","KURO"):continue  # 動きは下の版2の確かめで見る
      if ch=="RIN":
        m=pg.evaluate("""()=>new Promise(r=>{const o={};B.piece=null;B.pieceT=0;setTimeout(()=>{B.piece='rook';B.pieceT=3;setTimeout(()=>{const s=MARK_ST();o.up=[s.p,s.t,performance.now()-s.pop<400];B.pieceT=2;setTimeout(()=>{o.dot=[MARK_ST().fadeDot.length];
          B.piece='queen';B.pieceT=2;setTimeout(()=>{const s=MARK_ST();o.q=[s.p,performance.now()-s.pop<400];B.piece=null;B.pieceT=0;setTimeout(()=>{const s=MARK_ST();o.gone=[s.p,s.old];setTimeout(()=>{o.after=[MARK_ST().old];r(o)},300)},60)},60)},60)},60)},60)})""".replace("MARK_ST()","MARK.st.RIN"))
        R["rin"]=m
        if m["up"]!=["rook",3,True] or m["dot"]!=[1] or m["q"]!=["queen",True] or m["gone"]!=[None,"queen"] or m["after"]!=[None]:R["ng"].append(["rin anim",m])
      else:
        m=pg.evaluate("""()=>new Promise(r=>{const o={};B.staff=[];setTimeout(()=>{B.staff=['r','b'];setTimeout(()=>{const s=MARK.st.SORA;o.born=[s.n.join(''),s.born.filter(x=>x!=null).length];B.staff=['r','b','g'];setTimeout(()=>{B.staff=['g'];setTimeout(()=>{const s=MARK.st.SORA;o.gone=[s.n.join(''),s.gone.map(x=>x[1]).sort().join('')];
          setTimeout(()=>{o.after=MARK.st.SORA.gone.length;r(o)},300)},60)},60)},60)},60)})""")
        R["sora"]=m
        if m["born"]!=["rb",2] or m["gone"]!=["g","br"] or m["after"]!=0:R["ng"].append(["sora anim",m])
    # ★v1.0.7 版1の絵（受け渡し 1796777226-429c・AD OK）：11ファイルが一覧にあり、絵が読める（http で回したとき＝一覧が読めるとき）
    art=pg.evaluate("""()=>new Promise(r=>{const L=[...ART_HAVE].filter(x=>x.includes('/mark/'));if(ART_HAVE.size<100)return r({skip:1});let n=0,ok=0;const P=L.filter(x=>x.endsWith('.png'));
      P.forEach(p=>{const i=new Image();i.onload=()=>{ok++;if(++n===P.length)fin()};i.onerror=()=>{if(++n===P.length)fin()};i.src=p});function fin(){r({n:L.length,png:P.length,ok,slots:MARK.parts.slots.length,dots:MARK.parts.rin_dot_slots.length})}})""")
    R.setdefault("art",{})[vw]=art
    if not art.get("skip") and (art["n"]!=18 or art["ok"]!=17 or art["slots"]!=8 or art["dots"]!=3):R["ng"].append([vw,"mark art",art])
    # ★版2の準備：KURO の心拍の線（AD v2.31）。v1.0.7 では出さない（MARK_ON）・入れると線とグリッチの動き
    if True:  # ★v1.0.9 8サイズとも（四角が行・メーター・体にかからない）
      pg.evaluate(BAT,"KURO");pg.wait_for_timeout(300)
      k0=pg.evaluate("()=>[!!MARK.box,!!MARK_ON.KURO,!!MARK_ON.LUNA]")
      if k0!=[True,True,True]:R["ng"].append(["v2 not on",k0])
      kv=pg.evaluate("""()=>new Promise(r=>{MARK_ON.KURO=1;document.querySelectorAll('#ui .toast2').forEach(e=>e.remove());B.hr=60;B.gl=0;B.fallNext=0;const o={};
        setTimeout(()=>{o.box=!!MARK.box;B.gl=3;setTimeout(()=>{const s=MARK.st.KURO;o.born=s.born.filter(x=>x!=null).length;B.gl=1;setTimeout(()=>{o.gone=MARK.st.KURO.gone.length;B.fallNext=1;setTimeout(()=>{o.flat=performance.now()-MARK.st.KURO.flatT<300;
          const T=RULE().hrMul.map(x=>x[0]);o.tiers=[60,99,100,139,140,179,180,200].map(markKuroTier).join('');o.bounds=[T[1],T[2],T[3]].every((lo,i)=>markKuroTier(lo)===i+1&&markKuroTier(lo-1)===i);
          B.fallNext=0;r(o)},80)},80)},80)},200)})""")
      # ★AD v2.33 案A：四角は資源の行の 8px 上から上へ積む。0〜15 個のどれでも、四角が資源の行・メーター・体にかからない（1段3つ・上限 15 で5段）
      gv=pg.evaluate("""async()=>{const K=ALLY3.kuro,gm=K.glMax;K.glMax=()=>15;const out=[],bad=[];const c=document.getElementById('cv').getBoundingClientRect(),k=c.height/RES.H;
        const rr=e=>{const r=e.getBoundingClientRect();return[(r.left-c.left)/k,(r.top-c.top)/k,(r.right-c.left)/k,(r.bottom-c.top)/k]};const row=document.querySelector('#ui .a3band'),R0=row?rr(row):null;
        const met=[...document.querySelectorAll('#ui .tacho, #ui .meter, #ui #tach, #ui .gaugebox')].map(rr);
        for(let n=0;n<=15;n++){B.gl=n;MARK.st.KURO&&(MARK.st.KURO.born=[]);await new Promise(r=>setTimeout(r,60));const cells=MARK.kuroCells||[],q=MARK.kuroGrid,body=markBodyLeft();
          out.push(cells.length);cells.forEach(([x,y,w,h],i)=>{if(R0&&y+h>R0[1]-8+0.5)bad.push([n,i,'row']);if(x+w>body-8+0.5)bad.push([n,i,'body']);met.forEach(m=>{if(x<m[2]&&m[0]<x+w&&y<m[3]&&m[1]<y+h)bad.push([n,i,'meter'])})});
          const rows=cells.length?Math.max(...cells.map((_,i)=>Math.floor(i/q.per)))+1:0;if(n===15&&rows!==5)bad.push([n,'rows',rows]);if(q&&q.per!==3)bad.push([n,'per',q.per])}
        /* ★AD v2.34：15個の5段目と線が重ならない・線が HP の帯の名前（KURO 95/95）にかからない */
        B.gl=15;await new Promise(r=>setTimeout(r,80));const L=MARK.kuroLine,cs=MARK.kuroCells||[],top5=Math.min(...cs.map(q=>q[1]));if(!L)bad.push(['line','none']);else{if(L.bottom>top5+0.01)bad.push(['line','5th',L.bottom,top5]);
          const nm=[...document.querySelectorAll('#ui .barn')].find(e=>/KURO/.test(e.textContent));if(!nm)bad.push(['line','no name']);else{const q=rr(nm);if(L.x0<q[2]&&q[0]<L.x1&&L.top<q[3]&&q[1]<L.bottom)bad.push(['line','name',q,[L.top,L.bottom]])}}
        K.glMax=gm;B.gl=0;return{counts:out.join(','),bad:bad.slice(0,6),row:!!R0,line:L&&[Math.round(L.top),Math.round(L.bottom)]}}""")
      R.setdefault("kuroGrid",{})[vw]=gv
      if gv["bad"] or not gv["row"] or gv["counts"]!=",".join(str(i) for i in range(16)):R["ng"].append(["KURO grid",gv])
      R.setdefault("kuro",{})[vw]=kv
      # ★design v0.11.232：線の色は hrMul の帯の4色（白・黄・橙・赤）・境は hrMul から。★AD v2.32：四角はキャラの体の左はし −8 まで・1280 で1段3つ
      if kv!={"box":True,"born":3,"gone":2,"flat":True,"tiers":"00112233","bounds":True}:R["ng"].append(["KURO line",kv])
    # ★v1.0.8 LUNA：月が進む＝入れかえ・星が灯る＝点が星に・星座の完成と流星群＝9つが一度に光る
    if vw==1280:
      pg.evaluate(BAT,"LUNA");pg.wait_for_timeout(300)
      lv=pg.evaluate("""()=>new Promise(r=>{document.querySelectorAll('#ui .toast2').forEach(e=>e.remove());G.moon=0;B.sky=Array(9).fill(0);const o={};
        setTimeout(()=>{o.box=!!MARK.box;G.moon=1;B.sky[2]=1;setTimeout(()=>{const s=MARK.st.LUNA;o.moon=[s.m,s.old];o.born=s.born.filter(x=>x!=null).length;
          ALLY3.se('luna_full');setTimeout(()=>{o.full=performance.now()-(MARK.lunaFlash||0)<300;MARK.lunaFlash=0;B.sim=null;OPS.ryuuseigun({attack(){}},1);o.meteor=performance.now()-(MARK.lunaFlash||0)<300;
          MARK.lunaFlash=0;B.sim={};OPS.ryuuseigun({attack(){}},1);o.sim=!MARK.lunaFlash;B.sim=null;r(o)},60)},80)},200)})""")
      R["luna"]=lv
      if lv!={"box":True,"moon":[1,0],"born":1,"full":True,"meteor":True,"sim":True}:R["ng"].append(["LUNA anim",lv])
    # ほかの子では出さない（版1＝RIN・SORA・版2＝LUNA・KURO のほか）
    pg.evaluate(BAT,"YUKI");pg.wait_for_timeout(200)
    if pg.evaluate("()=>MARK.box"):R["ng"].append([vw,"YUKI shows"])
    pg.close()
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
