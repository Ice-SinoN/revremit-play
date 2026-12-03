# ★v0.22.286 design 26-54：走る子が MIO のときの、こゆきの通信の行（text 45章で MIO の行をかえた所）でも comm_open／comm_blip／comm_close が鳴る（ほかの子のときの MIO の通信と同じ鳴り方）。こゆきが通信でない行（zero_ed の終わりのガレージ）は鳴らさない。python qa/v22286.py dist/x.html
import sys,json,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
JS="""async([ch,key])=>{qaSetProgress({slot:1,nightMax:11,tutorial:true});PRF().unlock.chars=CHAR_ORDER.slice();newRunState(ch==="MIO"?"AT":"MT",ch,[],null,{night:11});
  const log=[];const se0=SND.se;SND.se=function(id){log.push(id);try{return se0.apply(this,arguments)}catch(e){}};
  const out=[];S.sc=null;showScene(key,()=>{});await new Promise(r=>setTimeout(r,150));
  for(let k=0;k<30&&S.sc;k++){const s=S.sc,l=s.sc.lines[s.i];
    await new Promise(r=>setTimeout(r,450));out.push([s.i,l&&l[0],log.filter(x=>/^comm_|text_blip/.test(x)).filter((x,j,a)=>a.indexOf(x)===j),mioComm(s,s.i)]);
    if(s.i>=s.sc.lines.length-1){log.length=0;sceneEnd();out.push(['end',null,log.filter(x=>/^comm_/.test(x)),null]);break}
    s.i++;log.length=0;sceneLine();renderScene()}
  SND.se=se0;return out}"""
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  res={}
  for ch,key in [("MIO","zero_link"),("YUKI","zero_link"),("MIO","highway_area_mio"),("MIO","zero_ed"),("MIO","night11_first")]:
    res[ch+":"+key]=pg.evaluate(JS,[ch,key])
  R["v"]=res
  def row(k,i):return next((r for r in res[k] if r[0]==i),None)
  # MIO の zero_link：2・4 行目（こゆきの通信）は comm、YUKI の zero_link：2・4 行目（MIO の通信）も comm＝同じ鳴り方
  for i in (2,4):
    a,b2=row("MIO:zero_link",i),row("YUKI:zero_link",i)
    if not a or a[1]!="YUKI" or not a[3] or "comm_blip" not in a[2]:R["ng"].append(["mio_zl",i,a])
    if not b2 or b2[1]!="MIO" or not b2[3] or "comm_blip" not in b2[2]:R["ng"].append(["yuki_zl",i,b2])
    if a and b2 and sorted(a[2])!=sorted(b2[2]):R["ng"].append(["same",i,a[2],b2[2]])
  if "comm_open" not in (row("MIO:zero_link",2) or [0,0,[]])[2]:R["ng"].append(["open",row("MIO:zero_link",2)])
  r3=row("MIO:zero_link",3)
  if not r3 or "comm_close" not in r3[2]:R["ng"].append(["close",r3])
  # 高速（_mio の場面）のこゆきの行も comm
  if not any(r[1]=="YUKI" and r[3] and "comm_blip" in r[2] for r in res["MIO:highway_area_mio"]):R["ng"].append(["hw",res["MIO:highway_area_mio"]])
  # zero_ed：10 行目は通信・11・15・17 行目のこゆき（ガレージ）は通信でない
  for k,i in [("MIO:zero_link",5),("MIO:zero_ed",2),("MIO:zero_ed",14),("MIO:night11_first",3)]:
    e=row(k,i)
    if not e or e[1]!="MIO" or e[3] or "comm_blip" in e[2]:R["ng"].append(["mio_self",k,i,e])  # 走る子が MIO のとき、MIO 本人の行は通信でない
  e10=row("MIO:zero_ed",10)
  if not e10 or not e10[3]:R["ng"].append(["ed10",e10])
  for i in (11,15,17):
    e=row("MIO:zero_ed",i)
    if e and e[3]:R["ng"].append(["ed_garage",i,e])
  n1=row("MIO:night11_first",1)
  if not n1 or n1[1]!="YUKI" or not n1[3]:R["ng"].append(["n11",n1])
  b.close()
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
