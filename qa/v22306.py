# ★v0.22.306 絵の取りこみ（BUG-86 パーツ18枚・BUG-87 YUKI の立ち絵・夜のカード8枚）と、アナザーの一枚絵が図鑑に入る条件（AD・QA）。python qa/v22306.py <html>
#  ①パーツの絵が全部ある（PARTS の全 id）②夜のカード y/h/m/n_nt1・nt2 の絵 ③YUKI の立ち絵4枚は新しい絵（sha）・キャラ選択の YUKI の顔が出る
#  ④一枚絵：はじめの会話で cg1 を見せても図鑑に入らない／A1 の全クリアで cg1 だけ／A2 で cg2／A3 で cg3（残夜のあとの会話で見せた時点では入らない）
#  ⑤前の版で先に入っていた分（クリアしていない夜の cg）はタイトルで外す
import sys,json,pathlib,hashlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).resolve().as_uri();R={"ng":[]};errs=[]
root=pathlib.Path(__file__).resolve().parent.parent
SHA={"normal":"b71fd02a8087","serious":"3304803ad385","smile":"23a22b3e7193","surprise":"2fe7971fb7b0"}
for k,h in SHA.items():
  f=root/f"assets/c2/story/c2/revremit_story_bust_yuki_{k}.png"
  if hashlib.sha256(f.read_bytes()).hexdigest()[:12]!=h:R["ng"].append(["bust",k])
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={"width":854,"height":480});pg.on("pageerror",lambda e:errs.append(str(e)))
  pg.goto(html);pg.wait_for_function("window.SCREEN==='data'||window.SCREEN==='title'",timeout=120000)
  o=pg.evaluate("""()=>({miss:Object.keys(PARTS).filter(id=>!artHave(ITEM_ART('part_'+id))),nt:["y","h","m","n"].flatMap(c=>[1,2].map(n=>c+"_nt"+n)).filter(id=>!CARDS[id]||!artHave(CARD_ART(id))),
    face:artHave('assets/c2/ui/c2/charsel/revremit_ui_charsel_face_yuki.png')})""")
  pg.evaluate("()=>{const p=PRF();p.tutorial=1;const r=clearRecOf(p);['YUKI','HINA','MOMO','NANA','SORA','KAEDE','RIN','LUNA','MIO','KURO'].forEach(c=>{(r[c+'|MT']=r[c+'|MT']||[]).push(10)});p.unlock.nightMax=10;anotherCheck();p.another.kuro.seen=1;RR2.cx().img={};SAVE.auto()}")
  # はじめの会話（cg1 の行まで進める）
  pg.evaluate("()=>{newRunState('MT','KURO',[],null,{another:'A1'});showScene('run_start_kuro',()=>{})}");pg.wait_for_timeout(200)
  for i in range(6):pg.mouse.click(427,420);pg.wait_for_timeout(150)
  o["start"]=pg.evaluate("()=>[S.sc&&S.sc.key,S.sc&&S.sc.i,JSON.stringify(RR2.cx().img)]")
  pg.evaluate("()=>{S.sc=null;G=null;showTitle()}")
  def clear(A):
    return pg.evaluate("""(A)=>{newRunState('MT','KURO',[],null,{another:A});G.st.bosses=3;S.runEndG=null;runEnd(true,'A');return Object.keys(RR2.cx().img).filter(k=>/another_cg/.test(k)).sort()}""",A)
  o["a1"]=clear("A1")
  # A3：残夜のあとの会話（cg3 を見せる）だけでは入らない
  pg.evaluate("()=>{newRunState('MT','KURO',[],null,{another:'A3'});showScene('another_boss_post',()=>{})}");pg.wait_for_timeout(200)
  for i in range(6):pg.mouse.click(427,420);pg.wait_for_timeout(150)
  o["post"]=pg.evaluate("()=>Object.keys(RR2.cx().img).filter(k=>/another_cg/.test(k)).sort()")
  pg.evaluate("()=>{S.sc=null}")
  o["a2"]=clear("A2");o["a3"]=clear("A3")
  # 前の版で入っていた分を外す
  o["fix"]=pg.evaluate("""()=>{const k=anotherProf();k.clear=["A1"];const c=RR2.cx();c.img.another_cg3=1;c.img.another_cg2=1;G=null;showTitle();return Object.keys(c.img).filter(x=>/another_cg/.test(x)).sort()}""")
  b.close()
R["o"]=o
if o["miss"]:R["ng"].append(["parts",o["miss"]])
if o["nt"]:R["ng"].append(["nt",o["nt"]])
if not o["face"]:R["ng"].append(["face"])
if o["start"][0]!="another_a1_first" or o["start"][1]<3 or "another_cg" in o["start"][2]:R["ng"].append(["start",o["start"]])
if o["a1"]!=["another_cg1"]:R["ng"].append(["a1",o["a1"]])
if o["post"]!=["another_cg1"]:R["ng"].append(["post",o["post"]])
if o["a2"]!=["another_cg1","another_cg2"] or o["a3"]!=["another_cg1","another_cg2","another_cg3"]:R["ng"].append(["a2a3",o["a2"],o["a3"]])
if o["fix"]!=["another_cg1"]:R["ng"].append(["fix",o["fix"]])
R["errs"]=errs[:5]
if errs:R["ng"].append(["errs",errs[:3]])
print(json.dumps(R,ensure_ascii=False))
